const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const multer = require('multer');
const path = require('path');

// Image upload storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// GET profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// UPDATE profile
router.put('/update', auth, upload.single('profilePhoto'), async (req, res) => {
  try {
    const { name, phoneNumber } = req.body;
    const updateData = {};

    if (name) updateData.name = name;
    if (phoneNumber) updateData.phoneNumber = phoneNumber;
    if (req.file) updateData.profilePhoto = `/uploads/${req.file.filename}`;

    await User.update(updateData, { where: { id: req.user.id } });

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json({ msg: 'Profile updated', user: updatedUser });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// VERIFY
router.put('/verify', auth, async (req, res) => {
  try {
    await User.update({ isVerified: true }, { where: { id: req.user.id } });
    res.json({ msg: 'Contact verified' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
