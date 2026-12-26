
import mongoose from "mongoose";

const followUpReminderSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: false,
            default: null,
            index: true,
        },
        customerName: {
            type: String,
            required: function () {
                return !this.customerId;
            },
            trim: true,
        },

        customerPhone: {
            type: String,
            required: function () {
                return !this.customerId;
            },
            trim: true,
        },

        reminderDate: {
            type: Date,
            required: true,
            index: true,
        },

        note: {
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
        },

        status: {
            type: String,
            enum: ["pending", "completed", "cancelled"],
            default: "pending",
            index: true,
        },

        notificationSent: {
            type: Boolean,
            default: false,
        },

        notificationSentAt: {
            type: Date,
            default: null,
        },
        notificationProcessingAt: {
            type: Date,
            default: null,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        completedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Efficiently find pending reminders that are due.
followUpReminderSchema.index({
    status: 1,
    notificationSent: 1,
    reminderDate: 1,
});

const FollowUpReminder = mongoose.model(
    "FollowUpReminder",
    followUpReminderSchema
);

export default FollowUpReminder;
