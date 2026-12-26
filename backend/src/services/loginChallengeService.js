
import crypto from "crypto";
import redis from "../config/redis.js";

const CHALLENGE_EXPIRY_SECONDS = 300;

// Create a secure temporary login challenge
export const createLoginChallenge = async (userId) => {
    const challengeId = crypto.randomBytes(32).toString("hex");

    await redis.set(
        `cims:login:challenge:${challengeId}`,
        userId.toString(),
        {
            ex: CHALLENGE_EXPIRY_SECONDS,
        }
    );

    return challengeId;
};

// Retrieve user ID associated with a login challenge
export const getLoginChallenge = async (challengeId) => {
    return redis.get(`cims:login:challenge:${challengeId}`);
};

// Delete a login challenge after verification
export const deleteLoginChallenge = async (challengeId) => {
    await redis.del(`cims:login:challenge:${challengeId}`);
};
