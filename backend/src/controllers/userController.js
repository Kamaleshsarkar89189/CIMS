
import User from "../models/User.js";
import mongoose from "mongoose";
import AuditLog from "../models/AuditLog.js";

// CREATE STAFF ACCOUNT (ADMIN ONLY)
// export const createStaff = async (req, res) => {
//     try {
//         const { name, email, password } = req.body;

//         // Check required fields
//         if (!name || !email || !password) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Name, email and password are required.",
//             });
//         }

//         // Validate password length
//         if (password.length < 12) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Password must contain at least 12 characters.",
//             });
//         }

//         // Normalize email
//         const normalizedEmail = email.trim().toLowerCase();

//         // Check whether email already exists
//         const existingUser = await User.findOne({
//             email: normalizedEmail,
//         });

//         if (existingUser) {
//             return res.status(409).json({
//                 success: false,
//                 message: "An account with this email already exists.",
//             });
//         }

//         // Create Staff account
//         const staff = await User.create({
//             name,
//             email: normalizedEmail,
//             password,
//             role: "staff",
//             isActive: true,
//         });

//         // Record Staff creation in AuditLog
//         await AuditLog.create({
//             user: req.user.id,
//             action: "USER_CREATED",
//             description: `Created Staff account for ${staff.name}`,
//             changes: {
//                 role: "staff",
//                 email: staff.email,
//             },
//         });

//         // Return safe account information
//         res.status(201).json({
//             success: true,
//             message: "Staff account created successfully.",
//             data: {
//                 user: {
//                     id: staff._id,
//                     name: staff.name,
//                     email: staff.email,
//                     role: staff.role,
//                     isActive: staff.isActive,
//                 },
//             },
//         });

//     } catch (error) {
//         // Handle duplicate email index errors
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 success: false,
//                 message: "An account with this email already exists.",
//             });
//         }

//         console.error("Create staff error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to create Staff account.",
//         });
//     }
// };

export const createStaff = async (req, res) => {
    let session;

    try {
        const { name, email, password } = req.body;

        // Step 1: Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required.",
            });
        }

        // Step 2: Validate password length
        if (password.length < 12) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 12 characters.",
            });
        }

        // Step 3: Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Step 4: Start MongoDB session
        session = await mongoose.startSession();

        let staff;

        // Step 5: Execute Staff creation and audit logging together
        await session.withTransaction(async () => {
            // Check duplicate email inside the transaction
            const existingUser = await User.findOne({
                email: normalizedEmail,
            }).session(session);

            if (existingUser) {
                const error = new Error(
                    "An account with this email already exists."
                );
                error.statusCode = 409;
                throw error;
            }

            // Create Staff account
            const [createdStaff] = await User.create(
                [
                    {
                        name,
                        email: normalizedEmail,
                        password,
                        role: "staff",
                        isActive: true,
                    },
                ],
                { session }
            );

            staff = createdStaff;

            // Create audit log in the same transaction
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "USER_CREATED",
                        description: `Created Staff account for ${staff.name}`,
                        changes: {
                            role: "staff",
                            email: staff.email,
                        },
                    },
                ],
                { session }
            );
        });

        // Step 6: Return safe account information
        res.status(201).json({
            success: true,
            message: "Staff account created successfully.",
            data: {
                user: {
                    id: staff._id,
                    name: staff.name,
                    email: staff.email,
                    role: staff.role,
                    isActive: staff.isActive,
                },
            },
        });

    } catch (error) {
        // Handle duplicate email index errors
        if (error.code === 11000 || error.statusCode === 409) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists.",
            });
        }

        console.error("Create staff error:", error.message);

        const statusCode =
            error.name === "ValidationError" ? 400 : 500;

        res.status(statusCode).json({
            success: false,
            message:
                statusCode === 400
                    ? error.message
                    : "Unable to create Staff account.",
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// GET ALL STAFF ACCOUNTS (ADMIN ONLY)
export const getAllStaff = async (req, res) => {
    try {
        const staffMembers = await User.find({
            role: "staff",
        })
            .select("name email role isActive lastLogin createdAt")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Staff accounts retrieved successfully.",
            count: staffMembers.length,
            data: {
                staff: staffMembers,
            },
        });
    } catch (error) {
        console.error("Get all staff error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve Staff accounts.",
        });
    }
};

// UPDATE STAFF ACCOUNT (ADMIN ONLY)
// export const updateStaff = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { name, email } = req.body;

//         // Check whether at least one field is provided
//         if (name === undefined && email === undefined) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please provide a name or email to update.",
//             });
//         }

//         // Find the Staff account
//         const staff = await User.findOne({
//             _id: id,
//             role: "staff",
//         });

//         if (!staff) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Staff account not found.",
//             });
//         }

//         // Store previous values before updating
//         const previousData = {
//             name: staff.name,
//             email: staff.email,
//         };

//         // Update name if provided
//         if (name !== undefined) {
//             if (typeof name !== "string" || name.trim().length < 2) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Name must contain at least 2 characters.",
//                 });
//             }

//             staff.name = name.trim();
//         }

//         // Update email if provided
//         if (email !== undefined) {
//             if (typeof email !== "string" ||
//                 !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Please enter a valid email address.",
//                 });
//             }

//             staff.email = email.trim().toLowerCase();
//         }

//         await staff.save();

//         // Record Staff update in AuditLog
//         await AuditLog.create({
//             user: req.user.id,
//             action: "USER_UPDATED",
//             description: `Updated Staff account for ${staff.name}`,
//             changes: {
//                 before: previousData,
//                 after: {
//                     name: staff.name,
//                     email: staff.email,
//                 },
//             },
//         });

//         res.status(200).json({
//             success: true,
//             message: "Staff account updated successfully.",
//             data: {
//                 staff: {
//                     id: staff._id,
//                     name: staff.name,
//                     email: staff.email,
//                     role: staff.role,
//                     isActive: staff.isActive,
//                 },
//             },
//         });
//     } catch (error) {
//         if (error.code === 11000) {
//             return res.status(409).json({
//                 success: false,
//                 message: "This email address is already registered.",
//             });
//         }

//         console.error("Update staff error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to update Staff account.",
//         });
//     }
// };

export const updateStaff = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();

        let updatedStaff;

        await session.withTransaction(async () => {
            // Step 1: Find the Staff account
            const staff = await User.findOne({
                _id: req.params.id,
                role: "staff",
            }).session(session);

            if (!staff) {
                const error = new Error("Staff account not found.");
                error.statusCode = 404;
                throw error;
            }

            // Step 2: Capture previous values
            const previousValues = {
                name: staff.name,
                email: staff.email,
            };

            // Step 3: Apply permitted updates
            if (req.body.name !== undefined) {
                staff.name = req.body.name;
            }

            if (req.body.email !== undefined) {
                staff.email = req.body.email.trim().toLowerCase();
            }

            // Step 4: Save Staff account
            await staff.save({ session });

            updatedStaff = staff;

            // Step 5: Record updated values
            const newValues = {
                name: staff.name,
                email: staff.email,
            };

            // Step 6: Create audit log in the same transaction
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "USER_UPDATED",
                        description: `Updated Staff account for ${staff.name}`,
                        changes: {
                            before: previousValues,
                            after: newValues,
                        },
                    },
                ],
                { session }
            );
        });

        // Step 7: Return safe Staff information
        res.status(200).json({
            success: true,
            message: "Staff account updated successfully.",
            data: {
                user: {
                    id: updatedStaff._id,
                    name: updatedStaff.name,
                    email: updatedStaff.email,
                    role: updatedStaff.role,
                    isActive: updatedStaff.isActive,
                },
            },
        });

    } catch (error) {
        console.error("Update staff error:", error.message);

        const statusCode =
            error.statusCode ||
            (error.code === 11000 ? 409 :
                error.name === "ValidationError" ? 400 : 500);

        res.status(statusCode).json({
            success: false,
            message:
                statusCode >= 500
                    ? "Unable to update Staff account."
                    : error.code === 11000
                        ? "An account with this email already exists."
                        : error.message,
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// DEACTIVATE STAFF ACCOUNT (ADMIN ONLY)
// export const deactivateStaff = async (req, res) => {
//     try {
//         const { id } = req.params;

//         // Find the Staff account
//         const staff = await User.findOne({
//             _id: id,
//             role: "staff",
//         });

//         if (!staff) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Staff account not found.",
//             });
//         }

//         // Check whether the account is already inactive
//         if (!staff.isActive) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Staff account is already deactivated.",
//             });
//         }

//         // Deactivate the account
//         staff.isActive = false;

//         await staff.save();


//         // Record Staff deactivation in AuditLog
//         await AuditLog.create({
//             user: req.user.id,
//             action: "USER_DEACTIVATED",
//             description: `Deactivated Staff account for ${staff.name}`,
//             changes: {
//                 before: {
//                     isActive: true,
//                 },
//                 after: {
//                     isActive: false,
//                 },
//             },
//         });


//         res.status(200).json({
//             success: true,
//             message: "Staff account deactivated successfully.",
//             data: {
//                 staff: {
//                     id: staff._id,
//                     name: staff.name,
//                     email: staff.email,
//                     role: staff.role,
//                     isActive: staff.isActive,
//                 },
//             },
//         });
//     } catch (error) {
//         console.error("Deactivate staff error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to deactivate Staff account.",
//         });
//     }
// };

export const deactivateStaff = async (req, res) => {
    let session;

    try {
        session = await mongoose.startSession();

        let deactivatedStaff;

        await session.withTransaction(async () => {
            // Step 1: Find the Staff account
            const staff = await User.findOne({
                _id: req.params.id,
                role: "staff",
            }).session(session);

            if (!staff) {
                const error = new Error("Staff account not found.");
                error.statusCode = 404;
                throw error;
            }

            // Step 2: Check whether already deactivated
            if (!staff.isActive) {
                const error = new Error("Staff account is already deactivated.");
                error.statusCode = 400;
                throw error;
            }

            // Step 3: Capture previous status
            const previousStatus = staff.isActive;

            // Step 4: Deactivate Staff account
            staff.isActive = false;

            await staff.save({ session });

            deactivatedStaff = staff;

            // Step 5: Create audit log in the same transaction
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "USER_DEACTIVATED",
                        description: `Deactivated Staff account for ${staff.name}`,
                        changes: {
                            isActive: {
                                before: previousStatus,
                                after: staff.isActive,
                            },
                        },
                    },
                ],
                { session }
            );
        });

        // Step 6: Return success response
        res.status(200).json({
            success: true,
            message: "Staff account deactivated successfully.",
            data: {
                user: {
                    id: deactivatedStaff._id,
                    name: deactivatedStaff.name,
                    email: deactivatedStaff.email,
                    role: deactivatedStaff.role,
                    isActive: deactivatedStaff.isActive,
                },
            },
        });

    } catch (error) {
        console.error("Deactivate staff error:", error.message);

        const statusCode =
            error.statusCode ||
            (error.name === "ValidationError" ? 400 : 500);

        res.status(statusCode).json({
            success: false,
            message:
                statusCode >= 500
                    ? "Unable to deactivate Staff account."
                    : error.message,
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};
