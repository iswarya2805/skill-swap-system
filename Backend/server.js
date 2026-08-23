const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");


dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

const path = require("path");

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const authRoutes = require("./routes/authRoutes");

app.use("/api/auth", authRoutes);

const userRoutes = require("./routes/userRoutes");

app.use("/api/users", userRoutes);

const swapRoutes = require("./routes/swapRoutes");

app.use("/api/swaps", swapRoutes);

const dashboardRoutes = require("./routes/dashboardRoutes");

app.use("/api/dashboard", dashboardRoutes);

const tutorialRoutes = require("./routes/tutorialRoutes");

app.use("/api/tutorials", tutorialRoutes);

const reviewRoutes = require("./routes/reviewRoutes");

app.use("/api/reviews", reviewRoutes);

const progressRoutes = require("./routes/progressRoutes");

app.use("/api/progress", progressRoutes);

const adminRoutes=require("./routes/adminRoutes");

app.use("/api/admin",adminRoutes);

const adminManagementRoutes =
require("./routes/adminManagementRoutes");


app.use(
"/api/admin/manage",
adminManagementRoutes
);  
const learningPlanRoutes = require("./routes/learningPlanRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const messageRoutes = require("./routes/messageRoutes");
const progresssRoutes = require("./routes/progresssRoutes");
const swapCompletionRoutes = require("./routes/swapCompletionRoutes");
const subscriptionRoutes = require("./routes/subscriptionRoutes");
const paidSessionRoutes = require("./routes/paidSessionRoutes");
const learningSessionRoutes = require("./routes/learningSessionRoutes");
const tutorRoutes = require("./routes/tutorRoutes");
const academyRoutes = require("./routes/academyRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const companyRoutes = require("./routes/companyRoutes");
const hiringRoutes = require("./routes/hiringRoutes");

app.use("/api/learning-plans", learningPlanRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/swaps", swapCompletionRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/paid-sessions", paidSessionRoutes);
app.use("/api/learning-sessions", learningSessionRoutes);
app.use("/api/tutors", tutorRoutes);
app.use("/api/academy", academyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/hiring-requests", hiringRoutes);

app.get("/", (req, res) => {
  res.send("SkillBridge API Running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
