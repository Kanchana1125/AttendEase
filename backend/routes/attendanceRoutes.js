
const express = require("express");

const {
    checkIn,
    checkOut,
    getAttendanceHistory
} = require("../controllers/attendanceController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Employee check-in
router.post("/checkin", protect, checkIn);

// Employee check-out
router.post("/checkout", protect, checkOut);

// Employee attendance history
router.get("/history", protect, getAttendanceHistory);

module.exports = router;
