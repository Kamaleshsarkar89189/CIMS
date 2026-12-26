
import express from "express";
import validate from "../middleware/validateMiddleware.js";
import {
    loginSchema,
    verifyLoginOtpSchema,
    resendLoginOtpSchema,
    forgotPasswordSchema,
    verifyPasswordResetOtpSchema,
    resetPasswordSchema,
    resendPasswordResetOtpSchema
} from "../validators/authValidator.js";

import {
    loginRateLimiter,
    loginOtpRateLimiter,
    resendLoginOtpRateLimiter,
    forgotPasswordRateLimiter,
    passwordResetOtpRateLimiter,
    resetPasswordRateLimiter,
} from "../middleware/rateLimitMiddleware.js";

import { issueCsrfToken } from "../middleware/csrfMiddleware.js";

import {
    loginUser,
    verifyLoginOtp,
    resendLoginOtp,
    forgotPassword,
    verifyPasswordResetOtp,
    resetPassword,
    resendPasswordResetOtp,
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

// VERIFY LOGIN OTP
router.post(
    "/verify-login-otp",
    loginOtpRateLimiter,
    validate(verifyLoginOtpSchema),
    verifyLoginOtp
);

// RESEND LOGIN OTP
router.post(
    "/resend-login-otp",
    resendLoginOtpRateLimiter,
    validate(resendLoginOtpSchema),
    resendLoginOtp
);

// FORGOT PASSWORD
router.post(
    "/forgot-password",
    forgotPasswordRateLimiter,
    validate(forgotPasswordSchema),
    forgotPassword
);

// VERIFY PASSWORD RESET OTP
router.post(
    "/verify-password-reset-otp",
    passwordResetOtpRateLimiter,
    validate(verifyPasswordResetOtpSchema),
    verifyPasswordResetOtp
);

// RESET PASSWORD
router.post(
    "/reset-password",
    resetPasswordRateLimiter,
    validate(resetPasswordSchema),
    resetPassword
);
router.post(
    "/resend-password-reset-otp",
    passwordResetOtpRateLimiter,
    validate(resendPasswordResetOtpSchema),
    resendPasswordResetOtp
);

// Protected logout
router.post("/logout", protect, logoutUser);

// Get current logged-in user
router.get("/me", protect, getCurrentUser);

// GENERATE CSRF TOKEN
router.get("/csrf-token", issueCsrfToken);

export default router;
