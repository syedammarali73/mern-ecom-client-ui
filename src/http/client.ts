import axios from "axios";

const AUTH_SERVICE = '/api/auth';

export const api = axios.create({
    baseURL: process.env.BACKEND_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

const refreshToken = async () => {
    await axios.post(
        `${process.env.BACKEND_URL}${AUTH_SERVICE}/auth/refresh`,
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
