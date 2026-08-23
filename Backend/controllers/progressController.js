const LearningProgress = require("../models/LearningProgress");

const markCompleted = async (req, res) => {
  try {
    const { tutorialId } = req.body;

    let progress = await LearningProgress.findOne({
      user: req.user._id,
      tutorial: tutorialId,
    });

    if (progress) {
      return res.status(400).json({
        message: "Tutorial already completed",
      });
    }

    progress = await LearningProgress.create({
      user: req.user._id,
      tutorial: tutorialId,
      completed: true,
      completedAt: new Date(),
    });

    res.status(201).json({
      message: "Tutorial Completed",
      progress,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getMyProgress = async (req, res) => {
  try {

    const progress = await LearningProgress.find({
      user: req.user._id,
    }).populate("tutorial");

    res.json(progress);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  markCompleted,
  getMyProgress,
};