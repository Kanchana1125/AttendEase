
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const protect = require("./middleware/authMiddleware");
const attendanceRoutes = require("./routes/attendanceRoutes");
const adminOnly = require("./middleware/adminMiddleware");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/admin", adminRoutes);


// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to AttendEase API!"
    });
});
// Protected test route
app.get("/api/protected", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You have accessed a protected route!",
        employee: req.employee
    });
});
// Temporary admin access test route
app.get("/api/admin-test", protect, adminOnly, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome, Admin!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`AttendEase server running on port ${PORT}`);
    });
};

startServer();
