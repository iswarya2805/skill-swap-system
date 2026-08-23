const jwt = require("jsonwebtoken");
const Tutor = require("../models/Tutor");

module.exports = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ") && req.headers.authorization.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Tutor login required" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "tutor") return res.status(403).json({ message: "Tutor access required" });
    const tutor = await Tutor.findById(decoded.id).select("-password");
    if (!tutor) return res.status(401).json({ message: "Tutor account not found" });
    if (tutor.isBlocked) return res.status(403).json({ message: "Your tutor account has been blocked." });
    if (!tutor.isApproved) return res.status(403).json({ message: "Your tutor account is awaiting Admin approval." });
    req.tutor = tutor;
    next();
  } catch (error) { res.status(401).json({ message: "Invalid tutor session" }); }
};
