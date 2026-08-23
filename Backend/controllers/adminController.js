const Admin = require("../models/Admin");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Swap = require("../models/SwapRequest");
const Tutorial = require("../models/Tutorial");
const Rating = require("../models/Rating");
const Tutor = require("../models/Tutor");
const TutorLearningSession = require("../models/TutorLearningSession");
const Company = require("../models/Company");

const getAllCompanies = async (_req, res) => { try { res.json(await Company.find().select("-password").sort({ createdAt: -1 })); } catch (error) { res.status(500).json({ message: error.message }); } };
const updateCompanyStatus = async (req, res) => { try { const company = await Company.findById(req.params.id); if (!company) return res.status(404).json({ message: "Company not found" }); if (["pending", "approved", "rejected", "blocked"].includes(req.body.status)) company.status = req.body.status; await company.save(); res.json(company); } catch (error) { res.status(500).json({ message: error.message }); } };
const deleteCompany = async (req,res) => { try { const company=await Company.findByIdAndDelete(req.params.id); if(!company)return res.status(404).json({message:"Company not found"});res.json({message:"Company deleted"}); }catch(error){res.status(500).json({message:error.message});} };

const getAllTutors = async (req, res) => {
    try { res.json(await Tutor.find().select("-password").sort({ createdAt: -1 })); }
    catch (error) { res.status(500).json({ message: error.message }); }
};

const updateTutorStatus = async (req, res) => {
    try {
        const tutor = await Tutor.findById(req.params.id);
        if (!tutor) return res.status(404).json({ message: "Tutor not found" });
        if (typeof req.body.isApproved === "boolean") tutor.isApproved = req.body.isApproved;
        if (typeof req.body.isBlocked === "boolean") tutor.isBlocked = req.body.isBlocked;
        await tutor.save();
        res.json({ message: "Tutor status updated", tutor });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

const getTutorSessionsForAdmin = async (req, res) => {
    try { res.json(await TutorLearningSession.find().populate("tutor", "name email").sort({ updatedAt: -1 })); }
    catch (error) { res.status(500).json({ message: error.message }); }
};

const moderateTutorSession = async (req, res) => {
    try {
        const session = await TutorLearningSession.findById(req.params.id);
        if (!session) return res.status(404).json({ message: "Tutor learning session not found" });
        session.isPublished = Boolean(req.body.isPublished);
        await session.save();
        res.json({ message: session.isPublished ? "Tutor learning session approved and published" : "Tutor learning session unpublished", session });
    } catch (error) { res.status(500).json({ message: error.message }); }
};

const deleteTutorSessionByAdmin = async (req, res) => {
    try { const session = await TutorLearningSession.findByIdAndDelete(req.params.id); if (!session) return res.status(404).json({ message: "Tutor learning session not found" }); res.json({ message: "Tutor learning session deleted" }); }
    catch (error) { res.status(500).json({ message: error.message }); }
};


// Admin Login
const adminLogin = async (req, res) => {

    try {

        const { email, password } = req.body;


        // Check admin exists
        const admin = await Admin.findOne({ email });


        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }


        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );


        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }


        // Create JWT token
        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );


        res.status(200).json({
            message: "Admin login successful",
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};



// Get Admin Profile
const getAdminProfile = async (req, res) => {

    try {

        const admin = await Admin.findById(req.admin.id)
            .select("-password");


        res.status(200).json(admin);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const getAllUsers = async (req, res) => {
    try {

        const users = await User.find()
            .select("-password");

        res.status(200).json(users);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};



const getAllSwaps = async (req, res) => {

    try {

        const swaps = await Swap.find()
            .populate("sender receiver");

        res.status(200).json(swaps);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const getAllTutorials = async (req, res) => {

    try {

        const tutorials = await Tutorial.find()
            .populate("skill", "name");

        res.status(200).json(tutorials);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const getAllReviews = async (req, res) => {

    try {

        const reviews = await Rating.find()
            .populate("reviewer", "name email")
            .populate("reviewedUser", "name email")
            .populate("swap");


        res.status(200).json(reviews);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

const getStats = async (req, res) => {

    try {

        const users = await User.countDocuments();
        const skills = await Skill.countDocuments();
        const swaps = await Swap.countDocuments();
        const tutorials = await Tutorial.countDocuments();
        const reviews = await Rating.countDocuments();
        const pendingSwaps = await Swap.countDocuments({ status: "Pending" });
        const acceptedSwaps = await Swap.countDocuments({ status: "Accepted" });
        const completedSwaps = await Swap.countDocuments({ status: "Completed" });


        res.json({
            users,
            swaps,
            pendingSwaps,
            acceptedSwaps,
            completedSwaps,
            tutorials,
            reviews,
        });


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
// Block User
const blockUser = async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.isBlocked = true;

        await user.save();

        res.status(200).json({
            message: "User blocked successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// Unblock User
const unblockUser = async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.isBlocked = false;

        await user.save();

        res.status(200).json({
            message: "User unblocked successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

// Delete User
const deleteUser = async (req, res) => {

    try {

        const user = await User.findById(req.params.id);

        if (!user) {

            return res.status(404).json({
                message: "User not found"
            });

        }

        await User.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};

module.exports = {
    adminLogin,
    getAdminProfile,
    getAllUsers,
    getAllSwaps,
    getAllTutorials,
    getAllReviews,
    getStats,
    blockUser,
    unblockUser,
    deleteUser,
    getAllTutors,
    updateTutorStatus,
    getTutorSessionsForAdmin,
    moderateTutorSession,
    deleteTutorSessionByAdmin
    ,getAllCompanies, updateCompanyStatus, deleteCompany
};
