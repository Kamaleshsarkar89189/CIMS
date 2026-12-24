
import crypto from "crypto";

// Generate a signed CSRF token
const generateCsrfToken = () => {
    const nonce = crypto.randomBytes(32).toString("hex");

    const signature = crypto
        .createHmac("sha256", process.env.CSRF_SECRET)
        .update(nonce)
        .digest("hex");

    return `${nonce}.${signature}`;
};

// Verify the CSRF token signature
const verifyCsrfToken = (token) => {
    if (typeof token !== "string") {
        return false;
    }

    const parts = token.split(".");

    if (parts.length !== 2) {
        return false;
    }

    const [nonce, signature] = parts;

    if (
        !/^[a-f0-9]{64}$/.test(nonce) ||
        !/^[a-f0-9]{64}$/.test(signature)
    ) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac("sha256", process.env.CSRF_SECRET)
        .update(nonce)
        .digest("hex");

    return crypto.timingSafeEqual(
        Buffer.from(signature, "hex"),
        Buffer.from(expectedSignature, "hex")
    );
};

// ISSUE CSRF TOKEN
export const issueCsrfToken = (req, res) => {
    const token = generateCsrfToken();

    res.cookie("csrfToken", token, {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
        maxAge: 15 * 60 * 1000,
    });

    res.status(200).json({
        success: true,
        message: "CSRF token generated successfully.",
        data: {
            csrfToken: token,
        },
    });
};

// VERIFY CSRF TOKEN
const csrfProtection = (req, res, next) => {
    const unsafeMethods = ["POST", "PUT", "PATCH", "DELETE"];

    if (!unsafeMethods.includes(req.method)) {
        return next();
    }

    try {
        const frontendOrigin = new URL(
            process.env.FRONTEND_URL
        ).origin;

        const requestOrigin = req.get("Origin");

        if (requestOrigin) {
            if (requestOrigin !== frontendOrigin) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid request origin.",
                });
            }
        } else {
            const referer = req.get("Referer");

            if (referer) {
                if (new URL(referer).origin !== frontendOrigin) {
                    return res.status(403).json({
                        success: false,
                        message: "Invalid request origin.",
                    });
                }
            }
        }

        const cookieToken = req.cookies?.csrfToken;
        const headerToken = req.get("X-CSRF-Token");

        if (
            !cookieToken ||
            !headerToken ||
            cookieToken !== headerToken ||
            !verifyCsrfToken(headerToken)
        ) {
            return res.status(403).json({
                success: false,
                message: "Invalid or missing CSRF token.",
            });
        }

        next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            message: "CSRF verification failed.",
        });
    }
};

export default csrfProtection;
