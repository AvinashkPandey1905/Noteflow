const { Server } = require('socket.io');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Track active users per document
  const documentUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.id}`);

    // Join a document room
    socket.on('join-document', ({ documentId, user }) => {
      socket.join(documentId);
      socket.documentId = documentId;
      socket.userData = user;

      // Track user in document
      if (!documentUsers.has(documentId)) {
        documentUsers.set(documentId, new Map());
      }
      documentUsers.get(documentId).set(socket.id, {
        id: user._id || user.id,
        name: user.name,
        avatar: user.avatar,
        color: getRandomColor()
      });

      // Broadcast active users
      io.to(documentId).emit('active-users', 
        Array.from(documentUsers.get(documentId).values())
      );
    });

    // Leave document room
    socket.on('leave-document', ({ documentId }) => {
      socket.leave(documentId);
      if (documentUsers.has(documentId)) {
        documentUsers.get(documentId).delete(socket.id);
        io.to(documentId).emit('active-users',
          Array.from(documentUsers.get(documentId).values())
        );
      }
    });

    // Content update
    socket.on('content-update', ({ documentId, content, userId }) => {
      socket.to(documentId).emit('content-changed', { content, userId });
    });

    // Title update
    socket.on('title-update', ({ documentId, title, userId }) => {
      socket.to(documentId).emit('title-changed', { title, userId });
    });

    // Cursor position
    socket.on('cursor-move', ({ documentId, cursor, user }) => {
      socket.to(documentId).emit('cursor-update', { cursor, user });
    });

    // Disconnect
    socket.on('disconnect', () => {
      if (socket.documentId && documentUsers.has(socket.documentId)) {
        documentUsers.get(socket.documentId).delete(socket.id);
        io.to(socket.documentId).emit('active-users',
          Array.from(documentUsers.get(socket.documentId).values())
        );
      }
      console.log(`🔌 User disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};

function getRandomColor() {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'];
  return colors[Math.floor(Math.random() * colors.length)];
}

module.exports = { initSocket, getIO };
