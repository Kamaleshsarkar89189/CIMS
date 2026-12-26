
import crypto from "crypto";
import redis from "../config/redis.js";

const CHALLENGE_EXPIRY_SECONDS = 300;

// Create a temporary password-reset challenge
export const createPasswordResetChallenge = async (userId) => {
    const challengeId = crypto.randomBytes(32).toString("hex");

    await redis.set(
        `cims:password-reset:challenge:${challengeId}`,
        userId ? userId.toString() : "not-found",
        {
            ex: CHALLENGE_EXPIRY_SECONDS,
        }
    );

    return challengeId;
};

// Retrieve the user associated with a challenge
export const getPasswordResetChallenge = async (challengeId) => {
    return redis.get(
        `cims:password-reset:challenge:${challengeId}`
    );
};

// Mark a challenge as verified after successful OTP verification
export const markPasswordResetChallengeVerified = async (
    challengeId
) => {
    const key = `cims:password-reset:verified:${challengeId}`;

    await redis.set(key, "verified", {
        ex: CHALLENGE_EXPIRY_SECONDS,
    });
};

// Check whether the challenge has been verified
export const isPasswordResetChallengeVerified = async (
    challengeId
) => {
    const result = await redis.get(
        `cims:password-reset:verified:${challengeId}`
    );

    return result === "verified";
};

// Delete password-reset challenge and verification records
export const deletePasswordResetChallenge = async (challengeId) => {
    await redis.del(
        `cims:password-reset:challenge:${challengeId}`,
        `cims:password-reset:verified:${challengeId}`
    );
};
