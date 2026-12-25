
// import { z } from "zod";

// // CREATE CUSTOMER VALIDATION
// export const createCustomerSchema = z.object({
//     body: z.object({
//         name: z
//             .string()
//             .trim()
//             .min(2, "Customer name must contain at least 2 characters.")
//             .max(100, "Customer name cannot exceed 100 characters."),

//         phone: z
//             .string()
//             .trim()
//             .regex(
//                 /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
//                 "Please enter a valid Indian mobile number."
//             ),

//         age: z.preprocess(
//             (value) => value === "" || value === null ? undefined : value,
//             z.coerce
//                 .number()
//                 .min(0, "Age cannot be negative.")
//                 .max(120, "Please enter a valid age.")
//                 .optional()
//         ),

//         gender: z
//             .enum(["Male", "Female", "Other", "Prefer not to say"])
//             .optional(),

//         place: z
//             .string()
//             .trim()
//             .max(100, "Place cannot exceed 100 characters.")
//             .optional(),

//         wardNumber: z
//             .string()
//             .trim()
//             .max(20, "Ward number cannot exceed 20 characters.")
//             .optional(),

//         address: z
//             .string()
//             .trim()
//             .max(500, "Address cannot exceed 500 characters.")
//             .optional(),

//         notes: z
//             .string()
//             .trim()
//             .max(1000, "Notes cannot exceed 1000 characters.")
//             .optional(),
//     }),

//     params: z.object({}),
//     query: z.object({}),
// });


// // UPDATE CUSTOMER VALIDATION
// export const updateCustomerSchema = z.object({
//     body: z.object({
//         name: z
//             .string()
//             .trim()
//             .min(2, "Customer name must contain at least 2 characters.")
//             .max(100, "Customer name cannot exceed 100 characters.")
//             .optional(),

//         phone: z
//             .string()
//             .trim()
//             .regex(
//                 /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
//                 "Please enter a valid Indian mobile number."
//             )
//             .optional(),

//         age: z.preprocess(
//             (value) => value === "" || value === null ? undefined : value,
//             z.coerce
//                 .number()
//                 .min(0, "Age cannot be negative.")
//                 .max(120, "Please enter a valid age.")
//                 .optional()
//         ),

//         gender: z
//             .enum(["Male", "Female", "Other", "Prefer not to say"])
//             .optional(),

//         place: z
//             .string()
//             .trim()
//             .max(100, "Place cannot exceed 100 characters.")
//             .optional(),

//         wardNumber: z
//             .string()
//             .trim()
//             .max(20, "Ward number cannot exceed 20 characters.")
//             .optional(),

//         address: z
//             .string()
//             .trim()
//             .max(500, "Address cannot exceed 500 characters.")
//             .optional(),

//         notes: z
//             .string()
//             .trim()
//             .max(1000, "Notes cannot exceed 1000 characters.")
//             .optional(),
//     }).refine(
//         (data) => Object.values(data).some((value) => value !== undefined),
//         {
//             message: "Please provide at least one field to update.",
//         }
//     ),

//     params: z.object({
//         id: z
//             .string()
//             .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID."),
//     }),

//     query: z.object({}),
// });


// // GET CUSTOMER BY ID VALIDATION
// export const getCustomerByIdSchema = z.object({
//     body: z.object({}),

//     params: z.object({
//         id: z
//             .string()
//             .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID."),
//     }),

//     query: z.object({}),
// });

// // DELETE CUSTOMER VALIDATION
// export const deleteCustomerSchema = z.object({
//     body: z.object({}),

//     params: z.object({
//         id: z
//             .string()
//             .regex(/^[0-9a-fA-F]{24}$/, "Invalid customer ID."),
//     }),

//     query: z.object({}),
// });


// // GET ALL CUSTOMERS VALIDATION
// export const getAllCustomersSchema = z.object({
//     body: z.object({}),

//     params: z.object({}),

//     query: z.object({
//         sort: z.enum([
//             "name_asc",
//             "name_desc",
//             "age_asc",
//             "age_desc",
//             "newest",
//             "oldest",
//             "updated",
//         ]).default("newest"),
//         page: z.coerce
//             .number()
//             .int("Page must be an integer.")
//             .min(1, "Page must be at least 1.")
//             .default(1),

//         limit: z.coerce
//             .number()
//             .int("Limit must be an integer.")
//             .min(1, "Limit must be at least 1.")
//             .max(100, "Limit cannot exceed 100.")
//             .default(20),

//         search: z
//             .string()
//             .trim()
//             .max(100, "Search cannot exceed 100 characters.")
//             .optional(),

//         gender: z
//             .enum(["Male", "Female", "Other", "Prefer not to say"])
//             .optional(),

//         place: z
//             .string()
//             .trim()
//             .max(100, "Place cannot exceed 100 characters.")
//             .optional(),

//         wardNumber: z
//             .string()
//             .trim()
//             .max(20, "Ward number cannot exceed 20 characters.")
//             .optional(),
//     }),
// });


import { z } from "zod";

// Reusable validation helpers
const optionalText = (maxLength = 500) =>
    z.preprocess(
        (value) => value === "" || value === null ? undefined : value,
        z.string().trim().max(maxLength).optional()
    );

const optionalNumber = (message = "Value cannot be negative.") =>
    z.preprocess(
        (value) => value === "" || value === null ? undefined : value,
        z.coerce.number().min(0, message).optional()
    );

const optionalDate = z.preprocess(
    (value) => value === "" || value === null ? undefined : value,
    z.coerce.date().optional()
);

// IMAGE VALIDATION
const imageSchema = z.object({
    url: z.string().url("Invalid image URL.").optional(),
    publicId: optionalText(255),
});

// REFERENCE CONTACT VALIDATION
const referenceContactSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Reference name must contain at least 2 characters.")
        .max(100)
        .optional(),

    phone: z.string()
        .trim()
        .regex(
            /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
            "Please enter a valid reference mobile number."
        )
        .optional(),
});

// EMI VALIDATION
const emiDetailsSchema = z.object({
    amount: optionalNumber("EMI amount cannot be negative."),
    startingDate: optionalDate,
    endingDate: optionalDate,
}).refine(
    (data) => {
        if (data.startingDate && data.endingDate) {
            return data.endingDate >= data.startingDate;
        }
        return true;
    },
    {
        message: "EMI ending date cannot be before starting date.",
        path: ["endingDate"],
    }
);

// LOAN DETAILS VALIDATION
const loanDetailsSchema = z.object({
    orp: optionalNumber("ORP cannot be negative."),
    mr: optionalNumber("MR cannot be negative."),
    systemCharges: optionalNumber("System charges cannot be negative."),
    loanAmount: optionalNumber("Loan amount cannot be negative."),
    ltv: optionalNumber("LTV cannot be negative."),
    flatRateOfInterest: optionalNumber(
        "Interest rate cannot be negative."
    ),
    customerIRR: optionalNumber("Customer IRR cannot be negative."),
    dp: optionalNumber("DP cannot be negative."),
    pan: optionalNumber("PAN cannot be negative."),
    payout: optionalNumber("Payout cannot be negative."),
});

// BANK DETAILS VALIDATION
const bankDetailsSchema = z.object({
    bankName: optionalText(150),

    ifscCode: z.preprocess(
        (value) =>
            typeof value === "string" && value.trim() === ""
                ? undefined
                : value,
        z.string()
            .trim()
            .toUpperCase()
            .regex(
                /^[A-Z]{4}0[A-Z0-9]{6}$/,
                "Please enter a valid IFSC code."
            )
            .optional()
    ),
});

// CUSTOMER BODY VALIDATION
const customerBodySchema = z.object({
    // Customer information
    name: z.string()
        .trim()
        .min(2, "Customer name must contain at least 2 characters.")
        .max(100, "Customer name cannot exceed 100 characters."),

    phone: z.string()
        .trim()
        .regex(
            /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
            "Please enter a valid Indian mobile number."
        ),

    fatherName: optionalText(100),

    age: z.preprocess(
        (value) => value === "" || value === null ? undefined : value,
        z.coerce.number()
            .min(0, "Age cannot be negative.")
            .max(120, "Please enter a valid age.")
            .optional()
    ),

    gender: z.enum([
        "Male",
        "Female",
        "Other",
        "Prefer not to say",
    ]).optional(),

    address: optionalText(500),
    place: optionalText(100),
    notes: optionalText(1000),

    // Customer profile picture
    profileImage: imageSchema.optional(),

    // Showroom and sale information
    showroomName: optionalText(150),
    saleDate: optionalDate,

    // Agreement and applicant information
    agreementNumber: optionalText(100),
    applicantId: optionalText(100),

    // Vehicle information
    model: optionalText(150),
    diAmount: optionalNumber("DI amount cannot be negative."),

    // EMI information
    emiDetails: emiDetailsSchema.optional(),

    // Reference contacts
    referenceContacts: z.array(referenceContactSchema).optional(),

    // RC information
    rcNumber: optionalText(100),
    rcImage: imageSchema.optional(),

    // Loan information
    loanDetails: loanDetailsSchema.optional(),

    // Bank information
    bankDetails: bankDetailsSchema.optional(),
});

// CREATE CUSTOMER VALIDATION
export const createCustomerSchema = z.object({
    body: customerBodySchema,

    params: z.object({}),
    query: z.object({}),
});

// UPDATE CUSTOMER VALIDATION
export const updateCustomerSchema = z.object({
    body: customerBodySchema.partial().refine(
        (data) =>
            Object.values(data).some((value) => value !== undefined),
        {
            message: "Please provide at least one field to update.",
        }
    ),

    params: z.object({
        id: z.string().regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid customer ID."
        ),
    }),

    query: z.object({}),
});

// GET CUSTOMER BY ID VALIDATION
export const getCustomerByIdSchema = z.object({
    body: z.object({}),

    params: z.object({
        id: z.string().regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid customer ID."
        ),
    }),

    query: z.object({}),
});

// DELETE CUSTOMER VALIDATION
export const deleteCustomerSchema = z.object({
    body: z.object({}),

    params: z.object({
        id: z.string().regex(
            /^[0-9a-fA-F]{24}$/,
            "Invalid customer ID."
        ),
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

        page: z.coerce.number()
            .int("Page must be an integer.")
            .min(1, "Page must be at least 1.")
            .default(1),

        limit: z.coerce.number()
            .int("Limit must be an integer.")
            .min(1, "Limit must be at least 1.")
            .max(100, "Limit cannot exceed 100.")
            .default(20),

        search: z.string()
            .trim()
            .max(100, "Search cannot exceed 100 characters.")
            .optional(),

        gender: z.enum([
            "Male",
            "Female",
            "Other",
            "Prefer not to say",
        ]).optional(),

        place: z.string()
            .trim()
            .max(100, "Place cannot exceed 100 characters.")
            .optional(),
    }),
});
