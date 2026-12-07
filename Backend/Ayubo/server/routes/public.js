const router = require('express').Router();
const { Hotel, Feedback } = require('../models');

router.get('/hotels/:slug', async (req, res) => {
  const hotel = await Hotel.findOne({ slug: req.params.slug }).select('name city description slug');
  if (!hotel) return res.status(404).json({ error: 'Hotel not found' });
  const [stats] = await Feedback.aggregate([
    { $match: { hotel: hotel._id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  const reviews = await Feedback.find({ hotel: hotel._id, showPublicly: true, comment: { $ne: '' } })
    .sort('-createdAt').limit(20).select('rating comment guestName createdAt');
  res.json({ hotel, avgRating: stats ? +stats.avg.toFixed(2) : null, ratingCount: stats?.count || 0, reviews });
});

module.exports = router;
