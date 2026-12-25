const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');

const Property = sequelize.define('Property', {
  id: { 
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  title: { 
    type: DataTypes.STRING,
    allowNull: false 
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true,
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true,
  },
  distanceFromCollege: {
    type: DataTypes.DECIMAL(8, 2),
    allowNull: true,
  },
  price: { 
    type: DataTypes.FLOAT,
    allowNull: false 
  },
  description: { 
    type: DataTypes.TEXT 
  },
  images: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  amenities: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    allowNull: false,
    defaultValue: []
  },
  gender: {
    type: DataTypes.ENUM('boys', 'girls', 'co-ed'),
    defaultValue: 'co-ed'
  },
  totalRooms: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  availableRooms: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  }
}, {
  timestamps: true,
  tableName: "properties"
});

// Relationship
Property.belongsTo(User, { foreignKey: 'ownerId', as: 'owner' });
User.hasMany(Property, { foreignKey: 'ownerId', as: 'properties' });

module.exports = Property;
