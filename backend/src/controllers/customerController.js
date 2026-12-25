
import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import AuditLog from "../models/AuditLog.js";
import {
    uploadImage,
    deleteImage,
} from "../services/cloudinaryService.js";


const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// CREATE CUSTOMER
// export const createCustomer = async (req, res) => {
//     try {
//         const {
//             name,
//             phone,
//             age,
//             gender,
//             place,
//             wardNumber,
//             address,
//             notes,
//         } = req.body;

//         const customer = await Customer.create({
//             name,
//             phone,
//             age,
//             gender,
//             place,
//             wardNumber,
//             address,
//             notes,
//             createdBy: req.user.id,
//         });

//         await AuditLog.create({
//             user: req.user.id,
//             action: "CUSTOMER_CREATED",
//             customer: customer._id,
//             description: `Customer "${customer.name}" was created.`,
//             changes: {
//                 name: customer.name,
//                 phone: customer.phone,
//             },
//         });

//         res.status(201).json({
//             success: true,
//             message: "Customer created successfully",
//             data: customer,
//         });
//     } catch (error) {
//         res.status(400).json({
//             success: false,
//             message: error.message,
//         });
//     }
// };

// export const createCustomer = async (req, res) => {
//     let session;

//     try {
//         session = await mongoose.startSession();

//         let customer;

//         await session.withTransaction(async () => {
//             // Step 1: Create customer inside the transaction
//             const [createdCustomer] = await Customer.create(
//                 [
//                     {
//                         name: req.body.name,
//                         phone: req.body.phone,
//                         age: req.body.age,
//                         gender: req.body.gender,
//                         place: req.body.place,
//                         wardNumber: req.body.wardNumber,
//                         address: req.body.address,
//                         notes: req.body.notes,
//                         createdBy: req.user.id,
//                     },
//                 ],
//                 { session }
//             );

//             customer = createdCustomer;

//             // Step 2: Create audit log inside the same transaction
//             await AuditLog.create(
//                 [
//                     {
//                         user: req.user.id,
//                         action: "CUSTOMER_CREATED",
//                         customer: customer._id,
//                         description: `Customer "${customer.name}" was created.`,
//                         changes: {
//                             name: customer.name,
//                             phone: customer.phone,
//                         },
//                     },
//                 ],
//                 { session }
//             );
//         });

//         // Respond only after the transaction commits
//         res.status(201).json({
//             success: true,
//             message: "Customer created successfully.",
//             data: customer,
//         });
//     } catch (error) {
//         console.error("Create customer error:", error.message);

//         res.status(error.name === "ValidationError" ? 400 : 500).json({
//             success: false,
//             message:
//                 error.name === "ValidationError"
//                     ? error.message
//                     : "Unable to create customer.",
//         });
//     } finally {
//         if (session) {
//             await session.endSession();
//         }
//     }
// };


export const createCustomer = async (req, res) => {
    let session;

    const uploadedImages = [];

    try {
        // Step 1: Upload customer profile picture
        let profileImage;

        if (req.files?.profileImage?.[0]) {
            const result = await uploadImage(
                req.files.profileImage[0].buffer,
                "customer-profiles"
            );

            profileImage = result;
            uploadedImages.push(result.publicId);
        }

        // Step 2: Upload RC document image
        let rcImage;

        if (req.files?.rcImage?.[0]) {
            const result = await uploadImage(
                req.files.rcImage[0].buffer,
                "customer-rc"
            );

            rcImage = result;
            uploadedImages.push(result.publicId);
        }

        // Step 3: Remove image metadata supplied directly by client
        const {
            profileImage: ignoredProfileImage,
            rcImage: ignoredRcImage,
            ...customerData
        } = req.body;

        // Step 4: Start MongoDB transaction
        session = await mongoose.startSession();

        let customer;

        await session.withTransaction(async () => {
            const [createdCustomer] = await Customer.create(
                [
                    {
                        ...customerData,

                        ...(profileImage && { profileImage }),
                        ...(rcImage && { rcImage }),

                        createdBy: req.user.id,
                    },
                ],
                { session }
            );

            customer = createdCustomer;

            // Step 5: Preserve existing audit log
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "CUSTOMER_CREATED",
                        customer: customer._id,
                        description: `Customer "${customer.name}" was created.`,
                        changes: {
                            name: customer.name,
                            phone: customer.phone,
                        },
                    },
                ],
                { session }
            );
        });

        // Step 6: Respond after successful transaction
        res.status(201).json({
            success: true,
            message: "Customer created successfully.",
            data: customer,
        });

    } catch (error) {
        console.error("Create customer error:", error.message);

        // Step 7: Remove uploaded images if customer creation fails
        await Promise.allSettled(
            uploadedImages.map((publicId) => deleteImage(publicId))
        );

        res.status(error.name === "ValidationError" ? 400 : 500).json({
            success: false,
            message:
                error.name === "ValidationError"
                    ? error.message
                    : "Unable to create customer.",
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// GET ALL CUSTOMER
// export const getAllCustomers = async (req, res) => {
//     try {
//         // Get validated query parameters
//         const {
//             page,
//             limit,
//             search,
//             gender,
//             place,
//             wardNumber,
//             sort,
//         } = req.validated.query;

//         // Calculate pagination
//         const skip = (page - 1) * limit;

//         // Build customer filters
//         const filter = {};

//         // Search by customer name or phone

//         if (search) {
//             const safeSearch = escapeRegex(search);

//             // Extract digits from the search input
//             const phoneDigits = search.replace(/\D/g, "");

//             // Allow spaces and hyphens between phone digits
//             let phonePattern = null;

//             if (phoneDigits.length > 0) {
//                 const digitPattern = phoneDigits
//                     .split("")
//                     .join("[\\s-]*");

//                 // Support optional +91 prefix when searching with 10 digits
//                 phonePattern =
//                     phoneDigits.length === 10
//                         ? `(?:\\+91[\\s-]*)?${digitPattern}`
//                         : digitPattern;
//             }

//             filter.$or = [
//                 {
//                     name: {
//                         $regex: safeSearch,
//                         $options: "i",
//                     },
//                 },
//                 ...(phonePattern
//                     ? [
//                         {
//                             phone: {
//                                 $regex: phonePattern,
//                             },
//                         },
//                     ]
//                     : []),
//             ];
//         }

//         // Filter by gender
//         if (gender) {
//             filter.gender = gender;
//         }

//         // Filter by place
//         if (place) {
//             filter.place = {
//                 $regex: `^${escapeRegex(place)}$`,
//                 $options: "i",
//             };
//         }

//         // Filter by ward number
//         if (wardNumber) {
//             filter.wardNumber = wardNumber;
//         }

//         // Fetch customers and total count
//         // const [customers, totalCustomers] = await Promise.all([
//         //     Customer.find(filter)
//         //         .sort({ createdAt: -1 })
//         //         .skip(skip)
//         //         .limit(limit)
//         //         .lean(),

//         //     Customer.countDocuments(filter),
//         // ]);

//         const sortOptions = {
//             name_asc: { name: 1 },
//             name_desc: { name: -1 },
//             age_asc: { age: 1, createdAt: -1 },
//             age_desc: { age: -1, createdAt: -1 },
//             newest: { createdAt: -1 },
//             oldest: { createdAt: 1 },
//             updated: { updatedAt: -1 },
//         };

//         const [customers, totalCustomers] = await Promise.all([
//             Customer.find(filter)
//                 .sort(sortOptions[sort] || sortOptions.newest)
//                 .skip(skip)
//                 .limit(limit)
//                 .lean(),

//             Customer.countDocuments(filter),
//         ]);

//         // Send response
//         res.status(200).json({
//             success: true,
//             message: "Customers retrieved successfully.",
//             data: {
//                 customers,
//                 pagination: {
//                     currentPage: page,
//                     totalPages: Math.ceil(totalCustomers / limit),
//                     totalCustomers,
//                     limit,
//                 },
//             },
//         });
//     } catch (error) {
//         console.error("Get customers error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to retrieve customers.",
//         });
//     }
// };

export const getAllCustomers = async (req, res) => {
    try {
        // Get validated query parameters
        const {
            page,
            limit,
            search,
            gender,
            place,
            sort,
        } = req.validated.query;

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Build customer filters
        const filter = {};

        // Search by customer name or phone
        if (search) {
            const safeSearch = escapeRegex(search);

            const phoneDigits = search.replace(/\D/g, "");

            let phonePattern = null;

            if (phoneDigits.length > 0) {
                const digitPattern = phoneDigits
                    .split("")
                    .join("[\\s-]*");

                phonePattern =
                    phoneDigits.length === 10
                        ? `(?:\\+91[\\s-]*)?${digitPattern}`
                        : digitPattern;
            }

            filter.$or = [
                {
                    name: {
                        $regex: safeSearch,
                        $options: "i",
                    },
                },
                ...(phonePattern
                    ? [
                        {
                            phone: {
                                $regex: phonePattern,
                            },
                        },
                    ]
                    : []),
            ];
        }

        // Filter by gender
        if (gender) {
            filter.gender = gender;
        }

        // Filter by place
        if (place) {
            filter.place = {
                $regex: `^${escapeRegex(place)}$`,
                $options: "i",
            };
        }

        // Sorting options
        const sortOptions = {
            name_asc: { name: 1 },
            name_desc: { name: -1 },
            age_asc: { age: 1, createdAt: -1 },
            age_desc: { age: -1, createdAt: -1 },
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            updated: { updatedAt: -1 },
        };

        // Fetch customers and total count
        const [customers, totalCustomers] = await Promise.all([
            Customer.find(filter)
                .sort(sortOptions[sort] || sortOptions.newest)
                .skip(skip)
                .limit(limit)
                .lean(),

            Customer.countDocuments(filter),
        ]);

        // Send response
        res.status(200).json({
            success: true,
            message: "Customers retrieved successfully.",
            data: {
                customers,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalCustomers / limit),
                    totalCustomers,
                    limit,
                },
            },
        });
    } catch (error) {
        console.error("Get customers error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve customers.",
        });
    }
};

// GET SINGLE CUSTOMER
export const getCustomerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid customer ID",
            });
        }

        const customer = await Customer.findById(id);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        res.status(200).json({
            success: true,
            data: customer,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// UPDATE CUSTOMER
// export const updateCustomer = async (req, res) => {
//     try {
//         const { id } = req.params;

//         // Find the customer
//         const customer = await Customer.findById(id);

//         if (!customer) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Customer not found.",
//             });
//         }

//         // Only allow these fields to be updated
//         const allowedFields = [
//             "name",
//             "phone",
//             "age",
//             "gender",
//             "place",
//             "wardNumber",
//             "address",
//             "notes",
//         ];

//         const updates = {};

//         for (const field of allowedFields) {
//             if (req.body[field] !== undefined) {
//                 updates[field] = req.body[field];
//             }
//         }

//         // Reject empty updates
//         if (Object.keys(updates).length === 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please provide at least one field to update.",
//             });
//         }


//         // Capture previous values before updating
//         const previousValues = {};

//         for (const field of Object.keys(updates)) {
//             previousValues[field] = customer[field];
//         }

//         // Apply updates
//         Object.assign(customer, updates);

//         // Record the user who updated the customer
//         customer.updatedBy = req.user.id;

//         // Save customer changes
//         await customer.save();

//         // Capture updated values
//         const updatedValues = {};

//         for (const field of Object.keys(updates)) {
//             updatedValues[field] = customer[field];
//         }

//         // Create audit log
//         await AuditLog.create({
//             user: req.user.id,
//             action: "CUSTOMER_UPDATED",
//             customer: customer._id,
//             description: `Customer "${customer.name}" was updated.`,
//             changes: {
//                 before: previousValues,
//                 after: updatedValues,
//             },
//         });

//         res.status(200).json({
//             success: true,
//             message: "Customer updated successfully.",
//             data: {
//                 customer,
//             },
//         });
//     } catch (error) {
//         console.error("Update customer error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to update customer.",
//         });
//     }
// };

// export const updateCustomer = async (req, res) => {
//     let session;

//     try {
//         session = await mongoose.startSession();

//         let updatedCustomer;

//         await session.withTransaction(async () => {
//             // Step 1: Find the customer inside the transaction
//             const customer = await Customer.findById(req.params.id).session(
//                 session
//             );

//             if (!customer) {
//                 const error = new Error("Customer not found.");
//                 error.statusCode = 404;
//                 throw error;
//             }

//             // Step 2: Define permitted update fields
//             const allowedFields = [
//                 "name",
//                 "phone",
//                 "age",
//                 "gender",
//                 "place",
//                 "wardNumber",
//                 "address",
//                 "notes",
//             ];

//             const updates = {};

//             for (const field of allowedFields) {
//                 if (req.body[field] !== undefined) {
//                     updates[field] = req.body[field];
//                 }
//             }

//             if (Object.keys(updates).length === 0) {
//                 const error = new Error("No valid update fields provided.");
//                 error.statusCode = 400;
//                 throw error;
//             }

//             // Step 3: Capture previous values
//             const previousValues = {};

//             for (const field of Object.keys(updates)) {
//                 previousValues[field] = customer[field];
//             }

//             // Step 4: Apply and save changes
//             Object.assign(customer, updates);
//             customer.updatedBy = req.user.id;

//             await customer.save({ session });

//             updatedCustomer = customer;

//             // Step 5: Create audit log in the same transaction
//             const newValues = {};

//             for (const field of Object.keys(updates)) {
//                 newValues[field] = customer[field];
//             }

//             await AuditLog.create(
//                 [
//                     {
//                         user: req.user.id,
//                         action: "CUSTOMER_UPDATED",
//                         customer: customer._id,
//                         description: `Customer "${customer.name}" was updated.`,
//                         changes: {
//                             before: previousValues,
//                             after: newValues,
//                         },
//                     },
//                 ],
//                 { session }
//             );
//         });

//         res.status(200).json({
//             success: true,
//             message: "Customer updated successfully.",
//             data: updatedCustomer,
//         });
//     } catch (error) {
//         console.error("Update customer error:", error.message);

//         const statusCode =
//             error.statusCode ||
//             (error.name === "ValidationError" ? 400 : 500);

//         res.status(statusCode).json({
//             success: false,
//             message:
//                 statusCode >= 500
//                     ? "Unable to update customer."
//                     : error.message,
//         });
//     } finally {
//         if (session) {
//             await session.endSession();
//         }
//     }
// };

export const updateCustomer = async (req, res) => {
    let session;

    const uploadedImages = [];
    const oldImagesToDelete = [];

    try {
        // Step 1: Upload new images to Cloudinary
        let profileImage;
        let rcImage;

        if (req.files?.profileImage?.[0]) {
            profileImage = await uploadImage(
                req.files.profileImage[0].buffer,
                "customer-profiles"
            );

            uploadedImages.push(profileImage.publicId);
        }

        if (req.files?.rcImage?.[0]) {
            rcImage = await uploadImage(
                req.files.rcImage[0].buffer,
                "customer-rc"
            );

            uploadedImages.push(rcImage.publicId);
        }

        // Step 2: Define permitted update fields
        const allowedFields = [
            "name",
            "fatherName",
            "phone",
            "age",
            "gender",
            "place",
            "address",
            "notes",
            "showroomName",
            "saleDate",
            "agreementNumber",
            "applicantId",
            "model",
            "diAmount",
            "emiDetails",
            "referenceContacts",
            "rcNumber",
            "loanDetails",
            "bankDetails",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        // Add uploaded images to updates
        if (profileImage) {
            updates.profileImage = profileImage;
        }

        if (rcImage) {
            updates.rcImage = rcImage;
        }

        if (Object.keys(updates).length === 0) {
            const error = new Error("No valid update fields provided.");
            error.statusCode = 400;
            throw error;
        }

        // Step 3: Start MongoDB transaction
        session = await mongoose.startSession();

        let updatedCustomer;

        await session.withTransaction(async () => {
            const customer = await Customer.findById(req.params.id).session(
                session
            );

            if (!customer) {
                const error = new Error("Customer not found.");
                error.statusCode = 404;
                throw error;
            }

            // Step 4: Capture previous values
            const previousValues = {};
            const customerBeforeUpdate = customer.toObject();

            for (const field of Object.keys(updates)) {
                previousValues[field] = customerBeforeUpdate[field];
            }

            // Step 5: Remember old images for deletion after commit
            if (
                profileImage &&
                customer.profileImage?.publicId
            ) {
                oldImagesToDelete.push(customer.profileImage.publicId);
            }

            if (
                rcImage &&
                customer.rcImage?.publicId
            ) {
                oldImagesToDelete.push(customer.rcImage.publicId);
            }

            // Step 6: Apply and save changes
            Object.assign(customer, updates);

            customer.updatedBy = req.user.id;

            await customer.save({ session });

            updatedCustomer = customer;

            // Step 7: Capture new values
            const newValues = {};
            const customerAfterUpdate = customer.toObject();

            for (const field of Object.keys(updates)) {
                newValues[field] = customerAfterUpdate[field];
            }

            // Step 8: Create audit log
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "CUSTOMER_UPDATED",
                        customer: customer._id,
                        description: `Customer "${customer.name}" was updated.`,
                        changes: {
                            before: previousValues,
                            after: newValues,
                        },
                    },
                ],
                { session }
            );
        });

        // Step 9: Delete old images after successful transaction
        await Promise.allSettled(
            oldImagesToDelete.map((publicId) => deleteImage(publicId))
        );

        // Step 10: Send response
        res.status(200).json({
            success: true,
            message: "Customer updated successfully.",
            data: updatedCustomer,
        });
    } catch (error) {
        console.error("Update customer error:", error.message);

        // Clean up newly uploaded images if the update fails
        await Promise.allSettled(
            uploadedImages.map((publicId) => deleteImage(publicId))
        );

        const statusCode =
            error.statusCode ||
            (error.name === "ValidationError" ? 400 : 500);

        res.status(statusCode).json({
            success: false,
            message:
                statusCode >= 500
                    ? "Unable to update customer."
                    : error.message,
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// DELETE CUSTOMER
// export const deleteCustomer = async (req, res) => {
//     try {
//         const { id } = req.params;

//         // Find the customer
//         const customer = await Customer.findById(id);

//         if (!customer) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Customer not found.",
//             });
//         }

//         // Create audit log before deleting customer
//         await AuditLog.create({
//             user: req.user.id,
//             action: "CUSTOMER_DELETED",
//             customer: customer._id,
//             description: `Customer "${customer.name}" was deleted.`,
//             changes: {
//                 name: customer.name,
//                 phone: customer.phone,
//             },
//         });

//         // Delete the customer
//         await customer.deleteOne();

//         res.status(200).json({
//             success: true,
//             message: "Customer deleted successfully.",
//         });
//     } catch (error) {
//         console.error("Delete customer error:", error.message);

//         res.status(500).json({
//             success: false,
//             message: "Unable to delete customer.",
//         });
//     }
// };

// export const deleteCustomer = async (req, res) => {
//     let session;

//     try {
//         session = await mongoose.startSession();

//         let deletedCustomer;

//         await session.withTransaction(async () => {
//             // Step 1: Find the customer inside the transaction
//             const customer = await Customer.findById(req.params.id).session(
//                 session
//             );

//             if (!customer) {
//                 const error = new Error("Customer not found.");
//                 error.statusCode = 404;
//                 throw error;
//             }

//             // Step 2: Create the audit log before deletion
//             await AuditLog.create(
//                 [
//                     {
//                         user: req.user.id,
//                         action: "CUSTOMER_DELETED",
//                         customer: customer._id,
//                         description: `Customer "${customer.name}" was deleted.`,
//                         changes: {
//                             name: customer.name,
//                             phone: customer.phone,
//                         },
//                     },
//                 ],
//                 { session }
//             );

//             // Step 3: Delete the customer inside the transaction
//             await customer.deleteOne({ session });

//             deletedCustomer = customer;
//         });

//         res.status(200).json({
//             success: true,
//             message: "Customer deleted successfully.",
//             data: {
//                 id: deletedCustomer._id,
//                 name: deletedCustomer.name,
//             },
//         });
//     } catch (error) {
//         console.error("Delete customer error:", error.message);

//         const statusCode = error.statusCode || 500;

//         res.status(statusCode).json({
//             success: false,
//             message:
//                 statusCode >= 500
//                     ? "Unable to delete customer."
//                     : error.message,
//         });
//     } finally {
//         if (session) {
//             await session.endSession();
//         }
//     }
// };

export const deleteCustomer = async (req, res) => {
    let session;

    let deletedCustomer;
    const imagesToDelete = [];

    try {
        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            // Step 1: Find the customer inside the transaction
            const customer = await Customer.findById(req.params.id).session(
                session
            );

            if (!customer) {
                const error = new Error("Customer not found.");
                error.statusCode = 404;
                throw error;
            }

            // Step 2: Collect Cloudinary image IDs
            if (customer.profileImage?.publicId) {
                imagesToDelete.push(customer.profileImage.publicId);
            }

            if (customer.rcImage?.publicId) {
                imagesToDelete.push(customer.rcImage.publicId);
            }

            // Step 3: Create the audit log before deletion
            await AuditLog.create(
                [
                    {
                        user: req.user.id,
                        action: "CUSTOMER_DELETED",
                        customer: customer._id,
                        description: `Customer "${customer.name}" was deleted.`,
                        changes: {
                            name: customer.name,
                            phone: customer.phone,
                        },
                    },
                ],
                { session }
            );

            // Step 4: Delete customer inside transaction
            await customer.deleteOne({ session });

            deletedCustomer = customer;
        });

        // Step 5: Delete Cloudinary images after successful transaction
        await Promise.allSettled(
            imagesToDelete.map((publicId) => deleteImage(publicId))
        );

        // Step 6: Send response
        res.status(200).json({
            success: true,
            message: "Customer deleted successfully.",
            data: {
                id: deletedCustomer._id,
                name: deletedCustomer.name,
            },
        });
    } catch (error) {
        console.error("Delete customer error:", error.message);

        const statusCode = error.statusCode || 500;

        res.status(statusCode).json({
            success: false,
            message:
                statusCode >= 500
                    ? "Unable to delete customer."
                    : error.message,
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};