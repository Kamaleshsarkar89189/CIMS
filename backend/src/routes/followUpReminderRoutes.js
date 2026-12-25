
import express from "express";

import {
    createFollowUpReminder,
    getAllFollowUpReminders,
    updateFollowUpReminder,
    completeFollowUpReminder,
    cancelFollowUpReminder,
    sendDueFollowUpReminders,
} from "../controllers/followUpReminderController.js";

import validate from "../middleware/validateMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";

import {
    createFollowUpReminderSchema,
    getFollowUpRemindersSchema,
    updateFollowUpReminderSchema,
    completeFollowUpReminderSchema,
    cancelFollowUpReminderSchema,
} from "../validators/followUpReminderValidator.js";

const router = express.Router();

// CRON JOB: PROCESS DUE FOLLOW-UP EMAILS
router.get("/send-notifications", async (req, res, next) => {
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

        return sendDueFollowUpReminders(req, res, next);
    } catch (error) {
        next(error);
    }
});

// Authentication required.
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

// CREATE FOLLOW-UP REMINDER
router.post(
    "/",
    validate(createFollowUpReminderSchema),
    createFollowUpReminder
);

// GET ALL FOLLOW-UP REMINDERS
router.get(
    "/",
    validate(getFollowUpRemindersSchema),
    getAllFollowUpReminders
);

// UPDATE FOLLOW-UP REMINDER
router.patch(
    "/:id",
    validate(updateFollowUpReminderSchema),
    updateFollowUpReminder
);

// COMPLETE FOLLOW-UP REMINDER
router.patch(
    "/:id/complete",
    validate(completeFollowUpReminderSchema),
    completeFollowUpReminder
);

// CANCEL FOLLOW-UP REMINDER
router.patch(
    "/:id/cancel",
    validate(cancelFollowUpReminderSchema),
    cancelFollowUpReminder
);


export default router;
