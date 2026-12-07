const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User, Hotel } = require('../models');

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

router.post('/register', async (req, res) => {
  const { name, email, password, hotelName, city } = req.body;
  if (!name || !email || !hotelName || !password || password.length < 8)
    return res.status(400).json({ error: 'Fill every field. Password needs 8+ characters.' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ error: 'That email is already registered' });

  const hotel = await Hotel.create({
    name: hotelName, city,
    slug: `${slugify(hotelName)}-${crypto.randomBytes(2).toString('hex')}`,
    webhookSecret: crypto.randomBytes(16).toString('hex')
  });
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10), hotel: hotel._id });
  res.status(201).json({ token: sign(user), user: { name: user.name, email: user.email } });
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash)))
    return res.status(401).json({ error: 'Wrong email or password' });
  res.json({ token: sign(user), user: { name: user.name, email: user.email } });
});

module.exports = router;
