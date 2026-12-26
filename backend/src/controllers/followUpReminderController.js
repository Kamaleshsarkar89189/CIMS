
import mongoose from "mongoose";

import Customer from "../models/Customer.js";
import FollowUpReminder from "../models/FollowUpReminder.js";
import AuditLog from "../models/AuditLog.js";
import { sendFollowUpReminderEmail } from "../services/emailService.js";

// Convert YYYY-MM-DD into midnight Asia/Kolkata, stored as UTC.
const convertToKolkataDate = (dateString) => {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(
        Date.UTC(year, month - 1, day) - (5 * 60 + 30) * 60 * 1000
    );
};

// CREATE FOLLOW-UP REMINDER

export const createFollowUpReminder = async (req, res) => {
    let session;

    try {
        const {
            customerId,
            customerName,
            customerPhone,
            reminderDate,
            note,
        } = req.validated.body;

        let customer = null;
        let finalCustomerName = customerName;
        let finalCustomerPhone = customerPhone;
        let finalCustomerId = null;

        // Case 1: Existing customer selected.
        if (customerId) {
            customer = await Customer.findById(customerId);

            if (!customer) {
                return res.status(404).json({
                    success: false,
                    message: "Customer not found.",
                });
            }

            // Use actual database details.
            finalCustomerId = customer._id;
            finalCustomerName = customer.name;
            finalCustomerPhone = customer.phone;
        }

        // Case 2: New person manually entered.
        // No Customer document is created.

        // Convert selected date into Kolkata midnight.
        const scheduledDate = convertToKolkataDate(reminderDate);

        session = await mongoose.startSession();

        let reminder;

        await session.withTransaction(async () => {
            const [createdReminder] = await FollowUpReminder.create(
                [
                    {
                        customerId: finalCustomerId,
                        customerName: finalCustomerName,
                        customerPhone: finalCustomerPhone,
                        reminderDate: scheduledDate,
                        note: note || "",
                        createdBy: req.user.id,
                    },
                ],
                { session }
            );

            reminder = createdReminder;

            // Create audit log.
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "FOLLOW_UP_CREATED",
                        ...(finalCustomerId && { customer: finalCustomerId }),
                        description: `Follow-up reminder created for ${customer ? "customer" : "new person"} "${finalCustomerName}".`,
                        changes: {
                            customerName: finalCustomerName,
                            customerPhone: finalCustomerPhone,
                            reminderDate,
                            note: note || "",
                        },
                    },
                ],
                { session }
            );
        });

        return res.status(201).json({
            success: true,
            message: "Follow-up reminder created successfully.",
            data: reminder,
        });

    } catch (error) {
        console.error(
            "Create follow-up reminder error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to create follow-up reminder.",
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};



// GET ALL FOLLOW-UP REMINDERS

export const getAllFollowUpReminders = async (req, res) => {
    try {
        const {
            page,
            limit,
            status,
        } = req.validated.query;

        const skip = (page - 1) * limit;

        // Build filters.
        const filter = {};

        if (status) {
            filter.status = status;
        }

        // Retrieve reminders and total count.
        const [reminders, totalReminders] = await Promise.all([
            FollowUpReminder.find(filter)
                .populate("customerId", "name phone profileImage")
                .populate("createdBy", "name email")
                .sort({ reminderDate: 1, createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            FollowUpReminder.countDocuments(filter),
        ]);

        // Normalize customer information for both reminder types.
        const formattedReminders = reminders.map((reminder) => ({
            ...reminder,

            customerName:
                reminder.customerName ||
                reminder.customerId?.name ||
                "Unknown",

            customerPhone:
                reminder.customerPhone ||
                reminder.customerId?.phone ||
                "",

            customerProfileImage:
                reminder.customerId?.profileImage || null,
        }));

        return res.status(200).json({
            success: true,
            message: "Follow-up reminders retrieved successfully.",
            data: {
                reminders: formattedReminders,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalReminders / limit),
                    totalReminders,
                    limit,
                },
            },
        });

    } catch (error) {
        console.error(
            "Get follow-up reminders error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve follow-up reminders.",
        });
    }
};


// UPDATE FOLLOW-UP REMINDER
export const updateFollowUpReminder = async (req, res) => {
    let session;

    try {
        const { id } = req.validated.params;
        const { reminderDate, note } = req.validated.body;

        session = await mongoose.startSession();

        let updatedReminder;

        await session.withTransaction(async () => {
            const reminder = await FollowUpReminder.findById(id).session(session);

            if (!reminder) {
                throw new Error("REMINDER_NOT_FOUND");
            }

            if (reminder.status !== "pending") {
                throw new Error("REMINDER_NOT_PENDING");
            }

            const changes = {};

            if (reminderDate !== undefined) {
                reminder.reminderDate = convertToKolkataDate(reminderDate);

                // Allow a new notification after rescheduling.
                reminder.notificationSent = false;
                reminder.notificationSentAt = null;

                changes.reminderDate = reminderDate;
            }

            if (note !== undefined) {
                reminder.note = note;
                changes.note = note;
            }

            await reminder.save({ session });

            updatedReminder = reminder;

            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "FOLLOW_UP_UPDATED",
                        customer: reminder.customerId,
                        description: "Follow-up reminder updated.",
                        changes,
                    },
                ],
                { session }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Follow-up reminder updated successfully.",
            data: updatedReminder,
        });

    } catch (error) {
        if (error.message === "REMINDER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Follow-up reminder not found.",
            });
        }

        if (error.message === "REMINDER_NOT_PENDING") {
            return res.status(400).json({
                success: false,
                message: "Only pending reminders can be updated.",
            });
        }

        console.error("Update follow-up reminder error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update follow-up reminder.",
        });

    } finally {
        if (session) await session.endSession();
    }
};


// COMPLETE FOLLOW-UP REMINDER
export const completeFollowUpReminder = async (req, res) => {
    let session;

    try {
        const { id } = req.validated.params;

        session = await mongoose.startSession();

        let completedReminder;

        await session.withTransaction(async () => {
            const reminder = await FollowUpReminder.findById(id).session(session);

            if (!reminder) {
                throw new Error("REMINDER_NOT_FOUND");
            }

            if (reminder.status !== "pending") {
                throw new Error("REMINDER_NOT_PENDING");
            }

            reminder.status = "completed";
            reminder.completedAt = new Date();

            await reminder.save({ session });

            completedReminder = reminder;

            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "FOLLOW_UP_COMPLETED",
                        customer: reminder.customerId,
                        description: "Follow-up reminder marked as completed.",
                        changes: {
                            status: "completed",
                            completedAt: reminder.completedAt,
                        },
                    },
                ],
                { session }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Follow-up reminder completed successfully.",
            data: completedReminder,
        });

    } catch (error) {
        if (error.message === "REMINDER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Follow-up reminder not found.",
            });
        }

        if (error.message === "REMINDER_NOT_PENDING") {
            return res.status(400).json({
                success: false,
                message: "Only pending reminders can be completed.",
            });
        }

        console.error("Complete follow-up reminder error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to complete follow-up reminder.",
        });

    } finally {
        if (session) await session.endSession();
    }
};


// CANCEL FOLLOW-UP REMINDER
export const cancelFollowUpReminder = async (req, res) => {
    let session;

    try {
        const { id } = req.validated.params;

        session = await mongoose.startSession();

        let cancelledReminder;

        await session.withTransaction(async () => {
            const reminder = await FollowUpReminder.findById(id).session(session);

            if (!reminder) {
                throw new Error("REMINDER_NOT_FOUND");
            }

            if (reminder.status !== "pending") {
                throw new Error("REMINDER_NOT_PENDING");
            }

            reminder.status = "cancelled";

            await reminder.save({ session });

            cancelledReminder = reminder;

            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "FOLLOW_UP_CANCELLED",
                        customer: reminder.customerId,
                        description: "Follow-up reminder cancelled.",
                        changes: {
                            status: "cancelled",
                        },
                    },
                ],
                { session }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Follow-up reminder cancelled successfully.",
            data: cancelledReminder,
        });

    } catch (error) {
        if (error.message === "REMINDER_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Follow-up reminder not found.",
            });
        }

        if (error.message === "REMINDER_NOT_PENDING") {
            return res.status(400).json({
                success: false,
                message: "Only pending reminders can be cancelled.",
            });
        }

        console.error("Cancel follow-up reminder error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel follow-up reminder.",
        });

    } finally {
        if (session) await session.endSession();
    }
};

// SEND DUE FOLLOW-UP REMINDER EMAILS

export const sendDueFollowUpReminders = async (req, res) => {
    const LOCK_TIMEOUT = 10 * 60 * 1000;
    const now = new Date();

    try {
        // Only send reminders from 9:00 AM IST onwards.
        const kolkataTime = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: "Asia/Kolkata",
        }).format(now);

        const [hour] = kolkataTime.split(":").map(Number);

        if (hour < 9) {
            return res.status(200).json({
                success: true,
                message: "Reminder notifications are not due yet.",
            });
        }

        const results = {
            sent: 0,
            failed: 0,
        };

        while (true) {
            const reminder = await FollowUpReminder.findOneAndUpdate(
                {
                    status: "pending",
                    notificationSent: false,
                    reminderDate: { $lte: now },
                    $or: [
                        { notificationProcessingAt: null },
                        {
                            notificationProcessingAt: {
                                $lte: new Date(Date.now() - LOCK_TIMEOUT),
                            },
                        },
                    ],
                },
                {
                    $set: {
                        notificationProcessingAt: new Date(),
                    },
                },
                {
                    new: true,
                    sort: { reminderDate: 1 },
                }
            ).populate("customerId", "name phone");

            if (!reminder) break;

            try {
                await sendFollowUpReminderEmail(reminder);

                await FollowUpReminder.updateOne(
                    {
                        _id: reminder._id,
                        notificationProcessingAt: {
                            $ne: null,
                        },
                    },
                    {
                        $set: {
                            notificationSent: true,
                            notificationSentAt: new Date(),
                            notificationProcessingAt: null,
                        },
                    }
                );

                results.sent++;
            } catch (emailError) {
                console.error(
                    `Reminder email failed (${reminder._id}):`,
                    emailError
                );

                await FollowUpReminder.updateOne(
                    { _id: reminder._id },
                    {
                        $set: {
                            notificationProcessingAt: null,
                        },
                    }
                );

                results.failed++;
            }
        }

        return res.status(200).json({
            success: true,
            message: "Follow-up reminder notification processing completed.",
            results,
        });
    } catch (error) {
        console.error("Follow-up notification controller error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process follow-up notifications.",
        });
    }
};
