import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

/**
 * Axios instance pre-configured for the Nexus API.
 * - Sends cookies on every request (required for HttpOnly JWT)
 * - All requests go to NEXT_PUBLIC_API_URL
 */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Send HttpOnly cookies automatically
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Response interceptor — handles 401 globally.
 * Clears local auth state and redirects to /login.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth state via event — avoids circular import with Zustand store
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);
