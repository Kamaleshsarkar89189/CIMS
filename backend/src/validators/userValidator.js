
import { z } from "zod";

// CREATE STAFF VALIDATION
export const createStaffSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Name must contain at least 2 characters.")
            .max(100, "Name cannot exceed 100 characters."),

        email: z
            .string()
            .trim()
            .email("Please enter a valid email address.")
            .max(254, "Email address is too long."),

        password: z
            .string()
            .min(12, "Password must contain at least 12 characters.")
            .max(128, "Password cannot exceed 128 characters."),
    }),

    params: z.object({}),
    query: z.object({}),
});


// UPDATE STAFF VALIDATION
export const updateStaffSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Name must contain at least 2 characters.")
            .max(100, "Name cannot exceed 100 characters.")
            .optional(),

        email: z
            .string()
            .trim()
            .email("Please enter a valid email address.")
            .max(254, "Email address is too long.")
            .optional(),
    }).refine(
        (data) => data.name !== undefined || data.email !== undefined,
        {
            message: "Please provide a name or email to update.",
        }
    ),

    params: z.object({
        id: z.string().regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid Staff account ID."
        ),
    }),

    query: z.object({}),
});

// DEACTIVATE STAFF VALIDATION
export const deactivateStaffSchema = z.object({
    body: z.object({}),

    params: z.object({
        id: z.string().regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid Staff account ID."
        ),
    }),

    query: z.object({}),
});
