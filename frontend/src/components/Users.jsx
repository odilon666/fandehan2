// src/components/Users.jsx
import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const { user } = useAuth();

  // Récupérer les utilisateurs depuis l'API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await API.get("/users", {
        params: { page, limit }
      });
      
      if (response.data.success) {
        const newUsers = response.data.users || [];
        if (page === 1) {
          setUsers(newUsers);
        } else {
          setUsers(prev => [...prev, ...newUsers]);
        }
        setHasMore(newUsers.length === limit);
      } else {
        throw new Error(response.data.message || "Erreur lors de la récupération");
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Erreur lors de la récupération des utilisateurs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Charger les utilisateurs au montage
  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchUsers();
    }
  }, [page, user]);

  // Reset quand on change de page
  useEffect(() => {
    if (page === 1) {
      setUsers([]);
    }
  }, [page]);

  // Gérer la suppression
  const handleDelete = (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) {
      setUsers((prev) => prev.filter((user) => user._id !== id));
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="p-6">
        <div className="text-red-500">Accès refusé. Vous devez être administrateur.</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Gestion des utilisateurs</h2>

      {error && <div className="text-red-500 mb-4">{error}</div>}
      {loading && page === 1 && <div className="text-gray-500">Chargement...</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="py-3 px-4 text-left">Nom</th>
              <th className="py-3 px-4 text-left">Prénom</th>
              <th className="py-3 px-4 text-left">Email</th>
              <th className="py-3 px-4 text-left">Rôle</th>
              <th className="py-3 px-4 text-left">Statut</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {users.map((user) => (
                <motion.tr
                  key={user._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="py-3 px-4">{user.lastName}</td>
                  <td className="py-3 px-4">{user.firstName}</td>
                  <td className="py-3 px-4">{user.email}</td>
                  <td className="py-3 px-4">{user.role}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded text-xs ${user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleDelete(user._id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded flex justify-center items-center gap-1 transition"
                    >
                      <FaTrash /> Supprimer
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {!loading && users.length === 0 && !error && (
        <div className="text-center py-8">
          <p className="text-gray-500">Aucun utilisateur trouvé</p>
        </div>
      )}
      
      {hasMore && users.length > 0 && (
        <button
          onClick={loadMore}
          className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          {loading ? "Chargement..." : "Charger plus"}
        </button>
      )}
    </div>
  );
}