const express = require('express');
const Property = require('../models/Property');
const auth = require('../middleware/auth');
const { uploadMultiple } = require('../middleware/upload');
const { updatePropertyLocation } = require('../config/geocoding');

const router = express.Router();

// ✅ Owner adds new property with images
router.post('/add', auth, uploadMultiple, async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ msg: 'Only owners can add property' });
    }

    const { title, location, price, description } = req.body;

    // Extract image URLs from uploaded files
    const images = req.files ? req.files.map(file => file.path) : [];

    const property = await Property.create({
      title,
      location,
      price,
      description,
      images,
      ownerId: req.user.id
    });

    // Update property with coordinates and distance from nearest college
    await updatePropertyLocation(property);

    res.json(property);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ Owner gets their properties
router.get('/my', auth, async (req, res) => {
  try {
    const properties = await Property.findAll({ where: { ownerId: req.user.id } });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ All users see all properties
router.get('/all', async (req, res) => {
  try {
    const properties = await Property.findAll({
      include: [{ association: 'owner', attributes: ['name', 'email'] }]
    });
    res.json(properties);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const property = await Property.findByPk(req.params.id);
    if (!property) {
      return res.status(404).json({ msg: 'Property not found' });
    }

    res.json(property);
  } catch (err) {
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
