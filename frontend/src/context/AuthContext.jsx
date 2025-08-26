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

  // Fonction pour valider le token au démarrage
  const validateToken = async () => {
    if (token) {
      try {
        const response = await API.get("/auth/me");
        if (response.data.success) {
          setUser(response.data.data);
        } else {
          throw new Error("Token invalide");
        }
      } catch (err) {
        console.error("Token validation error:", err);
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      }
    }
    setLoading(false);
  };

  // Valider le token au montage du composant
  useEffect(() => {
    validateToken();
  }, []);

  // Mettre à jour l'intercepteur API avec le token actuel
  useEffect(() => {
    API.interceptors.request.use((config) => {
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }, [token]);

  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { email, password });
      const { token: newToken, data } = res.data;
      
      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(data);
      
      // Redirection basée sur le rôle
      if (data.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/user");
      }
      
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Erreur lors de la connexion";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setError(null);
    setLoading(true);
    try {
      const res = await API.post("/auth/register", userData);
      const { token: newToken, data } = res.data;
      
      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(data);
      
      navigate("/user");
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Erreur lors de l'inscription";
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    navigate("/login-test");
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      login, 
      register, 
      logout, 
      loading, 
      error 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};