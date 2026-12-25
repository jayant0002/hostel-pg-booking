const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function initializeSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  // Socket.io middleware for authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id);
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.user.id})`);

    // Join user to their personal room for private messages
    socket.join(`user_${socket.user.id}`);

    // Handle joining property chat room
    socket.on('joinPropertyChat', (propertyId) => {
      socket.join(`property_${propertyId}`);
      console.log(`${socket.user.name} joined property ${propertyId} chat`);
    });

    // Handle leaving property chat room
    socket.on('leavePropertyChat', (propertyId) => {
      socket.leave(`property_${propertyId}`);
      console.log(`${socket.user.name} left property ${propertyId} chat`);
    });

    // Handle sending messages
    socket.on('sendMessage', async (data) => {
      try {
        const { receiverId, propertyId, message, messageType = 'text' } = data;

        // Validate that the user can message this property
        // You can add additional validation here if needed

        // Create message in database
        const Chat = require('../models/Chat');
        const newMessage = await Chat.create({
          senderId: socket.user.id,
          receiverId,
          propertyId,
          message,
          messageType,
          isRead: false
        });

        // Populate message with sender and receiver info
        const messageWithDetails = await Chat.findByPk(newMessage.id, {
          include: [
            { model: User, as: 'sender', attributes: ['id', 'name', 'email'] },
            { model: User, as: 'receiver', attributes: ['id', 'name', 'email'] },
            { model: require('../models/Property'), as: 'property', attributes: ['id', 'title'] }
          ]
        });

        // Send message to receiver in real-time
        socket.to(`user_${receiverId}`).emit('newMessage', messageWithDetails);

        // Also send to sender to confirm message was sent
        socket.emit('messageSent', messageWithDetails);

        console.log(`Message sent from ${socket.user.name} to user ${receiverId}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('messageError', { error: 'Failed to send message' });
      }
    });

    // Handle marking messages as read
    socket.on('markAsRead', async (data) => {
      try {
        const { messageId } = data;
        const Chat = require('../models/Chat');

        await Chat.update(
          { isRead: true },
          { where: { id: messageId, receiverId: socket.user.id } }
        );

        // Notify sender that message was read
        const message = await Chat.findByPk(messageId, {
          include: [
            { model: User, as: 'sender', attributes: ['id', 'name', 'email'] }
          ]
        });

        socket.to(`user_${message.senderId}`).emit('messageRead', message);

        console.log(`Message ${messageId} marked as read by ${socket.user.name}`);
      } catch (error) {
        console.error('Error marking message as read:', error);
      }
    });

    // Handle typing indicators
    socket.on('typing', (data) => {
      const { receiverId, propertyId } = data;
      socket.to(`user_${receiverId}`).emit('userTyping', {
        userId: socket.user.id,
        userName: socket.user.name,
        propertyId
      });
    });

    socket.on('stopTyping', (data) => {
      const { receiverId, propertyId } = data;
      socket.to(`user_${receiverId}`).emit('userStopTyping', {
        userId: socket.user.id,
        propertyId
      });
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name} (${socket.user.id})`);
    });
  });

  return io;
}

module.exports = initializeSocket;
