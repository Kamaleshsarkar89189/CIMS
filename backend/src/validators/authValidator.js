
import { z } from "zod";

// LOGIN VALIDATION
export const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .email("Please enter a valid email address.")
            .max(254, "Email address is too long."),

        password: z
            .string()
            .min(1, "Password is required.")
            .max(128, "Password is too long."),
    }),

    params: z.object({}),
    query: z.object({}),
});


// VERIFY LOGIN OTP VALIDATION
export const verifyLoginOtpSchema = z.object({
    body: z.object({
        challengeId: z
            .string()
            .regex(
                /^[a-f0-9]{64}$/,
                "Invalid login challenge."
            ),

        otp: z
            .string()
            .regex(
                /^\d{6}$/,
                "OTP must contain exactly 6 digits."
            ),
    }),

    params: z.object({}),
    query: z.object({}),
});


// RESEND LOGIN OTP VALIDATION
export const resendLoginOtpSchema = z.object({
    body: z.object({
        challengeId: z
            .string()
            .regex(
                /^[a-f0-9]{64}$/,
                "Invalid login challenge."
            ),
    }),

    params: z.object({}),
    query: z.object({}),
});



// FORGOT PASSWORD VALIDATION
export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .email("Please enter a valid email address.")
            .max(254, "Email address is too long."),
    }),

    params: z.object({}),
    query: z.object({}),
});

// VERIFY PASSWORD RESET OTP VALIDATION
export const verifyPasswordResetOtpSchema = z.object({
    body: z.object({
        challengeId: z
            .string()
            .regex(
                /^[a-f0-9]{64}$/,
                "Invalid password reset challenge."
            ),

        otp: z
            .string()
            .regex(
                /^\d{6}$/,
                "OTP must contain exactly 6 digits."
            ),
    }),

    params: z.object({}),
    query: z.object({}),
});

// RESET PASSWORD VALIDATION
export const resetPasswordSchema = z.object({
    body: z.object({
        challengeId: z
            .string()
            .regex(
                /^[a-f0-9]{64}$/,
                "Invalid password reset challenge."
            ),

        newPassword: z
            .string()
            .min(8, "Password must contain at least 8 characters.")
            .max(128, "Password is too long."),
    }),

    params: z.object({}),
    query: z.object({}),
});

// RESEND PASSWORD RESET OTP VALIDATION
export const resendPasswordResetOtpSchema = z.object({
    body: z.object({
        challengeId: z
            .string()
            .regex(/^[a-f0-9]{64}$/i, "Invalid password-reset session."),
    }),
});