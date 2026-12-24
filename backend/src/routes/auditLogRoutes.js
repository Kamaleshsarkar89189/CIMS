
import express from "express";
import validate from "../middleware/validateMiddleware.js";
import { getAllAuditLogsSchema } from "../validators/auditLogValidator.js";

import {
    getAllAuditLogs,
} from "../controllers/auditLogController.js";

import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Get all audit logs (Admin only)
router.get(
    "/",
    authorizeRoles("admin"),
    validate(getAllAuditLogsSchema),
    getAllAuditLogs
);

export default router;
