const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/mysql');
const authRoutes  = require('./routes/auth');
const loanRoutes  = require('./routes/loans');
const statsRoutes = require('./routes/stats');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: 'http://localhost:3000', methods: ['GET','POST'] } });

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
app.use((req, _res, next) => { req.io = io; next(); });

app.use('/api/auth',  authRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api/stats', statsRoutes);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

io.on('connection', socket => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Disconnected:', socket.id));
});

async function start() {
  await testConnection();
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => console.log(`LendIQ backend running on port ${PORT}`));
}

start().catch(err => { console.error(err); process.exit(1); });
