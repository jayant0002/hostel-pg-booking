const express = require('express');
const Review = require('../models/Review');
const Property = require('../models/Property');
const auth = require('../middleware/auth');

const router = express.Router();

// ✅ Create a review for a property
router.post('/add', auth, async (req, res) => {
  try {
    const { propertyId, rating, comment } = req.body;

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ msg: 'Rating must be between 1 and 5' });
    }

    // Check if property exists
    const property = await Property.findByPk(propertyId);
    if (!property) {
      return res.status(404).json({ msg: 'Property not found' });
    }

    // Check if user has already reviewed this property
    const existingReview = await Review.findOne({
      where: { propertyId, userId: req.user.id }
    });

    if (existingReview) {
      return res.status(400).json({ msg: 'You have already reviewed this property' });
    }

    // Create review
    const review = await Review.create({
      propertyId,
      userId: req.user.id,
      rating,
      comment
    });

    // Get review with user info
    const reviewWithUser = await Review.findByPk(review.id, {
      include: [{ association: 'user', attributes: ['name', 'email'] }]
    });

    res.json(reviewWithUser);
  } catch (err) {
    console.error('Review creation error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ Get all reviews for a property
router.get('/property/:propertyId', async (req, res) => {
  try {
    const { propertyId } = req.params;

    const reviews = await Review.findAll({
      where: { propertyId },
      include: [{ association: 'user', attributes: ['name', 'email'] }],
      order: [['createdAt', 'DESC']]
    });

    // Calculate average rating
    const avgRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

    res.json({
      reviews,
      averageRating: avgRating.toFixed(1),
      totalReviews: reviews.length
    });
  } catch (err) {
    console.error('Get reviews error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ Owner reply to a review
router.post('/reply/:reviewId', auth, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { ownerReply } = req.body;

    const review = await Review.findByPk(reviewId, {
      include: [{ association: 'property', include: [{ association: 'owner' }] }]
    });

    if (!review) {
      return res.status(404).json({ msg: 'Review not found' });
    }

    // Check if user is the owner of the property
    if (review.property.ownerId !== req.user.id) {
      return res.status(403).json({ msg: 'Only property owners can reply to reviews' });
    }

    // Update review with owner reply
    await review.update({ ownerReply });

    res.json({ msg: 'Reply added successfully', review });
  } catch (err) {
    console.error('Reply error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ Get user's reviews
router.get('/my', auth, async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { userId: req.user.id },
      include: [{ association: 'property', attributes: ['title', 'location'] }],
      order: [['createdAt', 'DESC']]
    });

    res.json(reviews);
  } catch (err) {
    console.error('Get user reviews error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

// ✅ Get property reviews summary (for property listings)
router.get('/summary/:propertyId', async (req, res) => {
  try {
    const { propertyId } = req.params;

    const reviews = await Review.findAll({
      where: { propertyId },
      attributes: ['rating']
    });

    const totalReviews = reviews.length;
    const avgRating = totalReviews > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
      : 0;

    // Count ratings by star level
    const ratingCounts = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0
    };

    reviews.forEach(review => {
      ratingCounts[review.rating]++;
    });

    res.json({
      averageRating: avgRating.toFixed(1),
      totalReviews,
      ratingCounts
    });
  } catch (err) {
    console.error('Get review summary error:', err);
    res.status(500).json({ msg: 'Server error', error: err.message });
  }
});

module.exports = router;
