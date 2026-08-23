const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getTutorials,
  getTutorialBySkill,
  addTutorial,
  getMyTutorials
} = require("../controllers/tutorialController");

router.get("/", protect, getTutorials);

router.get("/my-learning", protect, getMyTutorials);

router.get("/:skill", protect, getTutorialBySkill);

router.post("/", protect, addTutorial);

module.exports = router;