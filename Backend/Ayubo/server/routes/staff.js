const router = require('express').Router();
const crypto = require('crypto');
const auth = require('../middleware');
const { Hotel, Room, Request, Feedback } = require('../models');

router.use(auth);

router.get('/hotel', async (req, res) => res.json(await Hotel.findById(req.user.hotel)));

router.put('/hotel', async (req, res) => {
  const { name, city, description, googleReviewUrl, webhookUrl } = req.body;
  const hotel = await Hotel.findByIdAndUpdate(req.user.hotel,
    { name, city, description, googleReviewUrl, webhookUrl }, { new: true, runValidators: true });
  res.json(hotel);
});

router.get('/rooms', async (req, res) =>
  res.json(await Room.find({ hotel: req.user.hotel }).sort('number')));

router.post('/rooms', async (req, res) => {
  const number = String(req.body.number || '').trim();
  if (!number) return res.status(400).json({ error: 'Enter a room number' });
  const room = await Room.create({ hotel: req.user.hotel, number, token: crypto.randomBytes(12).toString('hex') });
  res.status(201).json(room);
});

router.get('/requests', async (req, res) => {
  const filter = { hotel: req.user.hotel };
  if (req.query.status) filter.status = req.query.status;
  res.json(await Request.find(filter).sort('-createdAt').limit(100));
});

router.patch('/requests/:id', async (req, res) => {
  const { status } = req.body;
  if (!['open', 'in_progress', 'resolved'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
  const update = { status, resolvedAt: status === 'resolved' ? new Date() : null };
  const doc = await Request.findOneAndUpdate({ _id: req.params.id, hotel: req.user.hotel }, update, { new: true });
  if (!doc) return res.status(404).json({ error: 'Request not found' });
  res.json(doc);
});

router.get('/stats', async (req, res) => {
  const hotel = req.user.hotel;
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const [open, resp, ratings, recent] = await Promise.all([
    Request.countDocuments({ hotel, status: { $ne: 'resolved' } }),
    Request.aggregate([
      { $match: { hotel, status: 'resolved', createdAt: { $gte: since } } },
      { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } } } }]),
    Feedback.aggregate([
      { $match: { hotel, createdAt: { $gte: since } } },
      { $group: { _id: '$rating', count: { $sum: 1 } } }]),
    Feedback.find({ hotel }).sort('-createdAt').limit(10)
  ]);
  const total = ratings.reduce((a, r) => a + r.count, 0);
  const sum = ratings.reduce((a, r) => a + r._id * r.count, 0);
  res.json({
    openRequests: open,
    avgResponseMinutes: resp[0] ? Math.round(resp[0].avgMs / 60000) : null,
    avgRating: total ? +(sum / total).toFixed(2) : null,
    ratingCount: total,
    distribution: [1, 2, 3, 4, 5].map((n) => ratings.find((r) => r._id === n)?.count || 0),
    recentFeedback: recent
  });
});

module.exports = router;
