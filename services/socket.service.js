const socketIo = require('socket.io');
const { supabase } = require('../config/supabase');

let io;

function initializeSocket(server) {
  io = socketIo(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] User connected: ${socket.id}`);

    socket.on('join-user', (userId) => {
      socket.join(`user-${userId}`);
      console.log(`[Socket] User ${userId} joined room`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.id}`);
    });
  });

  return io;
}

async function notifyDisposisi(userId, suratId, instruksi) {
  if (io) {
    io.to(`user-${userId}`).emit('new-disposisi', {
      suratId,
      instruksi,
      timestamp: new Date().toISOString(),
    });
  }
}

async function notifyApproval(userId, suratId, status) {
  if (io) {
    io.to(`user-${userId}`).emit('approval-update', {
      suratId,
      status,
      timestamp: new Date().toISOString(),
    });
  }
}

async function broadcastActivity(activity) {
  if (io) {
    io.emit('activity-update', activity);
  }
}

module.exports = {
  initializeSocket,
  notifyDisposisi,
  notifyApproval,
  broadcastActivity,
};
