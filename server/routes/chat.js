const express = require('express');
const auth = require('../middleware/auth');
const Chat = require('../models/Chat');
const User = require('../models/User');
const Property = require('../models/Property');
const router = express.Router();

// 🟦 1. Get all conversations for a user
router.get('/conversations', auth, async (req, res) => {
  try {
    const conversations = await Chat.findAll({
      where: {
        [require('sequelize').Op.or]: [
          { senderId: req.user.id },
          { receiverId: req.user.id }
        ]
      },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'email'] },
        { model: Property, as: 'property', attributes: ['id', 'title', 'location'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Group conversations by property and other user
    const groupedConversations = {};
    conversations.forEach(chat => {
      const otherUserId = chat.senderId === req.user.id ? chat.receiverId : chat.senderId;
      const propertyId = chat.propertyId;
      const key = `${propertyId}_${otherUserId}`;

      if (!groupedConversations[key]) {
        groupedConversations[key] = {
          propertyId,
          property: chat.property,
          otherUser: chat.senderId === req.user.id ? chat.receiver : chat.sender,
          lastMessage: chat,
          unreadCount: 0,
          messages: []
        };
      }

      groupedConversations[key].messages.push(chat);
      
      // Count unread messages
      if (chat.receiverId === req.user.id && !chat.isRead) {
        groupedConversations[key].unreadCount++;
      }
    });

    res.json(Object.values(groupedConversations));
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟩 2. Get messages for a specific conversation
router.get('/messages/:propertyId/:otherUserId', auth, async (req, res) => {
  try {
    const { propertyId, otherUserId } = req.params;

    const messages = await Chat.findAll({
      where: {
        propertyId,
        [require('sequelize').Op.or]: [
          {
            senderId: req.user.id,
            receiverId: parseInt(otherUserId)
          },
          {
            senderId: parseInt(otherUserId),
            receiverId: req.user.id
          }
        ]
      },
      include: [
        { model: User, as: 'sender', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'receiver', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'ASC']]
    });

    // Mark messages as read
    await Chat.update(
      { isRead: true },
      {
        where: {
          propertyId,
          receiverId: req.user.id,
          senderId: parseInt(otherUserId),
          isRead: false
        }
      }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟨 3. Get property owner for chat
router.get('/property-owner/:propertyId', auth, async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.propertyId, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!property) {
      return res.status(404).json({ msg: 'Property not found' });
    }

    res.json({
      owner: property.owner,
      canChat: property.ownerId !== req.user.id
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟪 4. Get unread message count
router.get('/unread-count', auth, async (req, res) => {
  try {
    const unreadCount = await Chat.count({
      where: {
        receiverId: req.user.id,
        isRead: false
      }
    });

    res.json({ unreadCount });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟧 5. Delete message (only sender can delete their own messages)
router.delete('/messages/:messageId', auth, async (req, res) => {
  try {
    const message = await Chat.findByPk(req.params.messageId);

    if (!message) {
      return res.status(404).json({ msg: 'Message not found' });
    }

    if (message.senderId !== req.user.id) {
      return res.status(403).json({ msg: 'You can only delete your own messages' });
    }

    await message.destroy();
    res.json({ msg: 'Message deleted successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
