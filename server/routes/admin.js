const express = require('express');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const User = require('../models/User');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const router = express.Router();

// Apply admin authentication to all admin routes
router.use(auth, adminAuth);

// 🟦 1. Get all users (admin only)
router.get('/users', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟩 2. Delete user (admin only)
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Prevent admin from deleting themselves
    if (user.id === req.user.id) {
      return res.status(400).json({ msg: 'Cannot delete your own admin account' });
    }

    await user.destroy();
    res.json({ msg: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟨 3. Update user role (admin only)
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByPk(req.params.id);
    
    if (!user) return res.status(404).json({ msg: 'User not found' });

    // Prevent admin from changing their own role
    if (user.id === req.user.id) {
      return res.status(400).json({ msg: 'Cannot change your own role' });
    }

    // Validate role
    if (!['tenant', 'owner', 'admin'].includes(role)) {
      return res.status(400).json({ msg: 'Invalid role' });
    }

    await user.update({ role });
    res.json({ msg: 'User role updated successfully', user });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟪 4. Get all properties (admin only)
router.get('/properties', async (req, res) => {
  try {
    const properties = await Property.findAll({
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟧 5. Approve/Reject property (admin only)
router.put('/properties/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const property = await Property.findByPk(req.params.id);
    
    if (!property) return res.status(404).json({ msg: 'Property not found' });

    // Validate status
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }

    await property.update({ status });
    res.json({ msg: `Property ${status} successfully`, property });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟥 6. Delete property (admin only)
router.delete('/properties/:id', async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) return res.status(404).json({ msg: 'Property not found' });

    await property.destroy();
    res.json({ msg: 'Property deleted successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟦 7. Get all bookings (admin only)
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Property, as: 'property', attributes: ['id', 'title', 'location'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟩 8. Update booking status (admin only)
router.put('/bookings/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByPk(req.params.id);
    
    if (!booking) return res.status(404).json({ msg: 'Booking not found' });

    // Validate status
    if (!['pending', 'approved', 'confirmed', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ msg: 'Invalid status' });
    }

    // If approving, check availability
    if (status === 'approved' || status === 'confirmed') {
      const property = await Property.findByPk(booking.propertyId);
      if (property.availableRooms <= 0) {
        return res.status(400).json({ msg: 'No rooms available' });
      }
      
      await property.update({
        availableRooms: status === 'confirmed' ? 0 : property.availableRooms - 1
      });
    }

    await booking.update({ status });
    res.json({ msg: `Booking ${status} successfully`, booking });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟨 9. Delete booking (admin only)
router.delete('/bookings/:id', async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);
    if (!booking) return res.status(404).json({ msg: 'Booking not found' });

    // If booking was approved, restore available room
    if (booking.status === 'approved' || booking.status === 'confirmed') {
      const property = await Property.findByPk(booking.propertyId);
      if (property) {
        await property.update({
          availableRooms: booking.status === 'confirmed'
            ? property.totalRooms
            : property.availableRooms + 1
        });
      }
    }

    await booking.destroy();
    res.json({ msg: 'Booking deleted successfully' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// 🟪 10. Get system statistics (admin only)
router.get('/stats', async (req, res) => {
  try {
    const userStats = await User.findAll({
      attributes: [
        [User.sequelize.fn('COUNT', User.sequelize.col('id')), 'total'],
        [User.sequelize.fn('COUNT', User.sequelize.literal('CASE WHEN role = "tenant" THEN 1 END')), 'tenants'],
        [User.sequelize.fn('COUNT', User.sequelize.literal('CASE WHEN role = "owner" THEN 1 END')), 'owners'],
        [User.sequelize.fn('COUNT', User.sequelize.literal('CASE WHEN role = "admin" THEN 1 END')), 'admins']
      ],
      raw: true
    });

    const propertyStats = await Property.findAll({
      attributes: [
        [Property.sequelize.fn('COUNT', Property.sequelize.col('id')), 'total'],
        [Property.sequelize.fn('COUNT', Property.sequelize.literal('CASE WHEN status = "approved" THEN 1 END')), 'approved'],
        [Property.sequelize.fn('COUNT', Property.sequelize.literal('CASE WHEN status = "pending" THEN 1 END')), 'pending'],
        [Property.sequelize.fn('COUNT', Property.sequelize.literal('CASE WHEN status = "rejected" THEN 1 END')), 'rejected']
      ],
      raw: true
    });

    const bookingStats = await Booking.findAll({
      attributes: [
        [Booking.sequelize.fn('COUNT', Booking.sequelize.col('id')), 'total'],
        [Booking.sequelize.fn('COUNT', Booking.sequelize.literal('CASE WHEN status = "pending" THEN 1 END')), 'pending'],
        [Booking.sequelize.fn('COUNT', Booking.sequelize.literal("CASE WHEN status IN ('approved', 'confirmed') THEN 1 END")), 'approved'],
        [Booking.sequelize.fn('COUNT', Booking.sequelize.literal('CASE WHEN status = "rejected" THEN 1 END')), 'rejected']
      ],
      raw: true
    });

    res.json({
      users: userStats[0],
      properties: propertyStats[0],
      bookings: bookingStats[0]
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
