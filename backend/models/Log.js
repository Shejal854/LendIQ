const mongoose = require('mongoose');

// MongoDB model for activity logs & notifications
const logSchema = new mongoose.Schema({
  userId:    { type: Number },
  action:    { type: String, required: true },
  entity:    { type: String },  // 'loan', 'user', 'repayment'
  entityId:  { type: Number },
  details:   { type: Object },
  ip:        { type: String },
  timestamp: { type: Date, default: Date.now }
});

const notificationSchema = new mongoose.Schema({
  userId:   { type: Number, required: true },
  title:    { type: String, required: true },
  message:  { type: String, required: true },
  type:     { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
  read:     { type: Boolean, default: false },
  createdAt:{ type: Date, default: Date.now }
});

module.exports = {
  Log:          mongoose.model('Log', logSchema),
  Notification: mongoose.model('Notification', notificationSchema)
};
