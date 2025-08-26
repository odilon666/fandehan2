// src/components/Users.jsx
import React, { useState, useEffect } from "react";
import { FaTrash } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api"; // Assurez-vous que ce fichier existe
import { useAuth } from "../context/AuthContext"; // Pour le token

export default function Users() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(50); // Augmenter pour voir plus d'utilisateurs
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth(); // Récupérer le token depuis AuthContext

  // Récupérer les utilisateurs depuis l'API
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/users", {
        params: { page, limit },
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => [...prev, ...response.data.users]); // Accumuler les utilisateurs
    } catch (err) {
      setError("Erreur lors de la récupération des utilisateurs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Charger les utilisateurs au montage et lors du changement de page
  useEffect(() => {
    fetchUsers();
  }, [page, limit, token]);

  // Gérer la suppression
  const handleDelete = (id) => {
    setUsers((prev) => prev.filter((user) => user._id !== id)); // Utiliser _id au lieu de id
  };

  // Mapper les données de l'API aux champs attendus
  const formatUserData = (user) => ({
    _id: user._id,
    nom: user.lastName,
    prenom: user.firstName,
    email: user.email,
    role: user.role,
  });

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Gestion des utilisateurs</h2>

      {error && <div className="text-red-500 mb-4">{error}</div>}
      {loading && <div className="text-gray-500">Chargement...</div>}

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
          <thead className="bg-gray-200 text-gray-700">
            <tr>
              <th className="py-3 px-4 text-left">Nom</th>
              <th className="py-3 px-4 text-left">Prénom</th>
              <th className="py-3 px-4 text-left">Email</th>
              <th className="py-3 px-4 text-left">Rôle</th>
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
                  <td className="py-3 px-4">{user.nom}</td>
                  <td className="py-3 px-4">{user.prenom}</td>
                  <td className="py-3 px-4">{user.email}</td>
                  <td className="py-3 px-4">{user.role}</td>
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

      {!loading && users.length === 0 && <div>Aucun utilisateur trouvé</div>}
      {users.length > 0 && (
        <button
          onClick={() => setPage(page + 1)}
          className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          disabled={loading}
        >
          Charger plus
        </button>
      )}
    </div>
  );
}