
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import redis from "../config/redis.js";
import {
    accessTokenCookieOptions,
    accessTokenCookieMaxAge,
} from "../utils/cookieOptions.js";

import { sendOtpEmail } from "../services/emailService.js";

import {
    createLoginChallenge,
    getLoginChallenge,
    deleteLoginChallenge,
} from "../services/loginChallengeService.js";

import {
    generateOtp,
    storeOtp,
    verifyOtp,
    startOtpCooldown,
} from "../services/otpService.js";

import {
    createPasswordResetChallenge,
    getPasswordResetChallenge,
    markPasswordResetChallengeVerified,
    isPasswordResetChallengeVerified,
    deletePasswordResetChallenge,
} from "../services/passwordResetChallengeService.js";


// LOGIN USER
// export const loginUser = async (req, res) => {
//     try {
//         const { email, password } = req.body;

//         // Check required fields
//         if (!email || !password) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Email and password are required.",
//             });
//         }

//         // Find user and explicitly include password
//         const user = await User.findOne({
//             email: email.trim().toLowerCase(),
//         }).select("+password");

//         // Check whether user exists
//         if (!user) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid email or password.",
//             });
//         }

//         // Check whether account is active
//         if (!user.isActive) {
//             return res.status(403).json({
//                 success: false,
//                 message: "Your account has been deactivated.",
//             });
//         }

//         // Compare submitted password with stored hash
//         const isPasswordCorrect = await bcrypt.compare(
//             password,
//             user.password
//         );

//         if (!isPasswordCorrect) {
//             return res.status(401).json({
//                 success: false,
//                 message: "Invalid email or password.",
//             });
//         }

//         // Generate JWT token
//         const token = jwt.sign(
//             {
//                 userId: user._id.toString(),
//             },
//             process.env.JWT_SECRET,
//             {
//                 expiresIn: "1h",
//             }
//         );

//         // Update last login time
//         user.lastLogin = new Date();
//         await user.save();

//         // Record successful login in AuditLog
//         try {
//             await AuditLog.create({
//                 user: user._id,
//                 action: "USER_LOGIN",
//                 description: `${user.role} ${user.name} logged in successfully.`,
//             });
//         } catch (auditError) {
//             console.error("Login audit logging failed:", auditError.message);
//         }

//         // Store JWT in HTTP-only cookie
//         res.cookie("accessToken", token, {
//             ...accessTokenCookieOptions,
//             maxAge: accessTokenCookieMaxAge,
//         });

//         // Send user information without password
//         res.status(200).json({
//             success: true,
//             message: "Login successful.",
//             data: {
//                 user: {
//                     id: user._id,
//                     name: user.name,
//                     email: user.email,
//                     role: user.role,
//                 },
//             },
//         });

//     } catch (error) {
//         console.error("Login error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Something went wrong during login.",
//         });
//     }
// };


export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user and explicitly include password
        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        // Check whether account is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated.",
            });
        }

        // Verify password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        // Generate login OTP
        const otp = generateOtp();

        // Create temporary login challenge
        const challengeId = await createLoginChallenge(user._id);

        try {
            // Store OTP against the challenge ID
            await storeOtp("login", challengeId, otp);

            // Send OTP to registered email
            await sendOtpEmail(user.email, otp, "login");

            // Start 60-second resend cooldown
            await startOtpCooldown("login", challengeId);

        } catch (emailError) {
            // Clean up temporary records if OTP delivery fails
            await deleteLoginChallenge(challengeId);

            throw emailError;
        }

        // Do not generate JWT or set authentication cookie yet
        return res.status(200).json({
            success: true,
            requiresOtp: true,
            message: "OTP sent to your registered email address.",
            data: {
                challengeId,
            },
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to initiate login verification.",
        });
    }
};


// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
    try {
        const email = req.body.email.trim().toLowerCase();

        // Find the account
        const user = await User.findOne({
            email,
            isActive: true,
        });

        // Create a challenge even if the account does not exist
        const challengeId = await createPasswordResetChallenge(
            user ? user._id : null
        );

        // Generate an OTP
        const otp = generateOtp();

        // Store OTP temporarily
        await storeOtp("password-reset", challengeId, otp);

        // Start resend cooldown
        await startOtpCooldown("password-reset", challengeId);

        // Send email only when an active account exists
        if (user) {
            try {
                await sendOtpEmail(
                    user.email,
                    otp,
                    "password-reset"
                );
            } catch (emailError) {
                await redis.del(
                    `cims:otp:password-reset:${challengeId}`,
                    `cims:otp:password-reset:${challengeId}:attempts`,
                    `cims:otp:cooldown:password-reset:${challengeId}`
                );

                await deletePasswordResetChallenge(challengeId);

                throw emailError;
            }
        }

        return res.status(200).json({
            success: true,
            message:
                "If an active account exists with this email, a password-reset OTP has been sent.",
            data: {
                challengeId,
            },
        });

    } catch (error) {
        console.error("Forgot password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to process your password-reset request.",
        });
    }
};

// RESEND PASSWORD RESET OTP
export const resendPasswordResetOtp = async (req, res) => {
    try {
        const { challengeId } = req.body;

        // Retrieve password-reset challenge
        const userId = await getPasswordResetChallenge(challengeId);

        if (!userId || userId === "not-found") {
            return res.status(400).json({
                success: false,
                message: "Password-reset session expired. Please try again.",
            });
        }

        // Check resend cooldown
        const cooldownStarted = await startOtpCooldown(
            "password-reset",
            challengeId
        );

        if (!cooldownStarted) {
            return res.status(429).json({
                success: false,
                message: "Please wait 60 seconds before requesting another OTP.",
            });
        }

        // Find active account
        const user = await User.findOne({
            _id: userId,
            isActive: true,
        });

        if (!user) {
            await deletePasswordResetChallenge(challengeId);

            return res.status(400).json({
                success: false,
                message: "Password-reset session is invalid.",
            });
        }

        // Generate new OTP
        const otp = generateOtp();

        // Replace previous OTP
        await storeOtp("password-reset", challengeId, otp);

        try {
            await sendOtpEmail(
                user.email,
                otp,
                "password-reset"
            );
        } catch (emailError) {
            await redis.del(
                `cims:otp:cooldown:password-reset:${challengeId}`
            );

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "A new password-reset OTP has been sent.",
        });

    } catch (error) {
        console.error(
            "Password reset OTP resend error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to resend password-reset OTP.",
        });
    }
};

// VERIFY PASSWORD RESET OTP
export const verifyPasswordResetOtp = async (req, res) => {
    try {
        const { challengeId, otp } = req.body;

        // Retrieve the password-reset challenge
        const userId = await getPasswordResetChallenge(challengeId);

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "Password-reset session expired. Please try again.",
            });
        }

        // Verify the submitted OTP
        const verification = await verifyOtp(
            "password-reset",
            challengeId,
            otp
        );

        if (!verification.success) {
            return res.status(400).json({
                success: false,
                message: verification.message,
            });
        }

        // Confirm that the account exists and is active
        const user =
            userId !== "not-found"
                ? await User.findOne({
                    _id: userId,
                    isActive: true,
                })
                : null;

        if (!user) {
            await deletePasswordResetChallenge(challengeId);

            return res.status(400).json({
                success: false,
                message: "Unable to verify password-reset request. Please try again.",
            });
        }

        // Mark the challenge as verified
        await markPasswordResetChallengeVerified(challengeId);

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully. You can now reset your password.",
            data: {
                challengeId,
            },
        });

    } catch (error) {
        console.error(
            "Password reset OTP verification error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Unable to verify password-reset OTP.",
        });
    }
};


// RESET PASSWORD
export const resetPassword = async (req, res) => {
    try {
        const { challengeId, newPassword } = req.body;

        // Check whether the challenge exists
        const userId = await getPasswordResetChallenge(challengeId);

        if (!userId || userId === "not-found") {
            return res.status(400).json({
                success: false,
                message: "Password-reset session expired. Please try again.",
            });
        }

        // Ensure OTP was successfully verified
        const isVerified =
            await isPasswordResetChallengeVerified(challengeId);

        if (!isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your OTP before resetting your password.",
            });
        }

        // Find the active user
        const user = await User.findOne({
            _id: userId,
            isActive: true,
        });

        if (!user) {
            await deletePasswordResetChallenge(challengeId);

            return res.status(400).json({
                success: false,
                message: "User account not found or inactive.",
            });
        }

        // Update password
        user.password = newPassword;

        // Invalidate all previously issued JWT sessions.
        user.tokenVersion += 1;
        
        // Mongoose pre-save middleware automatically hashes it
        await user.save();

        // Invalidate the password-reset challenge
        await deletePasswordResetChallenge(challengeId);

        // Record password reset in AuditLog
        try {
            await AuditLog.create({
                user: user._id,
                action: "PASSWORD_RESET",
                description: "User successfully reset their password.",
            });
        } catch (auditError) {
            console.error(
                "Password reset audit logging failed:",
                auditError.message
            );
        }

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password.",
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password.",
        });
    }
};

// VERIFY LOGIN OTP
export const verifyLoginOtp = async (req, res) => {
    try {
        const { challengeId, otp } = req.body;

        // Retrieve the temporary login challenge
        const userId = await getLoginChallenge(challengeId);

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "Login session expired. Please login again.",
            });
        }

        // Verify the submitted OTP
        const verification = await verifyOtp(
            "login",
            challengeId,
            otp
        );

        if (!verification.success) {
            return res.status(400).json({
                success: false,
                message: verification.message,
            });
        }

        // Retrieve the user
        const user = await User.findById(userId);

        if (!user || !user.isActive) {
            await deleteLoginChallenge(challengeId);

            return res.status(401).json({
                success: false,
                message: "User account not found or inactive.",
            });
        }

        // Delete the challenge after successful verification
        await deleteLoginChallenge(challengeId);

        // Generate JWT only after OTP verification
        // const token = jwt.sign(
        //     {
        //         userId: user._id.toString(),
        //     },
        //     process.env.JWT_SECRET,
        //     {
        //         expiresIn: "7d",
        //     }
        // );

        const token = jwt.sign(
            {
                userId: user._id,
                tokenVersion: user.tokenVersion,
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // Update last login time
        user.lastLogin = new Date();
        await user.save();

        // Record successful login in AuditLog
        try {
            await AuditLog.create({
                user: user._id,
                action: "USER_LOGIN",
                description: `${user.role} ${user.name} logged in successfully.`,
            });
        } catch (auditError) {
            console.error(
                "Login audit logging failed:",
                auditError.message
            );
        }

        // Set HTTP-only authentication cookie
        res.cookie("accessToken", token, {
            ...accessTokenCookieOptions,
            maxAge: accessTokenCookieMaxAge,
        });

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                },
            },
        });

    } catch (error) {
        console.error("Login OTP verification error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to verify login OTP.",
        });
    }
};


// RESEND LOGIN OTP
export const resendLoginOtp = async (req, res) => {
    try {
        const { challengeId } = req.body;

        // Check whether the login challenge still exists
        const userId = await getLoginChallenge(challengeId);

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "Login session expired. Please login again.",
            });
        }

        // Check resend cooldown
        const cooldownStarted = await startOtpCooldown(
            "login",
            challengeId
        );

        if (!cooldownStarted) {
            return res.status(429).json({
                success: false,
                message: "Please wait 60 seconds before requesting another OTP.",
            });
        }

        // Verify that the account is still active
        const user = await User.findById(userId);

        if (!user || !user.isActive) {
            await deleteLoginChallenge(challengeId);

            return res.status(401).json({
                success: false,
                message: "User account not found or inactive.",
            });
        }

        // Generate and store a new OTP
        const otp = generateOtp();

        await storeOtp("login", challengeId, otp);

        try {
            await sendOtpEmail(user.email, otp, "login");
        } catch (emailError) {
            // Remove cooldown if email delivery fails
            await redis.del(
                `cims:otp:cooldown:login:${challengeId}`
            );

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "A new OTP has been sent to your registered email.",
        });

    } catch (error) {
        console.error("Resend login OTP error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to resend login OTP.",
        });
    }
};


// LOGOUT USER
export const logoutUser = async (req, res) => {
    try {
        // Clear the authentication cookie
        res.clearCookie("accessToken", accessTokenCookieOptions);

        // Record logout in AuditLog
        try {
            await AuditLog.create({
                user: req.user.id,
                action: "USER_LOGOUT",
                description: "User logged out successfully.",
            });
        } catch (auditError) {
            console.error("Logout audit logging failed:", auditError.message);
        }

        res.status(200).json({
            success: true,
            message: "Logout successful.",
        });

    } catch (error) {
        console.error("Logout error:", error.message);

        res.status(500).json({
            success: false,
            message: "Something went wrong during logout.",
        });
    }
};


// GET CURRENT LOGGED-IN USER
export const getCurrentUser = async (req, res) => {
    try {
        // Get the authenticated user from the database
        const user = await User.findById(req.user.id);

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User account not found or inactive.",
            });
        }

        // Return safe user information
        res.status(200).json({
            success: true,
            message: "User information retrieved successfully.",
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    lastLogin: user.lastLogin,
                },
            },
        });

    } catch (error) {
        console.error("Get current user error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve user information.",
        });
    }
};