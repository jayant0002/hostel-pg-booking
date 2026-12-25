import io from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.callbacks = {};
  }

  connect(token) {
    this.socket = io('https://hostel-pg-booking.onrender.com', {
      auth: {
        token: token
      }
    });

    this.socket.on('connect', () => {
      console.log('Connected to chat server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });

    this.socket.on('newMessage', (message) => {
      if (this.callbacks.onNewMessage) {
        this.callbacks.onNewMessage(message);
      }
    });

    this.socket.on('messageSent', (message) => {
      if (this.callbacks.onMessageSent) {
        this.callbacks.onMessageSent(message);
      }
    });

    this.socket.on('messageRead', (message) => {
      if (this.callbacks.onMessageRead) {
        this.callbacks.onMessageRead(message);
      }
    });

    this.socket.on('userTyping', (data) => {
      if (this.callbacks.onUserTyping) {
        this.callbacks.onUserTyping(data);
      }
    });

    this.socket.on('userStopTyping', (data) => {
      if (this.callbacks.onUserStopTyping) {
        this.callbacks.onUserStopTyping(data);
      }
    });

    this.socket.on('messageError', (error) => {
      if (this.callbacks.onMessageError) {
        this.callbacks.onMessageError(error);
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinPropertyChat(propertyId) {
    if (this.socket) {
      this.socket.emit('joinPropertyChat', propertyId);
    }
  }

  leavePropertyChat(propertyId) {
    if (this.socket) {
      this.socket.emit('leavePropertyChat', propertyId);
    }
  }

  sendMessage(data) {
    if (this.socket) {
      this.socket.emit('sendMessage', data);
    }
  }

  markAsRead(messageId) {
    if (this.socket) {
      this.socket.emit('markAsRead', messageId);
    }
  }

  startTyping(data) {
    if (this.socket) {
      this.socket.emit('typing', data);
    }
  }

  stopTyping(data) {
    if (this.socket) {
      this.socket.emit('stopTyping', data);
    }
  }

  // Callback setters
  onNewMessage(callback) {
    this.callbacks.onNewMessage = callback;
  }

  onMessageSent(callback) {
    this.callbacks.onMessageSent = callback;
  }

  onMessageRead(callback) {
    this.callbacks.onMessageRead = callback;
  }

  onUserTyping(callback) {
    this.callbacks.onUserTyping = callback;
  }

  onUserStopTyping(callback) {
    this.callbacks.onUserStopTyping = callback;
  }

  onMessageError(callback) {
    this.callbacks.onMessageError = callback;
  }
}

// Create singleton instance
const socketService = new SocketService();

export default socketService;
