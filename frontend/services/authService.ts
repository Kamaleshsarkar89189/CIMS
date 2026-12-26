
import api from "@/lib/axios";

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: "admin" | "staff";
}

export interface LoginChallengeResponse {
    success: boolean;
    requiresOtp: boolean;
    message: string;
    data: {
        challengeId: string;
    };
}

export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: AuthUser;
    };
}

// Login user and request OTP
export const loginUser = async (
    credentials: LoginCredentials
): Promise<LoginChallengeResponse> => {
    const response = await api.post<LoginChallengeResponse>(
        "/auth/login",
        credentials
    );

    return response.data;
};

// Verify login OTP
export const verifyLoginOtp = async (
    challengeId: string,
    otp: string
): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/auth/verify-login-otp",
        {
            challengeId,
            otp,
        }
    );

    return response.data;
};

// Resend login OTP
export const resendLoginOtp = async (
    challengeId: string
): Promise<{ success: boolean; message: string }> => {
    const response = await api.post(
        "/auth/resend-login-otp",
        {
            challengeId,
        }
    );

    return response.data;
};

// Logout user
export const logoutUser = async (): Promise<void> => {
    await api.post("/auth/logout");
};

// Get currently authenticated user
export const getCurrentUser = async (): Promise<AuthUser> => {
    const response = await api.get<{
        success: boolean;
        data: { user: AuthUser };
    }>("/auth/me");

    return response.data.data.user;
};



export interface PasswordResetChallengeResponse {
    success: boolean;
    message: string;
    data: {
        challengeId: string;
    };
}

export interface PasswordResetResponse {
    success: boolean;
    message: string;
}

// Request password-reset OTP
export const forgotPassword = async (
    email: string
): Promise<PasswordResetChallengeResponse> => {
    const response = await api.post<PasswordResetChallengeResponse>(
        "/auth/forgot-password",
        { email }
    );

    return response.data;
};

// Verify password-reset OTP
export const verifyPasswordResetOtp = async (
    challengeId: string,
    otp: string
): Promise<{ success: boolean; message: string }> => {
    const response = await api.post(
        "/auth/verify-password-reset-otp",
        {
            challengeId,
            otp,
        }
    );

    return response.data;
};

// Resend password-reset OTP
export const resendPasswordResetOtp = async (
    challengeId: string
): Promise<{ success: boolean; message: string }> => {
    const response = await api.post(
        "/auth/resend-password-reset-otp",
        { challengeId }
    );

    return response.data;
};

// Reset password
export const resetPassword = async (
    challengeId: string,
    newPassword: string
): Promise<PasswordResetResponse> => {
    const response = await api.post<PasswordResetResponse>(
        "/auth/reset-password",
        {
            challengeId,
            newPassword,
        }
    );

    return response.data;
};
