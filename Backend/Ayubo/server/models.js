const mongoose = require('mongoose');
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true, index: true });

const Hotel = model('Hotel', new Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  city: String,
  description: String,
  googleReviewUrl: String,   // where happy guests can post a public review
  webhookUrl: String,        // optional: Slack / WhatsApp bridge / your own server
  webhookSecret: String      // used to sign outgoing webhooks
}, { timestamps: true }));

const User = model('User', new Schema({
  name: String,
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  hotel: ref('Hotel')
}, { timestamps: true }));

const Room = model('Room', new Schema({
  hotel: ref('Hotel'),
  number: { type: String, required: true },
  token: { type: String, unique: true, required: true } // goes in the QR code
}, { timestamps: true }));

const Request = model('Request', new Schema({
  hotel: ref('Hotel'),
  room: { type: Schema.Types.ObjectId, ref: 'Room' },
  roomNumber: String,
  type: { type: String, enum: ['service', 'issue', 'follow_up'], default: 'service' },
  message: { type: String, required: true, maxlength: 500 },
  guestName: { type: String, maxlength: 80 },
  status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open', index: true },
  resolvedAt: Date
}, { timestamps: true }));

const Feedback = model('Feedback', new Schema({
  hotel: ref('Hotel'),
  roomNumber: String,
  guestName: { type: String, maxlength: 80 },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, maxlength: 1000 },
  showPublicly: { type: Boolean, default: false } // guest must opt in
}, { timestamps: true }));

module.exports = { Hotel, User, Room, Request, Feedback };
