const Progress = require("../models/Progress");
const Session = require("../models/Session");
const LearningPlan = require("../models/LearningPlan");

exports.getProgress = async (req, res) => {
  try {
    const swapId = req.params.swapId;

    const plan = await LearningPlan.findOne({
      swap: swapId
    });

    const sessions = await Session.find({
      swap: swapId
    });

    const completedSessions = sessions.filter(
      (session) => session.status === "completed"
    ).length;

    const totalSessions = sessions.length;

    const goalProgress = plan ? plan.progress : 0;

    const sessionProgress =
      totalSessions > 0
        ? Math.round(
            (completedSessions / totalSessions) * 100
          )
        : 0;

    const progressParts = [];

if (plan) {
  progressParts.push(goalProgress);
}

if (totalSessions > 0) {
  progressParts.push(sessionProgress);
}

const percentage =
  progressParts.length > 0
    ? Math.round(
        progressParts.reduce((total, value) => total + value, 0) /
        progressParts.length
      )
    : 0;

    let progress = await Progress.findOne({
      swap: swapId,
      user: req.user.id
    });

    if (!progress) {
      progress = await Progress.create({
        swap: swapId,
        learningPlan: plan?._id,
        user: req.user.id,
        completedSessions,
        totalSessions,
        percentage
      });
    } else {
      progress.completedSessions = completedSessions;
      progress.totalSessions = totalSessions;
      progress.percentage = percentage;

      await progress.save();
    }

    res.json(progress);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};