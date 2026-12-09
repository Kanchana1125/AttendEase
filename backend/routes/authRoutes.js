
const express = require("express");

const {
    registerEmployee,
    loginEmployee
} = require("../controllers/authController");

const router = express.Router();

// Employee registration
router.post("/register", registerEmployee);

// Employee login
router.post("/login", loginEmployee);

module.exports = router;
