
import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/database.js";

const PORT = process.env.PORT || 5000;

// if (!process.env.JWT_SECRET) {
//     console.error("JWT_SECRET is missing from environment variables.");
//     process.exit(1);
// }
// if (process.env.JWT_SECRET.length < 32) {
//     console.error("JWT_SECRET must contain at least 32 characters.");
//     process.exit(1);
// }

// if (!process.env.CSRF_SECRET) {
//     console.error("CSRF_SECRET is missing from environment variables.");
//     process.exit(1);
// }
// if (process.env.CSRF_SECRET.length < 32) {
//     console.error("CSRF_SECRET must contain at least 32 characters.");
//     process.exit(1);
// }

const startServer = async () => {
    // Connect to MongoDB before starting Express
    await connectDB();

    // Start the Express server after successful DB connection
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
