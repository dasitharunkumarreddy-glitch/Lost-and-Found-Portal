
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const protect = async (req, res, next) => {
    const authorization = req.headers.authorization;

    // Check if token is provided
    if (!authorization) {
        return res.status(401).json({
            success: false,
            message: "Authentication token required"
        });
    }

    const parts = authorization.trim().split(/\s+/);

    if (
        parts.length !== 2 ||
        parts[0].toLowerCase() !== "bearer"
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid authorization format"
        });
    }

    const token = parts[1];
    let decoded;

    // Verify JWT token
    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.name === "TokenExpiredError"
                ? "Token expired"
                : "Invalid token"
        });
    }

    // Validate user ID
    if (
        typeof decoded.id !== "string" ||
        !mongoose.isValidObjectId(decoded.id)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid token"
        });
    }

    try {
        // Retrieve current user from database
        const user = await User.findById(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists"
            });
        }

        // Attach authenticated user to request
        req.user = user;

        next();

    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { protect };
