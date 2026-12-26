
"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    type ReactNode,
} from "react";

import {
    loginUser,
    verifyLoginOtp,
    logoutUser,
    getCurrentUser,
    type AuthUser,
    type LoginCredentials,
} from "@/services/authService";

interface AuthContextType {
    user: AuthUser | null;
    loading: boolean;
    login: (credentials: LoginCredentials) => Promise<string>;
    verifyOtp: (challengeId: string, otp: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    // Fetch currently authenticated user
    const refreshUser = useCallback(async () => {
        try {
            const currentUser = await getCurrentUser();
            setUser(currentUser);
        } catch {
            setUser(null);
        }
    }, []);

    // Check authentication when application loads
    useEffect(() => {
        const initializeAuth = async () => {
            await refreshUser();
            setLoading(false);
        };

        initializeAuth();
    }, [refreshUser]);

    // Step 1: Login and request OTP
    const login = async (
        credentials: LoginCredentials
    ): Promise<string> => {
        const response = await loginUser(credentials);

        return response.data.challengeId;
    };

    // Step 2: Verify OTP and authenticate user
    const verifyOtp = async (
        challengeId: string,
        otp: string
    ) => {
        const response = await verifyLoginOtp(challengeId, otp);

        setUser(response.data.user);
    };

    // Logout
    const logout = async () => {
        try {
            await logoutUser();
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                verifyOtp,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom authentication hook
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within an AuthProvider"
        );
    }

    return context;
}
