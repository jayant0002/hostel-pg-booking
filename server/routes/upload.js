const express = require('express');
const { uploadMultiple } = require('../middleware/upload');
const auth = require('../middleware/auth');

const router = express.Router();

// Upload multiple images for property
router.post('/property-images', auth, uploadMultiple, async (req, res) => {
  try {
    if (req.user.role !== 'owner') {
      return res.status(403).json({ msg: 'Only owners can upload property images' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ msg: 'No images uploaded' });
    }

    // Extract image URLs from uploaded files
    const imageUrls = req.files.map(file => file.path);

    res.json({
      msg: 'Images uploaded successfully',
      images: imageUrls,
      count: imageUrls.length
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      msg: 'Error uploading images', 
      error: error.message 
    });
  }
});

// Upload single image (for profile or other uses)
router.post('/single-image', auth, require('../middleware/upload').uploadSingle, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: 'No image uploaded' });
    }

    res.json({
      msg: 'Image uploaded successfully',
      imageUrl: req.file.path
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      msg: 'Error uploading image', 
      error: error.message 
    });
  }
});

// Delete image from Cloudinary
router.delete('/delete-image', auth, async (req, res) => {
  try {
    const { publicId } = req.body;
    
    if (!publicId) {
      return res.status(400).json({ msg: 'Public ID is required' });
    }

    const cloudinary = require('../config/cloudinary');
    
    await cloudinary.uploader.destroy(publicId);
    
    res.json({ msg: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ 
      msg: 'Error deleting image', 
      error: error.message 
    });
  }
});

module.exports = router;
