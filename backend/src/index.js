const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const routes = require('./routes');
const { testConnection } = require('./config/database');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', message: 'Cicle API is running 🚀' }));

// Socket.io - Real-time chat
io.on('connection', (socket) => {
  console.log(`🔌 User connected: ${socket.id}`);

  socket.on('join_channel', (channelId) => {
    socket.join(channelId);
    console.log(`User joined channel: ${channelId}`);
  });

  socket.on('leave_channel', (channelId) => {
    socket.leave(channelId);
  });

  socket.on('send_message', (data) => {
    // Broadcast to all users in the channel
    io.to(data.channelId).emit('receive_message', data);
  });

  socket.on('task_updated', (data) => {
    // Broadcast task updates to project room
    io.to(data.projectId).emit('task_changed', data);
  });

  socket.on('join_project', (projectId) => {
    socket.join(projectId);
  });

  socket.on('disconnect', () => {
    console.log(`🔴 User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
  await testConnection();
  console.log(`🚀 Cicle API running on http://localhost:${PORT}`);
});
