import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FaEye, FaTimes, FaCheck, FaClock } from "react-icons/fa";
import { reservationService } from "../../services/reservationService";

export default function UserReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      setLoading(true);
      const data = await reservationService.getAll();
      if (data.success) {
        setReservations(data.reservations || []);
      } else {
        throw new Error(data.error || "Erreur lors du chargement");
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Erreur lors du chargement des réservations");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <FaClock className="text-yellow-500" />;
      case 'approved':
      case 'active':
        return <FaCheck className="text-green-500" />;
      case 'completed':
        return <FaCheck className="text-blue-500" />;
      case 'rejected':
      case 'cancelled':
        return <FaTimes className="text-red-500" />;
      default:
        return <FaClock className="text-gray-500" />;
    }
  };

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'En attente',
      'approved': 'Approuvée',
      'rejected': 'Rejetée',
      'active': 'En cours',
      'completed': 'Terminée',
      'cancelled': 'Annulée'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'approved':
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-blue-600 bg-blue-100';
      case 'rejected':
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler cette réservation ?")) {
      return;
    }

    try {
      const reason = prompt("Raison de l'annulation (optionnel):");
      await reservationService.cancel(reservationId, reason || "Annulation par le client");
      loadReservations();
      setShowModal(false);
    } catch (err) {
      alert("Erreur lors de l'annulation: " + (err.response?.data?.error || err.message));
    }
  };

  const openModal = (reservation) => {
    setSelectedReservation(reservation);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedReservation(null);
    setShowModal(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Mes réservations</h1>
        <p className="text-gray-600 mt-2">Gérez vos réservations d'équipements</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {reservations.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Aucune réservation trouvée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reservations.map((reservation, index) => (
            <motion.div
              key={reservation._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white shadow-md rounded-lg p-4 hover:shadow-lg transition"
            >
              <div className="flex justify-between items-start mb-3">
                <h2 className="font-bold text-lg">
                  {reservation.equipment?.name || "Équipement supprimé"}
                </h2>
                <div className="flex items-center gap-1">
                  {getStatusIcon(reservation.status)}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <p><strong>Marque:</strong> {reservation.equipment?.brand || "N/A"}</p>
                <p><strong>Dates:</strong> {new Date(reservation.startDate).toLocaleDateString()} - {new Date(reservation.endDate).toLocaleDateString()}</p>
                <p><strong>Durée:</strong> {reservation.numberOfDays} jour(s)</p>
                <p><strong>Coût total:</strong> {reservation.totalCost}€</p>
              </div>

              <div className="mt-3">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reservation.status)}`}>
                  {getStatusText(reservation.status)}
                </span>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => openModal(reservation)}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded text-sm flex items-center justify-center gap-1"
                >
                  <FaEye /> Détails
                </button>
                
                {(reservation.status === 'pending' || reservation.status === 'approved') && (
                  <button
                    onClick={() => handleCancelReservation(reservation._id)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded text-sm flex items-center justify-center gap-1"
                  >
                    <FaTimes /> Annuler
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal de détails */}
      {showModal && selectedReservation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-2xl font-bold mb-4">Détails de la réservation</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <h3 className="font-semibold mb-2">Équipement</h3>
                <p><strong>Nom:</strong> {selectedReservation.equipment?.name}</p>
                <p><strong>Marque:</strong> {selectedReservation.equipment?.brand}</p>
                <p><strong>Modèle:</strong> {selectedReservation.equipment?.model}</p>
                <p><strong>Tarif journalier:</strong> {selectedReservation.dailyRate}€</p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">Réservation</h3>
                <p><strong>Date de début:</strong> {new Date(selectedReservation.startDate).toLocaleDateString()}</p>
                <p><strong>Date de fin:</strong> {new Date(selectedReservation.endDate).toLocaleDateString()}</p>
                <p><strong>Durée:</strong> {selectedReservation.numberOfDays} jour(s)</p>
                <p><strong>Statut:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-sm ${getStatusColor(selectedReservation.status)}`}>
                    {getStatusText(selectedReservation.status)}
                  </span>
                </p>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-semibold mb-2">Coûts</h3>
              <p><strong>Prix de base:</strong> {selectedReservation.numberOfDays} × {selectedReservation.dailyRate}€ = {selectedReservation.numberOfDays * selectedReservation.dailyRate}€</p>
              {selectedReservation.deliveryRequired && (
                <p><strong>Livraison:</strong> {selectedReservation.deliveryCost || 50}€</p>
              )}
              <p className="text-lg"><strong>Total:</strong> {selectedReservation.totalCost}€</p>
            </div>

            {selectedReservation.deliveryRequired && selectedReservation.deliveryAddress && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Adresse de livraison</h3>
                <p>{selectedReservation.deliveryAddress.street}</p>
                <p>{selectedReservation.deliveryAddress.postalCode} {selectedReservation.deliveryAddress.city}</p>
              </div>
            )}

            {selectedReservation.notes && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Notes</h3>
                <p className="text-gray-600">{selectedReservation.notes}</p>
              </div>
            )}

            {selectedReservation.rejectionReason && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2 text-red-600">Raison du rejet</h3>
                <p className="text-red-600">{selectedReservation.rejectionReason}</p>
              </div>
            )}

            {selectedReservation.adminNotes && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Notes administratives</h3>
                <p className="text-gray-600">{selectedReservation.adminNotes}</p>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={closeModal}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
              >
                Fermer
              </button>
              
              {(selectedReservation.status === 'pending' || selectedReservation.status === 'approved') && (
                <button
                  onClick={() => handleCancelReservation(selectedReservation._id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
                >
                  Annuler la réservation
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}