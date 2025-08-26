import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./login.css";

export default function LoginTest() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phone: ""
  });
  const [error, setError] = useState("");
  const { login, register, user, loading } = useAuth();
  const navigate = useNavigate();

  // Rediriger si déjà connecté
  useEffect(() => {
    if (user && !loading) {
      if (user.role === 'admin') {
        navigate("/admin");
      } else {
        navigate("/user");
      }
    }
  }, [user, loading, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isLogin) {
      // Connexion
      if (!formData.email || !formData.password) {
        setError("Veuillez remplir tous les champs");
        return;
      }

      const result = await login(formData.email, formData.password);
      if (!result.success) {
        setError(result.error);
      }
    } else {
      // Inscription
      if (!formData.email || !formData.password || !formData.firstName || !formData.lastName) {
        setError("Veuillez remplir tous les champs obligatoires");
        return;
      }

      const result = await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        phone: formData.phone
      });
      
      if (!result.success) {
        setError(result.error);
      }
    }
  };

  // Comptes de test
  const useTestAccount = (type) => {
    if (type === 'admin') {
      setFormData({
        ...formData,
        email: "admin@test.com",
        password: "password123"
      });
    } else {
      setFormData({
        ...formData,
        email: "client@test.com",
        password: "password123"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="background-anim">
      <div className="login-container">
        <h2>{isLogin ? "Connexion" : "Inscription"}</h2>
        
        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Prénom"
                className="login-input"
                required
              />
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Nom"
                className="login-input"
                required
              />
            </>
          )}
          
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            className="login-input"
            required
          />
          
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Mot de passe"
            className="login-input"
            required
          />
          
          {!isLogin && (
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Téléphone (optionnel)"
              className="login-input"
            />
          )}
          
          <button type="submit" className="login-button">
            {isLogin ? "Se connecter" : "S'inscrire"}
          </button>
        </form>

        {error && <p className="error-message">{error}</p>}

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setFormData({
                email: "",
                password: "",
                firstName: "",
                lastName: "",
                phone: ""
              });
            }}
            className="text-blue-600 hover:underline"
          >
            {isLogin ? "Pas de compte ? S'inscrire" : "Déjà un compte ? Se connecter"}
          </button>
        </div>

        {isLogin && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-600">Comptes de test :</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => useTestAccount('admin')}
                className="text-xs bg-blue-100 px-2 py-1 rounded"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => useTestAccount('client')}
                className="text-xs bg-green-100 px-2 py-1 rounded"
              >
                Client
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}