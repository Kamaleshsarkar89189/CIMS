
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

export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: AuthUser;
    };
}

// Login user
export const loginUser = async (
    credentials: LoginCredentials
): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/auth/login",
        credentials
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
