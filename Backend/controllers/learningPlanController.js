const LearningPlan = require("../models/LearningPlan");
const Swap = require("../models/Swap");

const isSwapParticipant = (swap, userId) =>
  swap.requester.toString() === userId || swap.receiver.toString() === userId;

const isYouTubeUrl = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ["youtube.com", "www.youtube.com", "youtu.be", "www.youtu.be"].includes(url.hostname);
  } catch {
    return false;
  }
};

exports.createLearningPlan = async (req, res) => {
  try {
    const { swapId, title, description, goals } = req.body;

    const swap = await Swap.findById(swapId);

    if (!swap) {
      return res.status(404).json({
        message: "Swap not found"
      });
    }

    if (!isSwapParticipant(swap, req.user.id)) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    if (swap.status !== "accepted" && swap.status !== "active") {
      return res.status(400).json({
        message: "Learning plan can only be created for an accepted swap"
      });
    }

    let plan = await LearningPlan.findOne({ swap: swapId });

    if (plan) {
      return res.status(400).json({
        message: "Learning plan already exists"
      });
    }

    if (!Array.isArray(goals) || goals.length === 0 || goals.some((goal) => !goal.title?.trim() || !isYouTubeUrl(goal.videoUrl))) {
      return res.status(400).json({ message: "Each goal needs a title and any video link must be a valid YouTube URL" });
    }

    plan = await LearningPlan.create({
      swap: swapId,
      createdBy: req.user.id,
      title,
      description,
      goals
    });

    swap.status = "active";
    swap.startedAt = new Date();

    await swap.save();

    res.status(201).json({
      message: "Learning plan created successfully",
      plan
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.getLearningPlan = async (req, res) => {
  try {
    const swap = await Swap.findById(req.params.swapId);

    if (!swap) {
      return res.status(404).json({ message: "Swap not found" });
    }

    if (!isSwapParticipant(swap, req.user.id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const plan = await LearningPlan.findOne({
      swap: req.params.swapId
    }).populate("createdBy", "name");

    if (!plan) {
      return res.status(404).json({
        message: "Learning plan not found"
      });
    }

    res.json(plan);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.updateGoal = async (req, res) => {
  try {
    const { goalId } = req.params;

    const plan = await LearningPlan.findById(req.params.planId);

    if (!plan) {
      return res.status(404).json({
        message: "Learning plan not found"
      });
    }

    const swap = await Swap.findById(plan.swap);

    if (!swap || !isSwapParticipant(swap, req.user.id)) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // The person receiving the plan is the learner who confirms completion.
    if (plan.createdBy.toString() === req.user.id) {
      return res.status(403).json({ message: "Only the learning partner can mark this goal complete" });
    }

    const goal = plan.goals.id(goalId);

    if (!goal) {
      return res.status(404).json({
        message: "Goal not found"
      });
    }

    goal.completed = req.body.completed;

    const completedGoals = plan.goals.filter(
      (item) => item.completed
    ).length;

    plan.progress =
      plan.goals.length > 0
        ? Math.round((completedGoals / plan.goals.length) * 100)
        : 0;

    if (plan.progress === 100) {
      plan.status = "completed";
    } else if (plan.progress > 0) {
      plan.status = "in_progress";
    } else {
      plan.status = "not_started";
    }

    await plan.save();

    res.json({
      message: "Goal updated successfully",
      plan
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.uploadGoalMaterial = async (req, res) => {
  try {
    const plan = await LearningPlan.findById(req.params.planId);
    if (!plan) return res.status(404).json({ message: "Learning plan not found" });

    const swap = await Swap.findById(plan.swap);
    if (!swap || !isSwapParticipant(swap, req.user.id)) return res.status(403).json({ message: "Not authorized" });
    if (plan.createdBy.toString() !== req.user.id) return res.status(403).json({ message: "Only the plan creator can upload lesson material" });

    const goal = plan.goals.id(req.params.goalId);
    if (!goal) return res.status(404).json({ message: "Learning goal not found" });

    const uploadedVideo = req.files?.video?.[0];
    const notes = req.files?.notes || [];
    if (!uploadedVideo && !notes.length) return res.status(400).json({ message: "Choose a video or note file to upload" });

    if (uploadedVideo) {
      goal.uploadedVideo = { fileName: uploadedVideo.originalname, url: `/uploads/${uploadedVideo.filename}`, mimeType: uploadedVideo.mimetype };
    }
    notes.forEach((note) => goal.notes.push({ fileName: note.originalname, url: `/uploads/${note.filename}`, mimeType: note.mimetype }));

    await plan.save();
    res.json({ message: "Learning material uploaded successfully", plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
