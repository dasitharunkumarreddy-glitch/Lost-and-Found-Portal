
const express = require("express");

const {
    registerUser,
    registerStaffUser,
    loginUser,
    getProfile
} = require("../controllers/authController");

const {
    protect
} = require("../middleware/authMiddleware");

const {
    authorize
} = require("../middleware/roleMiddleware");

const validate = require("../middleware/validateMiddleware");

const {
    registerValidator,
    loginValidator,
    staffRegisterValidator
} = require("../validators/authValidator");

const router = express.Router();

// Register
router.post(
    "/register",
    registerValidator,
    validate,
    registerUser
);

// Staff registration requires a backend-configured invitation code.
router.post(
    "/staff-register",
    staffRegisterValidator,
    validate,
    registerStaffUser
);

// Login
router.post(
    "/login",
    loginValidator,
    validate,
    loginUser
);

// Get logged-in user
router.get("/me", protect, getProfile);

// Staff access test
router.get(
    "/staff-check",
    protect,
    authorize("staff"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Staff access granted"
        });
    }
);

module.exports = router;
