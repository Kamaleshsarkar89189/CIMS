
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline";

import User from "../src/models/User.js";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const ask = (question) =>
    new Promise((resolve) => rl.question(question, resolve));

// Read password without displaying its characters
const askPassword = () =>
    new Promise((resolve) => {
        process.stdout.write("Admin password: ");

        let password = "";

        const stdin = process.stdin;
        stdin.setRawMode(true);
        stdin.resume();
        stdin.setEncoding("utf8");

        const onData = (key) => {
            if (key === "\u0003") {
                stdin.setRawMode(false);
                stdin.pause();
                process.exit(1);
            }

            if (key === "\r" || key === "\n") {
                stdin.removeListener("data", onData);
                stdin.setRawMode(false);
                stdin.pause();
                process.stdout.write("\n");
                resolve(password);
                return;
            }

            if (key === "\u007f" || key === "\b") {
                password = password.slice(0, -1);
                return;
            }

            if (key >= " " && key !== "\u007f") {
                password += key;
            }
        };

        stdin.on("data", onData);
    });

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected.");

        // Check whether an Admin already exists
        const existingAdmin = await User.findOne({
            role: "admin",
        });

        if (existingAdmin) {
            console.log("An Admin account already exists.");
            return;
        }

        // Collect Admin details
        const name = (await ask("Admin name: ")).trim();

        const email = (await ask("Admin email: "))
            .trim()
            .toLowerCase();

        const password = await askPassword();

        if (!name || !email || !password) {
            throw new Error("All fields are required.");
        }

        if (password.length < 12) {
            throw new Error("Password must contain at least 12 characters.");
        }

        // Create Admin account
        const admin = await User.create({
            name,
            email,
            password,
            role: "admin",
            isActive: true,
        });

        console.log("\nAdmin account created successfully!");
        console.log("Admin ID:", admin._id.toString());
        console.log("Admin email:", admin.email);

    } catch (error) {
        console.error("\nAdmin setup failed:", error.message);
        process.exitCode = 1;

    } finally {
        rl.close();
        await mongoose.disconnect();
    }
};

createAdmin();
