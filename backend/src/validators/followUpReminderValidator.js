
import { z } from "zod";

// Reusable reminder date validation
const reminderDateSchema = z
    .string()
    .regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "Reminder date must be in YYYY-MM-DD format"
    )
    .refine((value) => {
        const date = new Date(`${value}T00:00:00.000Z`);

        return (
            !Number.isNaN(date.getTime()) &&
            date.toISOString().slice(0, 10) === value
        );
    }, "Invalid reminder date");

// Create follow-up reminder
export const createFollowUpReminderSchema = z.object({
    body: z.object({
        customerId: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID")
            .optional()
            .or(z.literal("")),

        customerName: z
            .string()
            .trim()
            .min(2, "Customer name must be at least 2 characters")
            .max(100, "Customer name cannot exceed 100 characters"),

        customerPhone: z
            .string()
            .trim()
            .min(10, "Phone number must be at least 10 characters")
            .max(15, "Phone number cannot exceed 15 characters"),

        reminderDate: reminderDateSchema,

        note: z
            .string()
            .trim()
            .max(500, "Note cannot exceed 500 characters")
            .optional()
            .default(""),
    }),
});

// Get reminders with pagination and filtering
export const getFollowUpRemindersSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),

        status: z
            .enum(["pending", "completed", "cancelled"])
            .optional(),
    }),
});

// Reminder ID validation
export const followUpReminderIdSchema = z.object({
    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid reminder ID"),
    }),
});

// Update reminder date and/or note
export const updateFollowUpReminderSchema = z.object({
    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid reminder ID"),
    }),

    body: z
        .object({
            reminderDate: reminderDateSchema.optional(),

            note: z
                .string()
                .trim()
                .max(500, "Note cannot exceed 500 characters")
                .optional(),
        })
        .refine(
            (data) =>
                data.reminderDate !== undefined ||
                data.note !== undefined,
            "At least one field is required"
        ),
});

// Complete reminder
export const completeFollowUpReminderSchema = z.object({
    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid reminder ID"),
    }),
});

// Cancel reminder
export const cancelFollowUpReminderSchema = z.object({
    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid reminder ID"),
    }),
});
