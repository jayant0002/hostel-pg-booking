const crypto = require('crypto');
const express = require('express');
const Razorpay = require('razorpay');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const { sendEmail, emailTemplates } = require('../config/email');

const router = express.Router();
const roomSharingOptions = new Set(['single', 'double', 'triple']);

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return { error: 'Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable checkout.' };
  }
  if (!keyId.startsWith('rzp_test_')) {
    return { error: 'Checkout is restricted to Razorpay Test Mode keys.' };
  }

  return {
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
    keyId,
    keySecret
  };
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function getCheckoutDetails(req, res) {
  const { propertyId, checkInDate, checkOutDate, roomSharing } = req.body;
  const parsedPropertyId = Number(propertyId);
  if (!Number.isInteger(parsedPropertyId) || parsedPropertyId < 1) {
    res.status(400).json({ msg: 'A valid property is required.' });
    return null;
  }
  if (!isValidDate(checkInDate) || checkInDate < new Date().toISOString().slice(0, 10)) {
    res.status(400).json({ msg: 'Choose a valid check-in date that is not in the past.' });
    return null;
  }
  if (!isValidDate(checkOutDate) || checkOutDate <= checkInDate) {
    res.status(400).json({ msg: 'Check-out must be later than check-in.' });
    return null;
  }
  if (!roomSharingOptions.has(roomSharing)) {
    res.status(400).json({ msg: 'Choose a valid room-sharing option.' });
    return null;
  }

  const property = await Property.findByPk(parsedPropertyId);
  if (!property) {
    res.status(404).json({ msg: 'Property not found.' });
    return null;
  }

  const existingBooking = await Booking.findOne({
    where: {
      userId: req.user.id,
      propertyId: property.id,
      status: { [Op.in]: ['pending', 'approved', 'confirmed'] }
    }
  });
  if (existingBooking) {
    res.status(409).json({ msg: 'You already have an active booking for this property.' });
    return null;
  }

  const pendingReservations = await countPendingReservations(property.id);
  if (Number(property.availableRooms) - pendingReservations <= 0) {
    res.status(400).json({ msg: 'No rooms are currently available for this property.' });
    return null;
  }

  const amount = Math.round(Number(property.price) * 100);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    res.status(400).json({ msg: 'This property has an invalid monthly price.' });
    return null;
  }

  return {
    propertyId: property.id,
    property,
    checkInDate,
    checkOutDate,
    roomSharing,
    amount
  };
}

async function countPendingReservations(propertyId, transaction) {
  return Booking.count({
    where: {
      propertyId,
      status: 'pending',
      [Op.or]: [
        { paymentStatus: 'paid' },
        { paymentStatus: 'demo' },
        { paymentStatus: null }
      ]
    },
    transaction
  });
}

async function createBookingRecord(userId, details, paymentDetails) {
  return Booking.sequelize.transaction(async transaction => {
    const property = await Property.findByPk(details.propertyId, {
      transaction,
      lock: transaction.LOCK.UPDATE
    });
    if (!property) {
      const error = new Error('Property not found.');
      error.status = 404;
      throw error;
    }

    const existingBooking = await Booking.findOne({
      where: {
        userId,
        propertyId: details.propertyId,
        status: { [Op.in]: ['pending', 'approved', 'confirmed'] }
      },
      transaction
    });
    if (existingBooking) {
      const error = new Error('You already have an active booking for this property.');
      error.status = 409;
      throw error;
    }

    const pendingReservations = await countPendingReservations(details.propertyId, transaction);
    if (Number(property.availableRooms) - pendingReservations <= 0) {
      const error = new Error('No rooms are currently available for this property.');
      error.status = 409;
      throw error;
    }

    return Booking.create({
      userId,
      propertyId: details.propertyId,
      checkInDate: details.checkInDate,
      checkOutDate: details.checkOutDate,
      roomSharing: details.roomSharing,
      ...paymentDetails
    }, { transaction });
  });
}

async function sendBookingConfirmationEmail(booking) {
  try {
    const user = await User.findByPk(booking.userId);
    const property = await Property.findByPk(booking.propertyId);
    if (user && property) {
      await sendEmail(user.email, emailTemplates.bookingConfirmation(booking, property, user));
    }
  } catch (emailError) {
    console.error('Error sending booking confirmation email:', emailError);
  }
}

router.get('/mode', (req, res) => {
  res.json({ demoMode: !process.env.RAZORPAY_KEY_ID });
});

router.post('/demo', auth, async (req, res) => {
  if (process.env.RAZORPAY_KEY_ID) {
    return res.status(403).json({ msg: 'Demo checkout is disabled when Razorpay is configured.' });
  }

  try {
    const details = await getCheckoutDetails(req, res);
    if (!details) {
      return;
    }

    const booking = await createBookingRecord(req.user.id, details, {
      amount: details.amount,
      currency: 'INR',
      paymentStatus: 'demo',
      paidAt: new Date()
    });
    await sendBookingConfirmationEmail(booking);

    res.status(201).json({ msg: 'Demo payment simulated and booking created.', booking });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ msg: error.message });
    }
    console.error('Demo booking creation failed:', error);
    res.status(500).json({ msg: 'Unable to create the demo booking.' });
  }
});

router.post('/create-order', auth, async (req, res) => {
  try {
    const config = getRazorpayConfig();
    if (config.error) {
      return res.status(503).json({ msg: config.error });
    }

    const details = await getCheckoutDetails(req, res);
    if (!details) {
      return;
    }

    const order = await config.client.orders.create({
      amount: details.amount,
      currency: 'INR',
      receipt: `pg_${req.user.id}_${Date.now()}`,
      notes: {
        userId: String(req.user.id),
        propertyId: String(details.propertyId),
        checkInDate: details.checkInDate,
        checkOutDate: details.checkOutDate,
        roomSharing: details.roomSharing
      }
    });

    res.status(201).json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: config.keyId
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    res.status(500).json({ msg: 'Unable to create a payment order.' });
  }
});

router.post('/verify', auth, async (req, res) => {
  try {
    const config = getRazorpayConfig();
    if (config.error) {
      return res.status(503).json({ msg: config.error });
    }

    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body;
    if (
      typeof orderId !== 'string' ||
      typeof paymentId !== 'string' ||
      typeof signature !== 'string' ||
      !/^[a-f0-9]{64}$/i.test(signature)
    ) {
      return res.status(400).json({ msg: 'Payment verification details are invalid.' });
    }

    const expectedSignature = crypto
      .createHmac('sha256', config.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest();
    const receivedSignature = Buffer.from(signature, 'hex');
    if (!crypto.timingSafeEqual(expectedSignature, receivedSignature)) {
      return res.status(400).json({ msg: 'Payment signature verification failed.' });
    }

    let [order, payment] = await Promise.all([
      config.client.orders.fetch(orderId),
      config.client.payments.fetch(paymentId)
    ]);

    if (String(order.notes?.userId) !== String(req.user.id)) {
      return res.status(403).json({ msg: 'This payment order does not belong to your account.' });
    }
    if (
      payment.order_id !== orderId ||
      payment.amount !== order.amount ||
      payment.currency !== order.currency
    ) {
      return res.status(400).json({ msg: 'The payment does not match this order.' });
    }

    if (payment.status === 'authorized') {
      payment = await config.client.payments.capture(paymentId, payment.amount, payment.currency);
      order = await config.client.orders.fetch(orderId);
    }

    if (
      payment.status !== 'captured' ||
      order.status !== 'paid' ||
      order.amount_paid < order.amount
    ) {
      return res.status(400).json({ msg: 'Razorpay has not confirmed a captured payment for this order.' });
    }

    const notes = order.notes || {};
    const propertyId = Number(notes.propertyId);
    if (
      !Number.isInteger(propertyId) ||
      !isValidDate(notes.checkInDate) ||
      !isValidDate(notes.checkOutDate) ||
      notes.checkOutDate <= notes.checkInDate ||
      !roomSharingOptions.has(notes.roomSharing)
    ) {
      return res.status(400).json({ msg: 'The booking details on this order are invalid.' });
    }

    const priorOrderBooking = await Booking.findOne({ where: { razorpayOrderId: orderId } });
    if (priorOrderBooking) {
      if (String(priorOrderBooking.userId) === String(req.user.id) && priorOrderBooking.razorpayPaymentId === paymentId) {
        return res.json({ msg: 'Payment already verified.', booking: priorOrderBooking });
      }
      return res.status(409).json({ msg: 'This payment order has already been used.' });
    }

    const priorPaymentBooking = await Booking.findOne({ where: { razorpayPaymentId: paymentId } });
    if (priorPaymentBooking) {
      return res.status(409).json({ msg: 'This payment has already been applied to a booking.' });
    }

    const booking = await createBookingRecord(req.user.id, {
      propertyId,
      checkInDate: notes.checkInDate,
      checkOutDate: notes.checkOutDate,
      roomSharing: notes.roomSharing
    }, {
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      amount: payment.amount,
      currency: payment.currency,
      paymentStatus: 'paid',
      paidAt: new Date(payment.created_at * 1000)
    });

    await sendBookingConfirmationEmail(booking);

    res.json({ msg: 'Payment verified and booking created.', booking });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ msg: error.message });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ msg: 'This payment has already been applied to a booking.' });
    }
    console.error('Razorpay payment verification failed:', error);
    res.status(500).json({ msg: 'Unable to verify payment.' });
  }
});

module.exports = router;
