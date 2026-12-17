
const notFound = (req, res, next) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
};

const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    console.error(err.message);

    // Invalid JSON
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON format"
        });
    }

    // Invalid MongoDB ID
    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid resource ID"
        });
    }

    // MongoDB validation error
    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(err.errors).map(
                error => error.message
            )
        });
    }

    // Duplicate database record
    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate record already exists"
        });
    }

    // Unexpected error
    const statusCode = err.statusCode || err.status || 500;

    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Internal server error"
            : "Request could not be processed"
    });
};

module.exports = {
    notFound,
    errorHandler
};
