// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mettre à jour l'intercepteur API avec le token actuel
  useEffect(() => {
    API.interceptors.request.use((config) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    const validateToken = async () => {
      if (token) {
        try {
          const response = await API.get("/auth/me"); // À implémenter dans backend
          setUser(response.data);
        } catch (err) {
          console.error("Token validation error:", err);
          logout(); // Déconnexion en cas d'erreur
        }
      }
      setLoading(false);
    };

    validateToken();
  }, [token]);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await API.post("/auth/login", { email, password });
      const { token: newToken, data } = res.data;
      console.log("Login response data:", data);
      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(data);
      if (data.role === "admin") {
        console.log("Redirecting to /admin due to role:", data.role);
        navigate("/admin");
      } else {
        console.log("Redirecting to /user due to role:", data.role);
        navigate("/user");
      }
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Erreur lors de la connexion";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const register = async (userData) => {
  setError(null);
  try {
    const res = await API.post("/auth/register", userData); // Ajouter /api
    const { token, data } = res.data;
    localStorage.setItem("token", token);
    setToken(token);
    setUser(data);
    navigate("/user");
    return { success: true };
  } catch (err) {
    const errorMessage = err.response?.data?.message || "Erreur lors de l'inscription";
    setError(errorMessage);
    return { success: false, error: errorMessage };
  }
};

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    navigate("/login-test");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);