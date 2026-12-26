
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            enum: ["FOLLOW_UP_REMINDER"],
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        message: {
            type: String,
            required: true,
            trim: true,
        },

        reminderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FollowUpReminder",
            required: true,
        },

        read: {
            type: Boolean,
            default: false,
            index: true,
        },

        readAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate notifications for the same reminder.
notificationSchema.index(
    { reminderId: 1, type: 1 },
    { unique: true }
);

// Efficient notification listing.
notificationSchema.index({
    read: 1,
    createdAt: -1,
});

const Notification = mongoose.model(
    "Notification",
    notificationSchema
);

export default Notification;
