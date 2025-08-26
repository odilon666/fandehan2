// src/services/api.js
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

// Fonction pour obtenir le token depuis localStorage
const getToken = () => {
  return localStorage.getItem("token");
};

// Ajouter le token JWT à chaque requête
API.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    console.log("Sending request to:", config.url, config.method, config.headers);
    return config;
  },
  (error) => Promise.reject(error)
);

// Gestion globale des erreurs
API.interceptors.response.use(
  (response) => {
    console.log("Received response from:", response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error("API error:", error.response?.status, error.response?.data || error.message);
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login-test";
    }
    return Promise.reject(error);
  }
);

export default API;