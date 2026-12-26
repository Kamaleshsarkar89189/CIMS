
import { z } from "zod";

// Get notifications with pagination
export const getNotificationsSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(10),
    }),
});

// Validate notification ID
export const notificationIdSchema = z.object({
    params: z.object({
        id: z
            .string()
            .regex(/^[0-9a-fA-F]{24}$/, "Invalid notification ID"),
    }),
});
