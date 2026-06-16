const mongoose = require('mongoose');
require('dotenv').config();

const connectMongo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected (activity logs)');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
  }
};

module.exports = connectMongo;
