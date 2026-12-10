
const adminOnly = (req, res, next) => {
    // Check whether the logged-in user is an admin
    if (req.employee && req.employee.role === "admin") {
        return next();
    }

    // Reject employees who are not admins
    return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges required."
    });
};

module.exports = adminOnly;
