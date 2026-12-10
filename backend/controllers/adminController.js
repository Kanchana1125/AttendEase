
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");

const REQUIRED_DAILY_MINUTES = 8 * 60;

// Get all registered employees
const getAllEmployees = async (req, res) => {
    try {
        const employees = await Employee.find({
            role: "employee"
        })
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch employees.",
            error: error.message
        });
    }
};

// Get today's attendance for all employees
const getTodayAttendance = async (req, res) => {
    try {
        const today = new Date();

        const dateString = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(today);

        const startOfDay = new Date(`${dateString}T00:00:00+05:30`);
        const endOfDay = new Date(`${dateString}T23:59:59.999+05:30`);

        // Fetch all employees
        const employees = await Employee.find({
            role: "employee"
        }).select("-password");

        // Fetch today's attendance records
        const attendance = await Attendance.find({
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        // Match attendance records with employees
        const attendanceMap = new Map(
            attendance.map(record => [
                record.employee.toString(),
                record
            ])
        );

        const currentTime = new Date();

        const records = employees.map(employee => {
            const record = attendanceMap.get(employee._id.toString());

            // Employee has not checked in
            if (!record) {
                return {
                    employee: {
                        id: employee._id,
                        name: employee.name,
                        email: employee.email
                    },
                    checkIn: null,
                    checkOut: null,
                    workingMinutes: 0,
                    workingHours: "0h 0m",
                    remainingMinutes: REQUIRED_DAILY_MINUTES,
                    status: "Not Checked In"
                };
            }

            // Calculate working duration
            const endTime = record.checkOut || currentTime;

            const workingMinutes = Math.max(
                0,
                Math.floor((endTime - record.checkIn) / 60000)
            );

            const remainingMinutes = Math.max(
                0,
                REQUIRED_DAILY_MINUTES - workingMinutes
            );

            let status;

            if (!record.checkOut) {
                status = "In Progress";
            } else if (workingMinutes < REQUIRED_DAILY_MINUTES) {
                status = "Below Required Hours";
            } else {
                status = "Completed";
            }

            return {
                employee: {
                    id: employee._id,
                    name: employee.name,
                    email: employee.email
                },
                checkIn: record.checkIn,
                checkOut: record.checkOut,
                workingMinutes,
                workingHours: `${Math.floor(workingMinutes / 60)}h ${workingMinutes % 60}m`,
                remainingMinutes,
                status
            };
        });

        // Calculate attendance summary
        const summary = {
            totalEmployees: employees.length,

            checkedIn: records.filter(
                record => record.status !== "Not Checked In"
            ).length,

            notCheckedIn: records.filter(
                record => record.status === "Not Checked In"
            ).length,

            completed: records.filter(
                record => record.status === "Completed"
            ).length,

            belowRequiredHours: records.filter(
                record => record.status === "Below Required Hours"
            ).length,

            inProgress: records.filter(
                record => record.status === "In Progress"
            ).length
        };

        return res.status(200).json({
            success: true,
            requiredDailyHours: 8,
            summary,
            count: records.length,
            attendance: records
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch today's attendance.",
            error: error.message
        });
    }
};

module.exports = {
    getAllEmployees,
    getTodayAttendance
};
