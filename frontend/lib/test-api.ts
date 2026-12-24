import api from "./axios";

export const testApiConnection = async () => {
    try {
        const response = await api.get("/dashboard/stats");

        console.log("API Connection Successful:", response.data);
    } catch (error) {
        console.error("API Connection Failed:", error);
    }
};