
import express from "express";

import {
    getAllNotifications,
    getUnreadNotificationCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    generateUpcomingFollowUpNotifications,
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";
import validate from "../middleware/validateMiddleware.js";

import {
    getNotificationsSchema,
    notificationIdSchema,
} from "../validators/notificationValidator.js";

const router = express.Router();

// CRON JOB: GENERATE UPCOMING FOLLOW-UP NOTIFICATIONS
router.get("/generate-upcoming", async (req, res, next) => {
    try {
        const cronSecret = process.env.CRON_SECRET;
        const authorization = req.headers.authorization;

        if (!cronSecret) {
            return res.status(500).json({
                success: false,
                message: "Cron secret is not configured.",
            });
        }

        if (authorization !== `Bearer ${cronSecret}`) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized cron request.",
            });
        }

        return generateUpcomingFollowUpNotifications(req, res, next);
    } catch (error) {
        next(error);
    }
});

// Authentication required for all remaining routes.
router.use(protect);

// Admin-only access.
router.use((req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin privileges required.",
        });
    }

    next();
});

// GET ALL NOTIFICATIONS
router.get(
    "/",
    validate(getNotificationsSchema),
    getAllNotifications
);

// GET UNREAD NOTIFICATION COUNT
router.get("/unread-count", getUnreadNotificationCount);

// MARK ALL NOTIFICATIONS AS READ
router.patch("/read-all", markAllNotificationsAsRead);

// MARK ONE NOTIFICATION AS READ
router.patch(
    "/:id/read",
    validate(notificationIdSchema),
    markNotificationAsRead
);

export default router;
