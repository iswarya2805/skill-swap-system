const Session = require("../models/Session");
const Swap = require("../models/Swap");

exports.createSession = async (req, res) => {
  try {
    const {
      swapId,
      learningPlan,
      teacher,
      learner,
      title,
      description,
      date,
      duration,
      meetingLink
    } = req.body;

    const swap = await Swap.findById(swapId);

    if (!swap) {
      return res.status(404).json({
        message: "Swap not found"
      });
    }

    if (swap.status !== "active") {
      return res.status(400).json({
        message: "Swap is not active"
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
const otherUserId =
  swap.requester.toString() === req.user._id.toString()
    ? swap.receiver
    : swap.requester;

const session = await Session.create({
  swap: swapId,
  teacher: req.user._id,
  learner: otherUserId,
  title,
  description,
  date,
  duration,
  meetingLink
});

    res.status(201).json({
      message: "Session scheduled successfully",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({
      swap: req.params.swapId
    })
      .populate("teacher", "name profileImage")
      .populate("learner", "name profileImage")
      .sort({ date: 1 });

    res.json(sessions);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.completeSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      return res.status(404).json({
        message: "Session not found"
      });
    }

    if (session.learner.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Only the learner can mark this session complete"
      });
    }

    session.status = "completed";
    session.completedAt = new Date();

    await session.save();

    res.json({
      message: "Session completed successfully",
      session
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
