
// HANDLE UNKNOWN API ROUTES
export const notFound = (req, res, next) => {
    const error = new Error(
        `Route not found: ${req.method} ${req.originalUrl}`
    );

    error.statusCode = 404;

    next(error);
};

// CENTRALIZED ERROR HANDLER
export const errorHandler = (error, req, res, next) => {
    console.error("API Error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    const statusCode = error.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message:
            statusCode >= 500
                ? "Internal server error."
                : error.message,
    });
};
