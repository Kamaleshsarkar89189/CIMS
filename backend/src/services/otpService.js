
import crypto from "crypto";
import redis from "../config/redis.js";

const OTP_EXPIRY_SECONDS = 300; // 5 minutes
const MAX_OTP_ATTEMPTS = 5;
const OTP_COOLDOWN_SECONDS = 60;

// Generate a cryptographically secure six-digit OTP
export const generateOtp = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP using a server-side secret
const hashOtp = (otp) => {
    if (!process.env.OTP_HASH_SECRET) {
        throw new Error("OTP_HASH_SECRET is not configured.");
    }

    return crypto
        .createHmac("sha256", process.env.OTP_HASH_SECRET)
        .update(otp)
        .digest("hex");
};

// Store OTP temporarily in Redis
export const storeOtp = async (scope, identifier, otp) => {
    const key = `cims:otp:${scope}:${identifier}`;

    const otpHash = hashOtp(otp);

    await redis.set(key, otpHash, {
        ex: OTP_EXPIRY_SECONDS,
    });

    await redis.del(`${key}:attempts`);
};

// Verify OTP
// export const verifyOtp = async (scope, identifier, submittedOtp) => {
//     const key = `cims:otp:${scope}:${identifier}`;

//     const storedHash = await redis.get(key);

//     if (!storedHash) {
//         return {
//             success: false,
//             message: "OTP has expired or is invalid.",
//         };
//     }

//     const attemptsKey = `${key}:attempts`;

//     const attempts = Number(await redis.get(attemptsKey) || 0);

//     if (attempts >= MAX_OTP_ATTEMPTS) {
//         await redis.del(key, attemptsKey);

//         return {
//             success: false,
//             message: "Too many incorrect attempts. Please request a new OTP.",
//         };
//     }

//     const submittedHash = hashOtp(submittedOtp);

//     const isValid =
//         typeof storedHash === "string" &&
//         crypto.timingSafeEqual(
//             Buffer.from(storedHash, "hex"),
//             Buffer.from(submittedHash, "hex")
//         );

//     if (!isValid) {
//         const newAttempts = await redis.incr(attemptsKey);

//         if (newAttempts === 1) {
//             await redis.expire(attemptsKey, OTP_EXPIRY_SECONDS);
//         }

//         if (newAttempts >= MAX_OTP_ATTEMPTS) {
//             await redis.del(key, attemptsKey);
//         }

//         return {
//             success: false,
//             message: "Incorrect OTP.",
//         };
//     }

//     await redis.del(key, attemptsKey);

//     return {
//         success: true,
//         message: "OTP verified successfully.",
//     };
// };

export const verifyOtp = async (scope, identifier, submittedOtp) => {
    const key = `cims:otp:${scope}:${identifier}`;
    const attemptsKey = `${key}:attempts`;

    const submittedHash = hashOtp(submittedOtp);

    const script = `
        local storedHash = redis.call("GET", KEYS[1])

        if not storedHash then
            return 0
        end

        local attempts = tonumber(redis.call("GET", KEYS[2]) or "0")

        if attempts >= tonumber(ARGV[2]) then
            redis.call("DEL", KEYS[1], KEYS[2])
            return -1
        end

        if storedHash == ARGV[1] then
            redis.call("DEL", KEYS[1], KEYS[2])
            return 1
        end

        local newAttempts = redis.call("INCR", KEYS[2])

        if newAttempts == 1 then
            redis.call("EXPIRE", KEYS[2], ARGV[3])
        end

        if newAttempts >= tonumber(ARGV[2]) then
            redis.call("DEL", KEYS[1], KEYS[2])
            return -1
        end

        return 0
    `;

    const result = Number(
        await redis.eval(
            script,
            [key, attemptsKey],
            [
                submittedHash,
                String(MAX_OTP_ATTEMPTS),
                String(OTP_EXPIRY_SECONDS),
            ]
        )
    );

    if (result === 1) {
        return {
            success: true,
            message: "OTP verified successfully.",
        };
    }

    if (result === -1) {
        return {
            success: false,
            message: "Maximum OTP attempts exceeded.",
        };
    }

    return {
        success: false,
        message: "OTP has expired or is incorrect.",
    };
};


// Check and apply resend cooldown
export const startOtpCooldown = async (scope, identifier) => {
    const key = `cims:otp:cooldown:${scope}:${identifier}`;

    const result = await redis.set(key, "1", {
        ex: OTP_COOLDOWN_SECONDS,
        nx: true,
    });

    return result === "OK";
};
