
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import {
    accessTokenCookieOptions,
    accessTokenCookieMaxAge,
} from "../utils/cookieOptions.js";

// LOGIN USER
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required.",
            });
        }

        // Find user and explicitly include password
        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        }).select("+password");

        // Check whether user exists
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

        // Compare submitted password with stored hash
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

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id.toString(),
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1h",
            }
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
            console.error("Login audit logging failed:", auditError.message);
        }

        // Store JWT in HTTP-only cookie
        res.cookie("accessToken", token, {
            ...accessTokenCookieOptions,
            maxAge: accessTokenCookieMaxAge,
        });

        // Send user information without password
        res.status(200).json({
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
        console.error("Login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Something went wrong during login.",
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