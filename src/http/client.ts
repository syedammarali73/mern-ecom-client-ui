import axios from "axios";

const AUTH_SERVICE = '/api/auth';

const backendConfig = {
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
};

export const api = axios.create(backendConfig);

// Browser requests to Next.js API routes stay on the app's origin.
export const internalApi = axios.create({
    baseURL: '/',
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

const refreshToken = async () => {
    await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}${AUTH_SERVICE}/auth/refresh`,
        {},
        { withCredentials: true },
    );
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._isRetry &&
            !originalRequest.url?.endsWith(`${AUTH_SERVICE}/auth/login`)
        ) {
            try {
                originalRequest._isRetry = true;
                const headers = { ...originalRequest.headers };
                await refreshToken();
                return api.request({ ...originalRequest, headers });
            } catch (err) {
                console.error("Refresh token error", err);
                return Promise.reject(err);
            }
        }

        return Promise.reject(error);
    },
);
