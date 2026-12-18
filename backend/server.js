
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");

dotenv.config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const itemRoutes = require("./routes/itemRoutes");
const claimRoutes = require("./routes/claimRoutes");

const Claim = require("./models/Claim");
const User = require("./models/User");

const {
    archiveExpiredItems,
    startArchiveJob
} = require("./jobs/archiveItems");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const {
    apiLimiter,
    authLimiter
} = require("./middleware/securityMiddleware");

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
app.use("/api", apiLimiter);
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/staff-register", authLimiter);

// JSON request size limit
app.use(express.json({ limit: "100kb" }));

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Lost and Found API is running"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/claims", claimRoutes);

// Global error handling
app.use(notFound);
app.use(errorHandler);

// Server port
const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
    try {
        await connectDB();

        // Ensure database indexes are ready
        await User.init();
        await Claim.init();
        await Claim.createIndexes();

        // Archive expired items
        await archiveExpiredItems();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);

            startArchiveJob();
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
