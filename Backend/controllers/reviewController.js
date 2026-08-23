const Review = require("../models/Review");

const addReview = async (req, res) => {
  try {
    const review = await Review.create({
      reviewer: req.user._id,
      reviewFor: req.body.reviewFor,
      swapRequest: req.body.swapRequest,
      rating: req.body.rating,
      comment: req.body.comment,
    });

    res.status(201).json({
      message: "Review Added Successfully",
      review,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      reviewFor: req.params.userId,
    }).populate("reviewer", "name email");

    res.json(reviews);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  addReview,
  getReviews,
};