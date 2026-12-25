
// import mongoose from "mongoose";

// const customerSchema = new mongoose.Schema(
//     {
//         name: {
//             type: String,
//             required: [true, "Customer name is required"],
//             trim: true,
//             minlength: [2, "Name must contain at least 2 characters"],
//             maxlength: [100, "Name cannot exceed 100 characters"],
//         },

//         phone: {
//             type: String,
//             required: [true, "Phone number is required"],
//             trim: true,
//             match: [
//                 /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
//                 "Enter a valid Indian mobile number",
//             ],
//         },

//         age: {
//             type: Number,
//             min: [0, "Age cannot be negative"],
//             max: [120, "Please enter a valid age"],
//         },

//         gender: {
//             type: String,
//             enum: ["Male", "Female", "Other", "Prefer not to say"],
//         },

//         place: {
//             type: String,
//             trim: true,
//             maxlength: [100, "Place cannot exceed 100 characters"],
//         },

//         wardNumber: {
//             type: String,
//             trim: true,
//             maxlength: [20, "Ward number cannot exceed 20 characters"],
//         },

//         address: {
//             type: String,
//             trim: true,
//             maxlength: [500, "Address cannot exceed 500 characters"],
//         },

//         notes: {
//             type: String,
//             trim: true,
//             maxlength: [1000, "Notes cannot exceed 1000 characters"],
//         },

//         createdBy: {
//             type: mongoose.Schema.Types.ObjectId,
//             ref: "User",
//             required: true,
//         },

//         updatedBy: {
//             type: mongoose.Schema.Types.ObjectId,
//             ref: "User",
//         },
//     },
//     {
//         timestamps: true,
//     }
// );

// const Customer = mongoose.model("Customer", customerSchema);

// export default Customer;



import mongoose from "mongoose";

// Reusable image schema for Cloudinary images
const imageSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            trim: true,
        },
        publicId: {
            type: String,
            trim: true,
        },
    },
    { _id: false }
);

// Reference contact schema
const referenceContactSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            trim: true,
            maxlength: [100, "Reference name cannot exceed 100 characters"],
        },

        phone: {
            type: String,
            trim: true,
            match: [
                /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
                "Enter a valid Indian mobile number",
            ],
        },
    },
    { _id: true }
);

// Bank details schema
const bankDetailsSchema = new mongoose.Schema(
    {
        bankName: {
            type: String,
            trim: true,
            maxlength: [150, "Bank name cannot exceed 150 characters"],
        },

        ifscCode: {
            type: String,
            trim: true,
            uppercase: true,
            match: [
                /^[A-Z]{4}0[A-Z0-9]{6}$/,
                "Enter a valid IFSC code",
            ],
        },
    },
    { _id: false }
);

// EMI details schema
const emiDetailsSchema = new mongoose.Schema(
    {
        amount: {
            type: Number,
            min: [0, "EMI amount cannot be negative"],
        },

        startingDate: {
            type: Date,
        },

        endingDate: {
            type: Date,
        },
    },
    { _id: false }
);

// Loan details schema
const loanDetailsSchema = new mongoose.Schema(
    {
        orp: {
            type: Number,
            min: [0, "ORP cannot be negative"],
        },

        mr: {
            type: Number,
            min: [0, "MR cannot be negative"],
        },

        systemCharges: {
            type: Number,
            min: [0, "System charges cannot be negative"],
        },

        loanAmount: {
            type: Number,
            min: [0, "Loan amount cannot be negative"],
        },

        ltv: {
            type: Number,
            min: [0, "LTV cannot be negative"],
        },

        flatRateOfInterest: {
            type: Number,
            min: [0, "Interest rate cannot be negative"],
        },

        customerIRR: {
            type: Number,
            min: [0, "Customer IRR cannot be negative"],
        },

        dp: {
            type: Number,
            min: [0, "DP cannot be negative"],
        },

        pan: {
            type: Number,
            min: [0, "PAN cannot be negative"],
        },

        payout: {
            type: Number,
            min: [0, "Payout cannot be negative"],
        },
    },
    { _id: false }
);

const customerSchema = new mongoose.Schema(
    {
        // Customer information (existing fields preserved)
        name: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
            minlength: [2, "Name must contain at least 2 characters"],
            maxlength: [100, "Name cannot exceed 100 characters"],
        },

        profileImage: {
            type: imageSchema,
            default: undefined,
        },

        fatherName: {
            type: String,
            trim: true,
            maxlength: [100, "Father name cannot exceed 100 characters"],
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            match: [
                /^(?:\+91[\s-]?)?[6-9]\d{9}$/,
                "Enter a valid Indian mobile number",
            ],
        },

        age: {
            type: Number,
            min: [0, "Age cannot be negative"],
            max: [120, "Please enter a valid age"],
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other", "Prefer not to say"],
        },

        address: {
            type: String,
            trim: true,
            maxlength: [500, "Address cannot exceed 500 characters"],
        },

        place: {
            type: String,
            trim: true,
            maxlength: [100, "Place cannot exceed 100 characters"],
        },

        notes: {
            type: String,
            trim: true,
            maxlength: [1000, "Notes cannot exceed 1000 characters"],
        },

        // Showroom and sale information
        showroomName: {
            type: String,
            trim: true,
            maxlength: [150, "Showroom name cannot exceed 150 characters"],
        },

        saleDate: {
            type: Date,
        },

        // Agreement and applicant information
        agreementNumber: {
            type: String,
            trim: true,
        },

        applicantId: {
            type: String,
            trim: true,
        },

        // Vehicle information
        model: {
            type: String,
            trim: true,
            maxlength: [150, "Model cannot exceed 150 characters"],
        },

        // DI amount
        diAmount: {
            type: Number,
            min: [0, "DI amount cannot be negative"],
        },

        // EMI information
        emiDetails: {
            type: emiDetailsSchema,
            default: undefined,
        },

        // Reference contacts
        referenceContacts: {
            type: [referenceContactSchema],
            default: [],
        },

        // RC information
        rcNumber: {
            type: String,
            trim: true,
        },

        rcImage: {
            type: imageSchema,
            default: undefined,
        },

        // Loan information
        loanDetails: {
            type: loanDetailsSchema,
            default: undefined,
        },

        // Bank information
        bankDetails: {
            type: bankDetailsSchema,
            default: undefined,
        },

        // Existing audit fields preserved
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true,
    }
);

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
