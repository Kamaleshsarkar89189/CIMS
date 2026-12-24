
import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = process.env.PORT || 5000;

const validateEnvironment = () => {
    const requiredVariables = ["JWT_SECRET", "CSRF_SECRET", "MONGODB_URI"];

    for (const variable of requiredVariables) {
        if (!process.env[variable]) {
            throw new Error(`${variable} is missing from environment variables.`);
        }
    }

    if (process.env.JWT_SECRET.length < 32) {
        throw new Error("JWT_SECRET must contain at least 32 characters.");
    }

    if (process.env.CSRF_SECRET.length < 32) {
        throw new Error("CSRF_SECRET must contain at least 32 characters.");
    }
};

const startServer = async () => {
    try {
        validateEnvironment();

        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
