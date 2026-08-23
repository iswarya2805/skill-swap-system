const express = require("express");
const router = express.Router();

const Admin = require("../models/Admin");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const adminMiddleware = require("../middleware/adminMiddleware");
const {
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
} = require("../controllers/adminController");


// Admin Login
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;


        const admin = await Admin.findOne({ email });


        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }


        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );


        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }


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


        res.json({
            message: "Login successful",
            token,
            admin: {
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

});



// Admin Profile (Protected)
router.get("/profile", adminMiddleware, async (req, res) => {

    try {

        const admin = await Admin.findById(req.admin.id)
            .select("-password");


        res.status(200).json(admin);


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

router.get("/users",
    adminMiddleware,
    getAllUsers);




router.get("/swaps",
    adminMiddleware,
    getAllSwaps);


router.get("/tutorials",
    adminMiddleware,
    getAllTutorials);


router.get("/reviews",
    adminMiddleware,
    getAllReviews);


router.get("/stats",
    adminMiddleware,
    getStats);

router.get("/tutors", adminMiddleware, getAllTutors);
router.put("/tutors/:id/status", adminMiddleware, updateTutorStatus);
router.get("/tutor-sessions", adminMiddleware, getTutorSessionsForAdmin);
router.put("/tutor-sessions/:id/moderate", adminMiddleware, moderateTutorSession);
router.delete("/tutor-sessions/:id", adminMiddleware, deleteTutorSessionByAdmin);
router.get("/companies", adminMiddleware, getAllCompanies);
router.put("/companies/:id/status", adminMiddleware, updateCompanyStatus);
router.delete("/companies/:id", adminMiddleware, deleteCompany);

    // Block User
router.put(
    "/users/:id/block",
    adminMiddleware,
    blockUser
);

// Unblock User
router.put(
    "/users/:id/unblock",
    adminMiddleware,
    unblockUser
);

// Delete User
router.delete(
    "/users/:id",
    adminMiddleware,
    deleteUser
);


module.exports = router;
