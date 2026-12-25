
// import axios from "axios";
// import { getCsrfToken } from "./csrf";

// const api = axios.create({
//     baseURL: process.env.NEXT_PUBLIC_API_URL,
//     withCredentials: true,
//     headers: {
//         "Content-Type": "application/json",
//     },
// });

// // Attach CSRF token to state-changing requests
// api.interceptors.request.use(
//     async (config) => {
//         const method = config.method?.toLowerCase();

//         const protectedMethods = ["post", "put", "patch", "delete"];

//         if (method && protectedMethods.includes(method)) {
//             const token = await getCsrfToken();

//             config.headers.set("X-CSRF-Token", token);
//         }

//         return config;
//     }
// );

// export default api;


import axios from "axios";
import { getCsrfToken } from "./csrf";

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true,
});

// Attach CSRF token to state-changing requests
api.interceptors.request.use(
    async (config) => {
        const method = config.method?.toLowerCase();

        const protectedMethods = ["post", "put", "patch", "delete"];

        if (method && protectedMethods.includes(method)) {
            const token = await getCsrfToken();

            config.headers.set("X-CSRF-Token", token);
        }

        return config;
    }
);

export default api;
