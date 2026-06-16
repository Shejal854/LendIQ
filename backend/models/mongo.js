const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId:    { type: String },
  role:      { type: String },
  action:    { type: String },
  details:   { type: Object },
  ip:        { type: String },
  timestamp: { type: Date, default: Date.now }
});

const notificationSchema = new mongoose.Schema({
  userId:  { type: String, required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  type:    { type: String, enum: ['info','success','warning','error'], default: 'info' },
  read:    { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

module.exports = {
  Activity:     mongoose.model('Activity', activitySchema),
  Notification: mongoose.model('Notification', notificationSchema)
};
