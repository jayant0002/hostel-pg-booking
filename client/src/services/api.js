import axios from "axios";

// 🔹 Base API setup
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "https://hostel-pg-booking.onrender.com/api",
});

// 🔹 Attach token (if available) to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// =======================
// 🔹 Auth API Functions
// =======================

// Register new user
export const registerUser = (formData) => API.post("/auth/register", formData);

// Login user
export const loginUser = (formData) => API.post("/auth/login", formData);

// Login with a Google ID credential
export const googleLogin = (credential) => API.post("/auth/google", { credential });

// Request a password reset email
export const forgotPassword = (formData) => API.post("/auth/forgot-password", formData);

// (optional) Example: fetch current user profile
export const getProfile = () => API.get("/auth/profile");

export default API;
