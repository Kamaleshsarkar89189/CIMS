
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Customer name is required"],
            trim: true,
            minlength: [2, "Name must contain at least 2 characters"],
            maxlength: [100, "Name cannot exceed 100 characters"],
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

        place: {
            type: String,
            trim: true,
            maxlength: [100, "Place cannot exceed 100 characters"],
        },

        wardNumber: {
            type: String,
            trim: true,
            maxlength: [20, "Ward number cannot exceed 20 characters"],
        },

        address: {
            type: String,
            trim: true,
            maxlength: [500, "Address cannot exceed 500 characters"],
        },

        notes: {
            type: String,
            trim: true,
            maxlength: [1000, "Notes cannot exceed 1000 characters"],
        },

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
