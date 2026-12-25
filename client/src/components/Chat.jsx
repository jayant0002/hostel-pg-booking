import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import socketService from '../services/socket';

const Chat = ({ propertyId, otherUser, currentUser, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    if (propertyId && otherUser) {
      fetchMessages();
      setupSocketListeners();
    }

    return () => {
      cleanupSocketListeners();
    };
  }, [propertyId, otherUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `https://hostel-pg-booking.onrender.com/api/chat/messages/${propertyId}/${otherUser.id}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupSocketListeners = () => {
    const token = localStorage.getItem('token');
    socketService.connect(token);
    socketService.joinPropertyChat(propertyId);

    socketService.onNewMessage((message) => {
      if (
        (message.senderId === currentUser.id && message.receiverId === otherUser.id) ||
        (message.senderId === otherUser.id && message.receiverId === currentUser.id)
      ) {
        setMessages(prev => [...prev, message]);
      }
    });

    socketService.onMessageSent((message) => {
      if (
        (message.senderId === currentUser.id && message.receiverId === otherUser.id) ||
        (message.senderId === otherUser.id && message.receiverId === currentUser.id)
      ) {
        setMessages(prev => [...prev, message]);
      }
    });

    socketService.onUserTyping((data) => {
      if (data.userId === otherUser.id && data.propertyId === propertyId) {
        setTypingUsers(prev => new Set(prev).add(data.userId));
      }
    });

    socketService.onUserStopTyping((data) => {
      if (data.userId === otherUser.id && data.propertyId === propertyId) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(data.userId);
          return newSet;
        });
      }
    });
  };

  const cleanupSocketListeners = () => {
    socketService.leavePropertyChat(propertyId);
    socketService.onNewMessage(() => {});
    socketService.onMessageSent(() => {});
    socketService.onUserTyping(() => {});
    socketService.onUserStopTyping(() => {});
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      socketService.sendMessage({
        receiverId: otherUser.id,
        propertyId,
        message: newMessage.trim()
      });
      setNewMessage('');
      handleStopTyping();
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    if (!isTyping) {
      setIsTyping(true);
      socketService.startTyping({
        receiverId: otherUser.id,
        propertyId
      });
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      handleStopTyping();
    }, 1000);
  };

  const handleStopTyping = () => {
    setIsTyping(false);
    socketService.stopTyping({
      receiverId: otherUser.id,
      propertyId
    });
  };

  const handleMarkAsRead = (messageId) => {
    // Find the message in the messages array to check its details
    const message = messages.find(msg => msg.id === messageId);
    if (message && message.receiverId === currentUser.id && !message.isRead) {
      socketService.markAsRead(messageId);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isCurrentUser = (senderId) => senderId === currentUser.id;

  if (loading) {
    return (
      <div className="flex flex-col h-full bg-white">
        <div className="p-4 border-b border-gray-200">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-300 rounded w-1/4 mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-1/3"></div>
          </div>
        </div>
        <div className="flex-1 p-4 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse">
              <div className={`h-10 bg-gray-300 rounded-lg w-3/4 ${i % 2 === 0 ? 'ml-auto' : ''}`}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">{otherUser.name}</h3>
          <p className="text-sm text-gray-600">
            {typingUsers.has(otherUser.id) ? (
              <span className="text-blue-600">Typing...</span>
            ) : (
              'Active'
            )}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${isCurrentUser(message.senderId) ? 'justify-end' : 'justify-start'}`}
            onClick={() => handleMarkAsRead(message)}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                isCurrentUser(message.senderId)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              <p className="text-sm">{message.message}</p>
              <div className={`flex items-center justify-between mt-1 space-x-2`}>
                <span className={`text-xs ${
                  isCurrentUser(message.senderId) ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  {formatTime(message.createdAt)}
                </span>
                {!message.isRead && isCurrentUser(message.senderId) && (
                  <span className="text-xs text-blue-100">✓✓</span>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-200">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={handleTyping}
            onBlur={handleStopTyping}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
