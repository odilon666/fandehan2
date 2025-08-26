import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth();
  
  // Afficher un loader pendant la vérification
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  // Rediriger vers login si pas d'utilisateur
  if (!user) {
    return <Navigate to="/login-test" replace />;
  }
  
  // Vérifier les permissions selon le rôle
  if (role === 'admin' && user.role !== 'admin') {
    return <Navigate to="/user" replace />;
  }
  
  if (role === 'user' && user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  
  if (role === 'user' && user.role !== 'client') {
    return <Navigate to="/login-test" replace />;
  }
  
  return children;
}