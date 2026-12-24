
import AuditLog from "../models/AuditLog.js";

// GET ALL AUDIT LOGS (ADMIN ONLY)
export const getAllAuditLogs = async (req, res) => {
    try {
        const page = req.validated.query.page;
        const limit = req.validated.query.limit;

        const skip = (page - 1) * limit;

        const [logs, totalLogs] = await Promise.all([
            AuditLog.find()
                .populate("user", "name email role")
                .populate("customer", "name phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),

            AuditLog.countDocuments(),
        ]);

        res.status(200).json({
            success: true,
            message: "Audit logs retrieved successfully.",
            data: {
                logs,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalLogs / limit),
                    totalLogs,
                    limit,
                },
            },
        });
    } catch (error) {
        console.error("Get audit logs error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve audit logs.",
        });
    }
};
