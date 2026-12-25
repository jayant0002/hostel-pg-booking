const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');
const Property = require('./Property');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'confirmed', 'rejected'),
    defaultValue: 'pending'
  },
  checkInDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  checkOutDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  roomSharing: {
    type: DataTypes.STRING,
    allowNull: true
  },
  razorpayOrderId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  razorpayPaymentId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  currency: {
    type: DataTypes.STRING(3),
    allowNull: true
  },
  paymentStatus: {
    type: DataTypes.STRING,
    allowNull: true
  },
  paidAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: "bookings"
});

// Relationships
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });

Booking.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });
Property.hasMany(Booking, { foreignKey: 'propertyId', as: 'bookings' });

module.exports = Booking;
