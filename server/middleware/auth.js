const jwt = require('jsonwebtoken');
const User = require('../models/User');
require('dotenv').config();

module.exports = async (req, res, next) => {
  try {
    // Token accept from: Headers → Authorization: Bearer <token>
    // OR optional: /route?token=<token>
    const token =
      req.header('Authorization')?.replace('Bearer ', '') ||
      req.query.token;

    if (!token) {
      return res.status(401).json({
        msg: 'No token provided. Authorization denied'
      });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ msg: 'Invalid or expired token' });
    }

    // Fetch user by ID, excluding password
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({
        msg: 'User not found. Authorization denied'
      });
    }

    // Attach user to request
    req.user = user;

    next();

  } catch (err) {
    console.error('AUTH MIDDLEWARE ERROR:', err);
    return res.status(500).json({
      msg: 'Server error in authentication',
      error: err.message
    });
  }
};
