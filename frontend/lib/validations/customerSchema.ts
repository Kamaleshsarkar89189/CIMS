
import { z } from "zod";

const optionalText = (maxLength = 500) =>
    z.string().trim().max(maxLength).optional();

const optionalNumber = z.preprocess(
    (value) => value === "" || value === undefined || value === null
        ? undefined
        : Number(value),
    z.number().min(0, "Value cannot be negative.").optional()
);

const optionalDate = z.string().optional();

const referenceContactSchema = z.object({
    name: z.string().trim().min(2).max(100).optional(),
    phone: z.string()
        .trim()
        .regex(
            /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
            "Enter a valid reference mobile number."
        )
        .optional()
        .or(z.literal("")),
});

const emiDetailsSchema = z.object({
    amount: optionalNumber,
    startingDate: optionalDate,
    endingDate: optionalDate,
}).refine(
    (data) => {
        if (data.startingDate && data.endingDate) {
            return new Date(data.endingDate) >= new Date(data.startingDate);
        }
        return true;
    },
    {
        message: "Ending date cannot be before starting date.",
        path: ["endingDate"],
    }
);

const loanDetailsSchema = z.object({
    orp: optionalNumber,
    mr: optionalNumber,
    systemCharges: optionalNumber,
    loanAmount: optionalNumber,
    ltv: optionalNumber,
    flatRateOfInterest: optionalNumber,
    customerIRR: optionalNumber,
    dp: optionalNumber,
    pan: z.preprocess(
        (value) =>
            value === undefined || value === null
                ? undefined
                : String(value).trim(),
        z.string().max(10).optional()
    ),
    payout: optionalNumber,
});

const bankDetailsSchema = z.object({
    bankName: optionalText(150),
    ifscCode: z.string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code.")
        .optional()
        .or(z.literal("")),
});

export const customerSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Customer name must contain at least 2 characters.")
        .max(100),

    fatherName: optionalText(100),

    phone: z.string()
        .trim()
        .regex(
            /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
            "Enter a valid Indian mobile number."
        ),

    age: z.preprocess(
        (value) => value === "" || value === undefined || value === null
            ? undefined
            : Number(value),
        z.number().min(0).max(120).optional()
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

    showroomName: optionalText(150),
    saleDate: optionalDate,

    agreementNumber: optionalText(100),
    applicantId: optionalText(100),

    model: optionalText(150),
    diAmount: optionalNumber,

    emiDetails: emiDetailsSchema.optional(),

    referenceContacts: z.array(referenceContactSchema).optional(),

    rcNumber: optionalText(100),

    loanDetails: loanDetailsSchema.optional(),

    bankDetails: bankDetailsSchema.optional(),

    profileImage: z.instanceof(File).optional(),
    rcImage: z.instanceof(File).optional(),
});

export type CustomerFormInput = z.input<typeof customerSchema>;

export type CustomerFormValues = z.infer<typeof customerSchema>;
