const SwapRequest = require("../models/SwapRequest");
const Tutorial = require("../models/Tutorial");

const getTutorials = async (req, res) => {
  try {
    const tutorials = await Tutorial.find();

    res.json(tutorials);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
const getTutorialBySkill = async (req, res) => {
  try {
    const tutorial = await Tutorial.findOne({
      skill: req.params.skill,
    });

    if (!tutorial) {
      return res.status(404).json({
        message: "Tutorial not found",
      });
    }

    res.json(tutorial);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
const addTutorial = async (req, res) => {
  try {
    const tutorial = await Tutorial.create(req.body);

    res.status(201).json({
      message: "Tutorial Added",
      tutorial,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getMyTutorials = async (req, res) => {
  try {
    const acceptedSwaps = await SwapRequest.find({
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id }
      ],
      status: "Accepted",
    });

    const skills = [];

    acceptedSwaps.forEach((swap) => {
      skills.push(swap.senderSkill);
      skills.push(swap.receiverSkill);
    });

    const tutorials = await Tutorial.find({
      skill: { $in: skills },
    });

    res.json(tutorials);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getTutorials,
  getTutorialBySkill,
  addTutorial,
  getMyTutorials
};