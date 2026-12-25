import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChatList from '../components/ChatList';
import Chat from '../components/Chat';

const ChatPage = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [propertyOwner, setPropertyOwner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setCurrentUser(JSON.parse(userData));
    }
    
    // Check if we have a property ID from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const propertyId = urlParams.get('property');
    if (propertyId) {
      fetchPropertyOwner(propertyId);
    }
    
    setLoading(false);
  }, []);

  const fetchPropertyOwner = async (propertyId) => {
    try {
      const response = await axios.get(`https://hostel-pg-booking.onrender.com/api/chat/property-owner/${propertyId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      if (response.data.canChat) {
        setSelectedProperty(propertyId);
        setPropertyOwner(response.data.owner);
      }
    } catch (error) {
      console.error('Error fetching property owner:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h2>
          <p className="text-gray-600">You need to be logged in to access the chat system.</p>
        </div>
      </div>
    );
  }

  // If we have a specific property chat
  if (selectedProperty && propertyOwner) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto pt-8 px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ height: '80vh' }}>
            <Chat
              propertyId={selectedProperty}
              otherUser={propertyOwner}
              currentUser={currentUser}
              onClose={() => {
                setSelectedProperty(null);
                setPropertyOwner(null);
                window.history.pushState({}, '', '/chat');
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Show all conversations
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto pt-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden" style={{ height: '80vh' }}>
          <ChatList currentUser={currentUser} />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
