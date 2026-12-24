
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
