const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
require('dotenv').config();

const User = require('../models/User');
const { sendEmail, emailTemplates } = require('../config/email');

const router = express.Router();
const googleClient = new OAuth2Client();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ msg: 'Please enter all fields' });

    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ msg: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: role || 'tenant'
    });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Send welcome email
    try {
      const emailTemplate = emailTemplates.welcome(user);
      await sendEmail(user.email, emailTemplate);
    } catch (emailError) {
      console.error('Error sending welcome email:', emailError);
      // Don't fail the registration if email fails
    }

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// 🔑 Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ msg: 'Please enter all fields' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// Google OAuth login
router.post('/google', async (req, res) => {
  const { credential } = req.body;
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!credential) return res.status(400).json({ msg: 'Google credential is required' });
  if (!clientId) {
    console.error('Google login is unavailable: GOOGLE_CLIENT_ID is not configured');
    return res.status(500).json({ msg: 'Google login is not configured' });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId
    });
    payload = ticket.getPayload();
  } catch (err) {
    return res.status(401).json({ msg: 'Invalid Google credential' });
  }

  if (!payload || !payload.sub || !payload.email || payload.email_verified !== true) {
    return res.status(401).json({ msg: 'Google account must have a verified email address' });
  }

  try {
    const email = payload.email.toLowerCase();
    const password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
    const [user] = await User.findOrCreate({
      where: { email },
      defaults: {
        name: payload.name || email.split('@')[0],
        email,
        password,
        role: 'tenant',
        profilePhoto: payload.picture || null,
        isVerified: true
      }
    });

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// 🔑 Forgot Password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ msg: 'Please enter your email address' });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(400).json({ msg: 'No account found with that email address' });

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour from now

    // Store reset token in user record (you might want to add these fields to your User model)
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = resetTokenExpiry;
    await user.save();

    // Send password reset email
    try {
      const emailTemplate = emailTemplates.passwordReset(user, resetToken);
      await sendEmail(user.email, emailTemplate);
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);
      return res.status(500).json({ msg: 'Error sending reset email' });
    }

    res.json({ msg: 'Password reset email sent' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

// 🔑 Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ msg: 'Please provide token and new password' });

    const user = await User.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: { [require('sequelize').Op.gt]: Date.now() }
      }
    });

    if (!user) return res.status(400).json({ msg: 'Invalid or expired reset token' });

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(newPassword, salt);

    // Update password and clear reset token
    user.password = hashed;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ msg: 'Password reset successful' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
