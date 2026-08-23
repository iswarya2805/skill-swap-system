const User = require("../models/User");
const Tutor = require("../models/Tutor");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const passwordMeetsRequirements = (password) => (
    typeof password === "string" &&
    password.length >= 10 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
);

const passwordRequirementMessage =
    "Password must be at least 10 characters and include an uppercase letter, lowercase letter, number, and special character.";

// REGISTER USER
const registerUser = async (req, res) => {
    try {

        const { name, email, password, role = "user", username, bio, expertise, isPaidTutor = false } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();

        if (!["user", "tutor"].includes(role)) {
            return res.status(400).json({ message: "Please choose either a user or tutor account." });
        }

        if (!passwordMeetsRequirements(password)) {
            return res.status(400).json({ message: passwordRequirementMessage });
        }

        // Keep account emails unique across both account types.
        const [existingUser, existingTutor] = await Promise.all([
            User.findOne({ email: normalizedEmail }),
            Tutor.findOne({ email: normalizedEmail })
        ]);

        if (existingUser || existingTutor) {
            return res.status(400).json({
                message: "An account with this email already exists"
            });
        }

        if (role === "tutor") {
            const normalizedUsername = username?.trim().toLowerCase();
            if (!normalizedUsername) return res.status(400).json({ message: "Tutor username is required." });
            if (await Tutor.findOne({ username: normalizedUsername })) return res.status(400).json({ message: "This tutor username is already in use." });

            const hashedPassword = await bcrypt.hash(password, 10);
            const tutor = await Tutor.create({
                name: name?.trim(), username: normalizedUsername, email: normalizedEmail,
                password: hashedPassword, bio: bio?.trim() || "",
                expertise: Array.isArray(expertise) ? expertise.filter(Boolean) : String(expertise || "").split(",").map((skill) => skill.trim()).filter(Boolean),
                isPaidTutor: isPaidTutor === true || isPaidTutor === "true"
            });
            return res.status(201).json({
                message: "Tutor registration submitted. An admin must approve your account before you can sign in.",
                tutor: { id: tutor._id, name: tutor.name, username: tutor.username, email: tutor.email, role: tutor.role, isApproved: tutor.isApproved }
            });
        }


        // Password hashing
        const hashedPassword = await bcrypt.hash(password, 10);


        // Create user
        const user = await User.create({
            name,
            email: normalizedEmail,
            password: hashedPassword
        });
        


       // Create JWT token
const token = jwt.sign(
    {
        id: user._id
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "1d"
    }
);

res.status(201).json({
    message: "User registered successfully",

    token,

    user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isProfileCompleted: user.isProfileCompleted,
        role: user.role
    }
});


    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};



// LOGIN USER
const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;


        // Find user
        const user = await User.findOne({ email });


        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // Check if user is blocked
        if (user.isBlocked) {
            return res.status(403).json({
                message: "Your account has been blocked by the admin."
            });
        }


        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );


        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }



        // Create JWT token
        const token = jwt.sign(
            {
                id: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );



        res.json({

            message: "Login successful",

            token,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isProfileCompleted: user.isProfileCompleted,
                role: user.role
            }

        });



    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};



module.exports = {
    registerUser,
    loginUser
};
