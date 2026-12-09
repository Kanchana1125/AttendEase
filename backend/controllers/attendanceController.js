
const Attendance = require("../models/Attendance");

// Get the start of the current day in Indian Standard Time
const getToday = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const dateParts = {};

    parts.forEach((part) => {
        dateParts[part.type] = part.value;
    });

    return new Date(
        `${dateParts.year}-${dateParts.month}-${dateParts.day}T00:00:00+05:30`
    );
};

// Employee Check-In
const checkIn = async (req, res) => {
    try {
        const employeeId = req.employee.id;
        const today = getToday();

        // Check whether employee has already checked in today
        const existingAttendance = await Attendance.findOne({
            employee: employeeId,
            date: today
        });

        if (existingAttendance) {
            return res.status(409).json({
                success: false,
                message: "You have already checked in today."
            });
        }

        // Create attendance record
        const attendance = await Attendance.create({
            employee: employeeId,
            date: today,
            checkIn: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Check-in successful!",
            attendance
        });

    } catch (error) {
        console.error("Check-in error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to check in."
        });
    }
};

const checkOut = async (req, res) => {
    try {
        const employeeId = req.employee.id;
        const today = getToday();

        // Find today's attendance record
        const attendance = await Attendance.findOne({
            employee: employeeId,
            date: today
        });

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: "Please check in before checking out."
            });
        }

        if (attendance.checkOut) {
            return res.status(409).json({
                success: false,
                message: "You have already checked out today."
            });
        }

        // Save check-out time
        const checkOutTime = new Date();

        attendance.checkOut = checkOutTime;

        // Calculate working time in minutes
        const workingTime =
            checkOutTime - attendance.checkIn;

        attendance.workingMinutes = Math.floor(
            workingTime / (1000 * 60)
        );

        await attendance.save();

        res.status(200).json({
            success: true,
            message: "Check-out successful!",
            attendance
        });

    } catch (error) {
        console.error("Check-out error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to check out."
        });
    }
};

const getAttendanceHistory = async (req, res) => {
    try {
        const employeeId = req.employee.id;

        // Find all attendance records for this employee
        const attendanceRecords = await Attendance.find({
            employee: employeeId
        }).sort({ date: -1 });

        res.status(200).json({
            success: true,
            count: attendanceRecords.length,
            attendance: attendanceRecords
        });

    } catch (error) {
        console.error("Attendance history error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to fetch attendance history."
        });
    }
};


module.exports = {
    checkIn,
    checkOut,
    getAttendanceHistory
};
