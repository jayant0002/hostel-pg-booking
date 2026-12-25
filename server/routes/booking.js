const express = require('express');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const { sendEmail, emailTemplates } = require('../config/email');
const router = express.Router();


router.post('/create', auth, (req, res) => {
  res.status(410).json({ msg: 'Bookings must be created through verified payment checkout.' });
});


// 🟩 2. User gets his own bookings
router.get('/my', auth, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      where: { userId: req.user.id },
      include: { model: Property, as: 'property' }
    });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

router.get('/owner/stats', auth, async (req, res) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ msg: 'Only owners can view owner statistics.' });
  }

  try {
    const properties = await Property.findAll({
      where: { ownerId: req.user.id },
      attributes: ['id']
    });
    const propertyIds = properties.map(property => property.id);

    if (propertyIds.length === 0) {
      return res.json({
        totalProperties: 0,
        activeBookings: 0,
        totalRevenue: 0,
        pendingRequests: 0
      });
    }

    const propertyFilter = { propertyId: { [Op.in]: propertyIds } };
    const [activeBookings, pendingRequests, revenueInPaise] = await Promise.all([
      Booking.count({
        where: {
          ...propertyFilter,
          status: { [Op.in]: ['confirmed', 'approved'] }
        }
      }),
      Booking.count({
        where: {
          ...propertyFilter,
          status: 'pending'
        }
      }),
      Booking.sum('amount', {
        where: {
          ...propertyFilter,
          status: { [Op.in]: ['confirmed', 'approved'] },
          paymentStatus: 'paid',
          currency: 'INR'
        }
      })
    ]);

    res.json({
      totalProperties: properties.length,
      activeBookings,
      totalRevenue: Number(revenueInPaise || 0) / 100,
      pendingRequests
    });
  } catch (error) {
    console.error('Error fetching owner booking statistics:', error);
    res.status(500).json({ msg: 'Unable to load owner statistics.' });
  }
});


// 🟪 3. Owner sees bookings for their properties
router.get('/owner', auth, async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        { model: Property, as: 'property', where: { ownerId: req.user.id } },
        { model: User, as: 'user' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(bookings);

  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});


// 🟧 4. Owner approves booking
router.put('/approve/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.sequelize.transaction(async transaction => {
      const currentBooking = await Booking.findByPk(req.params.id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!currentBooking) {
        const error = new Error('Booking not found.');
        error.status = 404;
        throw error;
      }

      const property = await Property.findByPk(currentBooking.propertyId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      if (!property) {
        const error = new Error('Property not found.');
        error.status = 404;
        throw error;
      }
      if (String(property.ownerId) !== String(req.user.id)) {
        const error = new Error('Not allowed.');
        error.status = 403;
        throw error;
      }
      if (currentBooking.status !== 'pending') {
        const error = new Error('Only pending booking requests can be approved.');
        error.status = 409;
        throw error;
      }
      if (property.availableRooms <= 0) {
        const error = new Error('No rooms available to approve this booking.');
        error.status = 409;
        throw error;
      }

      await currentBooking.update({ status: 'confirmed' }, { transaction });
      await property.update({ availableRooms: 0 }, { transaction });
      return currentBooking;
    });

    // Send booking approval email
    try {
      const user = await User.findByPk(booking.userId);
      const property = await Property.findByPk(booking.propertyId);
      if (user && property) {
        const emailTemplate = emailTemplates.bookingApproved(booking, property, user);
        await sendEmail(user.email, emailTemplate);
      }
    } catch (emailError) {
      console.error('Error sending booking approval email:', emailError);
      // Don't fail the approval if email fails
    }

    res.json({ msg: 'Booking confirmed.', booking });

  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ msg: err.message });
    }
    console.error('Error confirming owner booking:', err);
    res.status(500).json({ msg: 'Unable to confirm this booking.' });
  }
});


// 🟥 5. Owner rejects booking
router.put('/reject/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findByPk(req.params.id);

    if (!booking) return res.status(404).json({ msg: 'Booking not found' });

    const property = await Property.findByPk(booking.propertyId);
    if (!property || String(property.ownerId) !== String(req.user.id))
      return res.status(403).json({ msg: "Not allowed" });

    if (booking.status !== 'pending') {
      return res.status(409).json({ msg: 'Only pending booking requests can be rejected.' });
    }

    await booking.update({ status: 'rejected' });

    res.json({ msg: 'Booking rejected.', booking });

  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});


// 🟨 6. Update property availability (owner only)
router.put('/update-availability/:propertyId', auth, async (req, res) => {
  try {
    const { availableRooms } = req.body;
    
    const property = await Property.findByPk(req.params.propertyId);
    if (!property) return res.status(404).json({ msg: 'Property not found' });

    if (property.ownerId !== req.user.id)
      return res.status(403).json({ msg: "Not allowed" });

    if (availableRooms < 0 || availableRooms > property.totalRooms) {
      return res.status(400).json({ msg: 'Invalid room count' });
    }

    await property.update({ availableRooms });

    res.json({ msg: "Availability updated", property });

  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});


module.exports = router;
