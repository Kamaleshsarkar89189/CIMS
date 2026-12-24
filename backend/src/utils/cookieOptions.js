const isProduction = process.env.NODE_ENV === "production";

export const accessTokenCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
};

export const accessTokenCookieMaxAge = 15 * 60 * 1000;