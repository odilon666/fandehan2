import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function LoginTest() {
  useEffect(() => {
    console.log("LoginTest mounted successfully");
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log("Form submitted with:", { email, password });
    setError("");
    if (!login) {
      setError("Erreur interne : fonction de connexion non disponible.");
      return;
    }
    try {
      const result = await login(email, password);
      if (result.success) {
        console.log("Login succeeded, redirecting to /user");
        navigate("/user");
      } else {
        setError(result.error || "Échec de la connexion.");
      }
    } catch (err) {
      console.error("Login error:", err.response?.data || err);
      setError("Une erreur s'est produite. Veuillez réessayer.");
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    console.log("Register attempt with:", { email, password });
    setError("");
    if (!register) {
      setError("Erreur interne : fonction d'inscription non disponible.");
      return;
    }
    if (!email || !password) {
      setError("Veuillez remplir l'email et le mot de passe.");
      return;
    }
    try {
      const userData = { firstName: "Test", lastName: "User", email, password, phone: "1234567890" };
      console.log("Sending register data:", userData);
      const result = await register(userData);
      if (result.success) {
        console.log("Register succeeded, redirecting to /user");
        navigate("/user");
      } else {
        setError(result.error || "Échec de l'inscription.");
      }
    } catch (err) {
      console.error("Register error:", err.response?.data || err);
      setError(err.response?.data?.message || "Une erreur s'est produite lors de l'inscription. Veuillez réessayer.");
    }
  };

  return (
    <div className="login-container">
      <h2>Test de Connexion</h2>
      <form>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mot de passe"
          required
        />
        <button type="button" onClick={handleLogin}>Se connecter</button>
        <button type="button" onClick={handleRegister}>S'inscrire</button>
        {error && <p className="error-message">{error}</p>}
      </form>
    </div>
  );
}