
import redis from "../config/redis.js";

// CREATE REDIS-BASED RATE LIMITER
// const createRedisRateLimiter = ({
//     prefix,
//     windowSeconds,
//     limit,
//     message,
// }) => {
//     return async (req, res, next) => {
//         try {
//             const ip = req.ip || "unknown";

//             const key = `cims:ratelimit:${prefix}:${ip}`;

//             const requests = await redis.incr(key);

//             // Set expiration when the counter is first created
//             if (requests === 1) {
//                 await redis.expire(key, windowSeconds);
//             }

//             // Reject requests exceeding the limit
//             if (requests > limit) {
//                 return res.status(429).json({
//                     success: false,
//                     message,
//                 });
//             }

//             next();

//         } catch (error) {
//             console.error(
//                 "Authentication rate limiter error:",
//                 error.message
//             );

//             // Fail closed if Redis is unavailable
//             return res.status(503).json({
//                 success: false,
//                 message:
//                     "Authentication service is temporarily unavailable.",
//             });
//         }
//     };
// };

const createRedisRateLimiter = ({
    prefix,
    windowSeconds,
    limit,
    message,
}) => {
    return async (req, res, next) => {
        try {
            const ip = req.ip || "unknown";
            const key = `cims:ratelimit:${prefix}:${ip}`;

            // Increment and set expiration atomically.
            const script = `
                local requests = redis.call("INCR", KEYS[1])

                if requests == 1 then
                    redis.call("EXPIRE", KEYS[1], ARGV[1])
                end

                return requests
            `;

            const requests = Number(
                await redis.eval(
                    script,
                    [key],
                    [String(windowSeconds)]
                )
            );

            if (requests > limit) {
                return res.status(429).json({
                    success: false,
                    message,
                });
            }

            next();
        } catch (error) {
            console.error(
                "Authentication rate limiter error:",
                error.message
            );

            return res.status(503).json({
                success: false,
                message:
                    "Authentication service is temporarily unavailable.",
            });
        }
    };
};

// LOGIN: 5 requests per 15 minutes
export const loginRateLimiter = createRedisRateLimiter({
    prefix: "login",
    windowSeconds: 15 * 60,
    limit: 5,
    message:
        "Too many login attempts. Please try again after 15 minutes.",
});

// LOGIN OTP VERIFICATION: 5 requests per 15 minutes
export const loginOtpRateLimiter = createRedisRateLimiter({
    prefix: "login-otp",
    windowSeconds: 15 * 60,
    limit: 5,
    message:
        "Too many OTP verification attempts. Please try again later.",
});

// LOGIN OTP RESEND: 5 requests per 15 minutes
export const resendLoginOtpRateLimiter = createRedisRateLimiter({
    prefix: "resend-login-otp",
    windowSeconds: 15 * 60,
    limit: 5,
    message:
        "Too many OTP resend requests. Please try again later.",
});

// FORGOT PASSWORD: 5 requests per 15 minutes
export const forgotPasswordRateLimiter = createRedisRateLimiter({
    prefix: "forgot-password",
    windowSeconds: 15 * 60,
    limit: 5,
    message:
        "Too many password-reset requests. Please try again later.",
});

// PASSWORD RESET OTP: 5 requests per 15 minutes
export const passwordResetOtpRateLimiter = createRedisRateLimiter({
    prefix: "password-reset-otp",
    windowSeconds: 15 * 60,
    limit: 5,
    message:
        "Too many OTP verification attempts. Please try again later.",
});

// RESET PASSWORD: 5 requests per 15 minutes
export const resetPasswordRateLimiter = createRedisRateLimiter({
    prefix: "reset-password",
    windowSeconds: 15 * 60,
    limit: 5,
    message:
        "Too many password-reset attempts. Please try again later.",
});
