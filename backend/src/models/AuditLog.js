
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        // User who performed the action
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Type of action performed
        action: {
            type: String,
            required: true,
            enum: [
                "CUSTOMER_CREATED",
                "CUSTOMER_UPDATED",
                "CUSTOMER_DELETED",
                "FOLLOW_UP_CREATED",
                "FOLLOW_UP_UPDATED",
                "FOLLOW_UP_COMPLETED",
                "FOLLOW_UP_CANCELLED",
                "USER_CREATED",
                "USER_UPDATED",
                "USER_DEACTIVATED",
                "USER_LOGIN",
                "USER_LOGOUT",
            ],
        },

        // Customer affected by the action (optional)
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            default: null,
        },

        // Short explanation of the activity
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: [300, "Description cannot exceed 300 characters"],
        },

        // Stores details about what changed
        changes: {
            type: mongoose.Schema.Types.Mixed,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for faster audit log searches
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ customer: 1, createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
