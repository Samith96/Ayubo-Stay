const router = require('express').Router();
const { Hotel, Room, Request, Feedback } = require('../models');
const { sendWebhook } = require('../webhook');

// Resolve the room from the QR token for every guest route
router.use('/:token', async (req, res, next) => {
  const room = await Room.findOne({ token: req.params.token });
  if (!room) return res.status(404).json({ error: 'This QR code is not valid' });
  req.room = room;
  req.hotel = await Hotel.findById(room.hotel);
  next();
});

router.get('/:token', (req, res) =>
  res.json({ hotelName: req.hotel.name, roomNumber: req.room.number, googleReviewUrl: req.hotel.googleReviewUrl || null }));

router.post('/:token/requests', async (req, res) => {
  const { message, type, guestName } = req.body;
  if (!message || !message.trim()) return res.status(400).json({ error: 'Tell us what you need' });
  const doc = await Request.create({
    hotel: req.hotel._id, room: req.room._id, roomNumber: req.room.number,
    type: type === 'issue' ? 'issue' : 'service', message: message.trim().slice(0, 500), guestName
  });
  sendWebhook(req.hotel, 'request.created', doc,
    `New ${doc.type} in room ${doc.roomNumber}: ${doc.message}`);
  res.status(201).json({ ok: true });
});

router.post('/:token/feedback', async (req, res) => {
  const rating = Number(req.body.rating);
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: 'Choose a rating from 1 to 5' });
  const fb = await Feedback.create({
    hotel: req.hotel._id, roomNumber: req.room.number, rating,
    comment: (req.body.comment || '').slice(0, 1000), guestName: req.body.guestName,
    showPublicly: !!req.body.showPublicly
  });

  // Low rating: open a staff follow-up so the problem is fixed before checkout.
  if (rating <= 3) {
    const followUp = await Request.create({
      hotel: req.hotel._id, room: req.room._id, roomNumber: req.room.number, type: 'follow_up',
      message: `Low rating (${rating}/5). ${fb.comment || 'No comment left.'}`, guestName: req.body.guestName
    });
    sendWebhook(req.hotel, 'feedback.low', { feedback: fb, request: followUp },
      `Low rating (${rating}/5) from room ${req.room.number}. Please follow up.`);
  }
  // Every guest is offered the public review link. We never hide or gate reviews.
  res.status(201).json({ ok: true, googleReviewUrl: req.hotel.googleReviewUrl || null });
});

module.exports = router;
