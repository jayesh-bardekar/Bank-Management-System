import axios from "axios";

const api = axios.create({
  baseURL: "https://bank-management-system-qdae.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("bankToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Handle expired or invalid JWT tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("bankToken");
      sessionStorage.removeItem("bankAccount");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default api;
