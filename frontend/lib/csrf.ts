
import axios from "axios";

let csrfToken: string | null = null;

export const getCsrfToken = async (): Promise<string> => {
    if (csrfToken) {
        return csrfToken;
    }

    const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/csrf-token`,
        {
            withCredentials: true,
        }
    );

    const token = response.data.data?.csrfToken;

    if (typeof token !== "string" || !token) {
        throw new Error("Unable to retrieve CSRF token.");
    }

    csrfToken = token;

    return csrfToken;
};

export const refreshCsrfToken = async (): Promise<string> => {
    csrfToken = null;
    return getCsrfToken();
};
