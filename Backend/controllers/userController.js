const User = require("../models/User");

// Get Profile
// Get Profile
const getProfile = async (req, res) => {

  try {

    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json(user);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};

// Update Profile
// Update Profile
// Update Profile
const updateProfile = async (req, res) => {
  try {

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // Text fields
    user.name = req.body.name || user.name;
    user.bio = req.body.bio || user.bio;
    user.location = req.body.location || user.location;

    // Skills
    // Frontend is sending arrays directly
    if (req.body.skillsOffered) {

      user.skillsOffered = Array.isArray(req.body.skillsOffered)
        ? req.body.skillsOffered
        : JSON.parse(req.body.skillsOffered);

    }

    if (req.body.skillsWanted) {

      user.skillsWanted = Array.isArray(req.body.skillsWanted)
        ? req.body.skillsWanted
        : JSON.parse(req.body.skillsWanted);

    }

    // Experience
    user.experienceLevel =
      req.body.experienceLevel || user.experienceLevel;

    // Availability
    user.availability =
      req.body.availability || user.availability;

    // Paid mentoring is optional, but its offer details must be complete when enabled.
    if (typeof req.body.isPaidMentor === "boolean") {
      user.isPaidMentor = req.body.isPaidMentor;
    }
    if (req.body.paidSkill) {
      user.paidSkill = {
        title: req.body.paidSkill.title?.trim() || "",
        description: req.body.paidSkill.description?.trim() || "",
        price: Math.max(0, Number(req.body.paidSkill.price) || 0)
      };
    }
    if (user.isPaidMentor && (!user.paidSkill.title || !user.paidSkill.description || !user.paidSkill.price)) {
      return res.status(400).json({ message: "Add a title, description, and price for your paid skill." });
    }

    if (
      !user.bio.trim() ||
      !user.location.trim() ||
      !user.skillsOffered.length ||
      !user.skillsWanted.length ||
      !user.experienceLevel ||
      !user.availability
    ) {
      return res.status(400).json({
        message: "Add your bio, location, teaching skill, wanted skill, experience, and availability before completing your profile."
      });
    }

    // Profile completed
    user.isProfileCompleted = true;

    const updatedUser = await user.save();

    res.status(200).json({
      message: "Profile Updated Successfully",
      user: updatedUser
    });

  } catch (error) {

    console.log("UPDATE PROFILE ERROR:", error);

    res.status(500).json({
      message: error.message
    });

  }
};
// Get All Users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    const filteredUsers = users.filter(
      user => user._id.toString() !== req.user._id.toString()
    );

    return res.status(200).json(filteredUsers);

  } catch (error) {
    console.error("GET ALL USERS ERROR:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: error.message
      });
    }
  }
};

// Public preview used by the guest Browse Skills page.
// Keep this response limited to fields that are safe to show before registration.
const getPublicUsers = async (req, res) => {
  try {
    const users = await User.find({
      isBlocked: false,
      isProfileCompleted: true
    })
      .select("name profileImage bio location skillsOffered skillsWanted experienceLevel availability isPremium isPaidMentor paidSkill")
      .sort({ createdAt: -1 })
      .limit(12);

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search Users
const searchUsers = async (req, res) => {
  try {
    const keyword = req.query.keyword;

    const users = await User.find({
      $and: [
        { _id: { $ne: req.user._id } },
        {
          $or: [
            { name: { $regex: keyword, $options: "i" } },
            { location: { $regex: keyword, $options: "i" } },
            { skillsOffered: { $regex: keyword, $options: "i" } },
            { skillsWanted: { $regex: keyword, $options: "i" } }
          ]
        }
      ]
    }).select("-password");

    res.status(200).json(users);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json(user);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const uploadProfileImage = async (req, res) => {

  try {

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload an image"
      });
    }

    const user = await User.findById(req.user._id);

    user.profileImage = `/uploads/${req.file.filename}`;

    await user.save();

    res.json({
      message: "Profile image uploaded successfully",
      profileImage: user.profileImage
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }

};


const getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);

    const users = await User.find({
      _id: { $ne: currentUser._id },
      isBlocked: false,
      isProfileCompleted: true
    });

    const matchedUsers = users.map(user => {

      const offerMatch = user.skillsOffered.filter(skill =>
        currentUser.skillsWanted.includes(skill)
      );

      const wantMatch = user.skillsWanted.filter(skill =>
        currentUser.skillsOffered.includes(skill)
      );

      const totalMatches = offerMatch.length + wantMatch.length;
      const possibleMatches = Math.max(
        currentUser.skillsOffered.length + currentUser.skillsWanted.length,
        1
      );

      return {
        ...user.toObject(),
        offerMatch,
        wantMatch,
        totalMatches,
        matchPercentage: Math.min(100, Math.round((totalMatches / possibleMatches) * 100))
      };

    }).filter(user => user.totalMatches > 0)
      .sort((a, b) => b.totalMatches - a.totalMatches);

    res.json(matchedUsers);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  getPublicUsers,
  searchUsers,
  getUserById,
  uploadProfileImage,
  getMatches
};


