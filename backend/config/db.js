const { Sequelize } = require('sequelize');
const mongoose = require('mongoose');
require('dotenv').config();

// MySQL via Sequelize 
const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE,
  process.env.MYSQL_USER,
  process.env.MYSQL_PASSWORD,
  {
    host:    process.env.MYSQL_HOST || 'localhost',
    port:    process.env.MYSQL_PORT || 3306,
    dialect: 'mysql',
    logging: false,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
  }
);

// MongoDB via Mongoose 
const connectMongo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected (activity logs)');
  } catch (err) {
    console.error('MongoDB error:', err.message);
  }
};

const connectMySQL = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL connected');
    await sequelize.sync({ alter: true });
    console.log('MySQL tables synced');
  } catch (err) {
    console.error('MySQL error:', err.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectMySQL, connectMongo };
