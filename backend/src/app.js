
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import { protect } from "./middleware/authMiddleware.js";
import customerRoutes from "./routes/customerRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import auditLogRoutes from "./routes/auditLogRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import csrfProtection from "./middleware/csrfMiddleware.js";
import followUpReminderRoutes from "./routes/followUpReminderRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import {
    notFound,
    errorHandler,
} from "./middleware/errorMiddleware.js";

// Create Express application
const app = express();
// Security middleware
app.use(helmet());

// Allow frontend to communicate with backend
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        credentials: true,
    })
);
// const allowedOrigins = [
//     process.env.FRONTEND_URL || "http://localhost:3000",
// ];

// app.use(
//     cors({
//         origin: (origin, callback) => {
//             // Allow requests without an Origin header
//             if (!origin || allowedOrigins.includes(origin)) {
//                 return callback(null, true);
//             }

//             return callback(new Error("Not allowed by CORS"));
//         },
//         credentials: true,
//         methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
//         allowedHeaders: [
//             "Content-Type",
//             "X-CSRF-Token",
//         ],
//     })
// );

// Parse incoming JSON requests
app.use(express.json());
app.use(cookieParser());
app.use(csrfProtection);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/customers", protect, customerRoutes);
app.use("/api/v1/users", protect, userRoutes);
app.use("/api/v1/audit-logs", protect, auditLogRoutes);
app.use("/api/v1/dashboard", protect, dashboardRoutes);
app.use("/api/v1/follow-up-reminders", followUpReminderRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// Test API route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Customer Management API is running!",
    });
});

app.get("/health", async (req, res) => {
    try {
        // Send a real ping command to MongoDB
        await mongoose.connection.db.admin().ping();

        res.status(200).json({
            success: true,
            server: "running",
            database: "connected",
            message: "Database connection is healthy!",
        });
    } catch (error) {
        console.error("Database health check failed:", error.message);

        res.status(503).json({
            success: false,
            server: "running",
            database: "unavailable",
            message: "Database health check failed.",
        });
    }
});

// Error handling MUST be last
app.use(notFound);
app.use(errorHandler);

export default app;
