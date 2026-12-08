import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});


api.interceptors.request.use((config) => {
    // Let the browser set the multipart Content-Type and boundary.
    if (config.data instanceof FormData) {
        config.headers.delete("Content-Type");
    }

    const token = sessionStorage.getItem("authToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});


export default api;
