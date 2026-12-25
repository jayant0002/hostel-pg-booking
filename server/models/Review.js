const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');
const Property = require('./Property');

const Review = sequelize.define('Review', {
  id: { 
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  rating: { 
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 5
    }
  },
  comment: { 
    type: DataTypes.TEXT,
    allowNull: true
  },
  ownerReply: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  propertyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Property,
      key: 'id'
    }
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id'
    }
  }
}, {
  timestamps: true,
  tableName: "reviews"
});

// Relationships
Review.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Review.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });
User.hasMany(Review, { foreignKey: 'userId', as: 'reviews' });
Property.hasMany(Review, { foreignKey: 'propertyId', as: 'reviews' });

module.exports = Review;
