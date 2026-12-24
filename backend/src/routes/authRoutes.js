
import express from "express";
import validate from "../middleware/validateMiddleware.js";
import { loginSchema } from "../validators/authValidator.js";
import { loginRateLimiter } from "../middleware/rateLimitMiddleware.js";
import { issueCsrfToken } from "../middleware/csrfMiddleware.js";

import {
    loginUser,
    logoutUser,
    getCurrentUser,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Login user
router.post(
    "/login",
    loginRateLimiter,
    validate(loginSchema),
    loginUser
);

// Protected logout
router.post("/logout", protect, logoutUser);

// Get current logged-in user
router.get("/me", protect, getCurrentUser);

// GENERATE CSRF TOKEN
router.get("/csrf-token", issueCsrfToken);

export default router;
