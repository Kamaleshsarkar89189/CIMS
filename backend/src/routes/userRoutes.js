
import express from "express";

import {
    createStaff,
    getAllStaff,
    updateStaff,
    deactivateStaff,
} from "../controllers/userController.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import validate from "../middleware/validateMiddleware.js";
import {
    createStaffSchema,
    updateStaffSchema,
    deactivateStaffSchema,
} from "../validators/userValidator.js";
const router = express.Router();

// Only Admin can create Staff accounts
router.post(
    "/staff",
    authorizeRoles("admin"),
    validate(createStaffSchema),
    createStaff
);

// Get all Staff accounts (Admin only)
router.get("/staff", authorizeRoles("admin"), getAllStaff);

// Update Staff account (Admin only)
router.patch(
    "/staff/:id",
    authorizeRoles("admin"),
    validate(updateStaffSchema),
    updateStaff
);

// Deactivate Staff account (Admin only)
router.delete(
    "/staff/:id",
    authorizeRoles("admin"),
    validate(deactivateStaffSchema),
    deactivateStaff
);

export default router;
