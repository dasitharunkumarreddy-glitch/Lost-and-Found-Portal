const crypto = require("crypto");
const generateToken = require("../utils/generateToken");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const createUser = async (req, res, role) => {
    try {
        const { name, email, password } = req.body || {};

        // Validate input
        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email address"
            });
        }

        // Validate password length
        if (
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters and at most 72 bytes"
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const registerUser = (req, res) => createUser(req, res, "student");

const registerStaffUser = async (req, res) => {
    const registrationCode = process.env.STAFF_REGISTRATION_CODE;

    if (!registrationCode) {
        return res.status(503).json({
            success: false,
            message: "Staff registration is not configured"
        });
    }

    const { invitationCode } = req.body || {};

    if (typeof invitationCode !== "string") {
        return res.status(401).json({
            success: false,
            message: "Invalid invitation code"
        });
    }

    const providedDigest = crypto.createHash("sha256").update(invitationCode, "utf8").digest();
    const configuredDigest = crypto.createHash("sha256").update(registrationCode, "utf8").digest();

    if (!crypto.timingSafeEqual(providedDigest, configuredDigest)) {
        return res.status(401).json({
            success: false,
            message: "Invalid invitation code"
        });
    }

    return createUser(req, res, "staff");
};

const loginUser = async (req, res) => {
    try {
        const { email, password, role = "student" } = req.body || {};

        // Validate input
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                success: false,
                message: "Invalid password length"
            });
        }

        // Find user by email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        // Check if user exists
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare entered password with hashed password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch || user.role !== role) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT token
        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getProfile = (req, res) => {
    return res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role
        }
    });
};


module.exports = {
    registerUser,
    registerStaffUser,
    loginUser,
    getProfile
};
