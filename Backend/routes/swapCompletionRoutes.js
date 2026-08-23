const express = require("express");

const router = express.Router();

const {
  completeSwap,
  addRating,
  getRatingDetails
} = require("../controllers/swapCompletionController");

const protect  = require("../middleware/authMiddleware");

router.put(
  "/:swapId/complete",
  protect,
  completeSwap
);

router.post(
  "/:swapId/rating",
  protect,
  addRating
);

router.get(
  "/:swapId/rating-details",
  protect,
  getRatingDetails
);

module.exports = router;
