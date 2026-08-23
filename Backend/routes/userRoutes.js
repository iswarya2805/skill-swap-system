const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const {
  getProfile,
  updateProfile,
  getAllUsers,
  getPublicUsers,
  searchUsers,
  getUserById,
  uploadProfileImage,
  getMatches
} = require("../controllers/userController");

router.get("/public", getPublicUsers);
router.get("/", protect, getAllUsers);

router.get("/search", protect, searchUsers);

router.get("/profile", protect, getProfile);



router.put(
  "/profile",
  protect,
  upload.single("profileImage"),
  updateProfile
);

router.put(
  "/upload",
  protect,
  upload.single("profileImage"),
  uploadProfileImage
);

router.get("/matches", protect, getMatches);
router.get("/:id", protect, getUserById);






module.exports = router;
