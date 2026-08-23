const Swap = require("../models/Swap");
const Rating = require("../models/Rating");

exports.completeSwap = async (req, res) => {
  try {
    const swap = await Swap.findById(req.params.swapId);

    if (!swap) {
      return res.status(404).json({
        message: "Swap not found"
      });
    }

    if (
      swap.requester.toString() !== req.user.id &&
      swap.receiver.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (swap.status !== "active") {
      return res.status(400).json({
        message: "Only active swaps can be completed"
      });
    }

    swap.status = "completed";
    swap.completedAt = new Date();

    await swap.save();

    res.json({
      message: "Skill swap completed successfully",
      swap
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.addRating = async (req, res) => {
  try {
    const { rating, feedback } = req.body;

    const swap = await Swap.findById(req.params.swapId);

    if (!swap) {
      return res.status(404).json({
        message: "Swap not found"
      });
    }

    if (swap.status !== "completed") {
      return res.status(400).json({
        message: "Complete the swap before rating"
      });
    }

    if (
      swap.requester.toString() !== req.user.id &&
      swap.receiver.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({ message: "Please choose a rating from 1 to 5" });
    }

    const reviewedUser = swap.requester.toString() === req.user.id
      ? swap.receiver
      : swap.requester;

    const existingRating = await Rating.findOne({
      swap: swap._id,
      reviewer: req.user.id
    });

    if (existingRating) {
      return res.status(400).json({
        message: "You have already rated this swap"
      });
    }

    const newRating = await Rating.create({
      swap: swap._id,
      reviewer: req.user.id,
      reviewedUser,
      rating: Number(rating),
      feedback: feedback?.trim() || ""
    });

    res.status(201).json({
      message: "Rating submitted successfully",
      rating: newRating
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.getRatingDetails = async (req, res) => {
  try {
    const swap = await Swap.findById(req.params.swapId)
      .populate("requester", "name profileImage")
      .populate("receiver", "name profileImage");

    if (!swap) return res.status(404).json({ message: "Swap not found" });

    const isRequester = swap.requester._id.toString() === req.user.id;
    const isReceiver = swap.receiver._id.toString() === req.user.id;

    if (!isRequester && !isReceiver) return res.status(403).json({ message: "Not authorized" });

    const existingRating = await Rating.findOne({ swap: swap._id, reviewer: req.user.id });

    res.json({
      status: swap.status,
      partner: isRequester ? swap.receiver : swap.requester,
      alreadyRated: Boolean(existingRating)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
