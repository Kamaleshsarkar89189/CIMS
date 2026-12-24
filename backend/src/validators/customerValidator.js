
import { z } from "zod";

// CREATE CUSTOMER VALIDATION
export const createCustomerSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Customer name must contain at least 2 characters.")
            .max(100, "Customer name cannot exceed 100 characters."),

        phone: z
            .string()
            .trim()
            .regex(
                /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
                "Please enter a valid Indian mobile number."
            ),

        age: z.preprocess(
            (value) => value === "" || value === null ? undefined : value,
            z.coerce
                .number()
                .min(0, "Age cannot be negative.")
                .max(120, "Please enter a valid age.")
                .optional()
        ),

        gender: z
            .enum(["Male", "Female", "Other", "Prefer not to say"])
            .optional(),

        place: z
            .string()
            .trim()
            .max(100, "Place cannot exceed 100 characters.")
            .optional(),

        wardNumber: z
            .string()
            .trim()
            .max(20, "Ward number cannot exceed 20 characters.")
            .optional(),

        address: z
            .string()
            .trim()
            .max(500, "Address cannot exceed 500 characters.")
            .optional(),

        notes: z
            .string()
            .trim()
            .max(1000, "Notes cannot exceed 1000 characters.")
            .optional(),
    }),

    params: z.object({}),
    query: z.object({}),
});


// UPDATE CUSTOMER VALIDATION
export const updateCustomerSchema = z.object({
    body: z.object({
        name: z
            .string()
            .trim()
            .min(2, "Customer name must contain at least 2 characters.")
            .max(100, "Customer name cannot exceed 100 characters.")
            .optional(),

        phone: z
            .string()
            .trim()
            .regex(
                /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
                "Please enter a valid Indian mobile number."
            )
            .optional(),

        age: z.preprocess(
            (value) => value === "" || value === null ? undefined : value,
            z.coerce
                .number()
                .min(0, "Age cannot be negative.")
                .max(120, "Please enter a valid age.")
                .optional()
        ),

        gender: z
            .enum(["Male", "Female", "Other", "Prefer not to say"])
            .optional(),

        place: z
            .string()
            .trim()
            .max(100, "Place cannot exceed 100 characters.")
            .optional(),

        wardNumber: z
            .string()
            .trim()
            .max(20, "Ward number cannot exceed 20 characters.")
            .optional(),

        address: z
            .string()
            .trim()
            .max(500, "Address cannot exceed 500 characters.")
            .optional(),

        notes: z
            .string()
            .trim()
            .max(1000, "Notes cannot exceed 1000 characters.")
            .optional(),
    }).refine(
        (data) => Object.values(data).some((value) => value !== undefined),
        {
            message: "Please provide at least one field to update.",
        }
    ),

    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID."),
    }),

    query: z.object({}),
});


// GET CUSTOMER BY ID VALIDATION
export const getCustomerByIdSchema = z.object({
    body: z.object({}),

    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID."),
    }),

    query: z.object({}),
});

// DELETE CUSTOMER VALIDATION
export const deleteCustomerSchema = z.object({
    body: z.object({}),

    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID."),
    }),

    query: z.object({}),
});


// GET ALL CUSTOMERS VALIDATION
export const getAllCustomersSchema = z.object({
    body: z.object({}),

    params: z.object({}),

    query: z.object({
        sort: z.enum([
            "name_asc",
            "name_desc",
            "age_asc",
            "age_desc",
            "newest",
            "oldest",
            "updated",
        ]).default("newest"),
        page: z.coerce
            .number()
            .int("Page must be an integer.")
            .min(1, "Page must be at least 1.")
            .default(1),

        limit: z.coerce
            .number()
            .int("Limit must be an integer.")
            .min(1, "Limit must be at least 1.")
            .max(100, "Limit cannot exceed 100.")
            .default(20),

        search: z
            .string()
            .trim()
            .max(100, "Search cannot exceed 100 characters.")
            .optional(),

        gender: z
            .enum(["Male", "Female", "Other", "Prefer not to say"])
            .optional(),

        place: z
            .string()
            .trim()
            .max(100, "Place cannot exceed 100 characters.")
            .optional(),

        wardNumber: z
            .string()
            .trim()
            .max(20, "Ward number cannot exceed 20 characters.")
            .optional(),
    }),
});
