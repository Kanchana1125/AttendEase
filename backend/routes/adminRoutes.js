
const express = require("express");

const {
    getAllEmployees,
    getTodayAttendance
} = require("../controllers/adminController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

// Admin-only: View all employees
router.get("/employees", protect, adminOnly, getAllEmployees);
// Admin-only: View today's attendance
router.get("/attendance/today", protect, adminOnly, getTodayAttendance);

module.exports = router;
