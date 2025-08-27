import React, { useState, useEffect } from "react";
import { FaCheckCircle, FaTimesCircle, FaCheck, FaEye } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { equipmentService } from "../../services/equipmentService";
import { reservationService } from "../../services/reservationService";

export default function UserEngines() {
  const [engines, setEngines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    minPrice: "",
    maxPrice: "",
    city: ""
  });

  // États pour la modal de réservation
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [selectedEngine, setSelectedEngine] = useState(null);
  const [reservationData, setReservationData] = useState({
    startDate: "",
    endDate: "",
    notes: "",
    deliveryRequired: false,
    deliveryAddress: {
      street: "",
      city: "",
      postalCode: ""
    }
  });
  const [submitting, setSubmitting] = useState(false);

  // États pour la modal de détails
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsEngine, setDetailsEngine] = useState(null);

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  useEffect(() => {
    loadEngines();
  }, [filters]);

  const loadEngines = async () => {
    try {
      setLoading(true);
      const params = {
        status: 'available',
        ...filters,
        page: 1,
        limit: 20
      };
      
      // Nettoyer les paramètres vides
      Object.keys(params).forEach(key => {
        if (params[key] === '') delete params[key];
      });

      const data = await equipmentService.getAll(params);
      if (data.success) {
        setEngines(data.equipment || []);
      } else {
        throw new Error(data.error || "Erreur lors du chargement");
      }
      setError("");
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Erreur lors du chargement des équipements");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openReservationModal = (engine) => {
    setSelectedEngine(engine);
    setReservationData({
      startDate: tomorrowStr,
      endDate: tomorrowStr,
      notes: "",
      deliveryRequired: false,
      deliveryAddress: {
        street: "",
        city: "",
        postalCode: ""
      }
    });
    setShowReservationModal(true);
  };

  const openDetailsModal = (engine) => {
    setDetailsEngine(engine);
    setShowDetailsModal(true);
  };

  const closeModals = () => {
    setShowReservationModal(false);
    setShowDetailsModal(false);
    setSelectedEngine(null);
    setDetailsEngine(null);
    setError("");
  };

  const handleReservationChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('deliveryAddress.')) {
      const field = name.split('.')[1];
      setReservationData(prev => ({
        ...prev,
        deliveryAddress: {
          ...prev.deliveryAddress,
          [field]: value
        }
      }));
    } else {
      setReservationData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const calculateDays = () => {
    if (reservationData.startDate && reservationData.endDate) {
      const start = new Date(reservationData.startDate);
      const end = new Date(reservationData.endDate);
      const diffTime = Math.abs(end - start);
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return 0;
  };

  const calculateTotal = () => {
    const days = calculateDays();
    const basePrice = days * (selectedEngine?.dailyRate || 0);
    const deliveryFee = reservationData.deliveryRequired ? 50 : 0;
    return basePrice + deliveryFee;
  };

  const handleReservation = async () => {
    if (!reservationData.startDate || !reservationData.endDate) {
      setError("Veuillez sélectionner les dates");
      return;
    }

    if (new Date(reservationData.startDate) >= new Date(reservationData.endDate)) {
      setError("La date de fin doit être après la date de début");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      
      const payload = {
        equipment: selectedEngine._id,
        startDate: reservationData.startDate,
        endDate: reservationData.endDate,
        notes: reservationData.notes,
        deliveryRequired: reservationData.deliveryRequired
      };

      if (reservationData.deliveryRequired) {
        payload.deliveryAddress = reservationData.deliveryAddress;
      }

      await reservationService.create(payload);
      alert("Réservation créée avec succès ! Elle sera examinée par un administrateur.");
      closeModals();
      loadEngines();
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de la réservation");
    } finally {
      setSubmitting(false);
    }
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
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Catalogue d'équipements</h1>
        
        {/* Filtres */}
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Rechercher..."
              className="border rounded-lg px-3 py-2"
            />
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="border rounded-lg px-3 py-2"
            >
              <option value="">Toutes catégories</option>
              <option value="excavateur">Excavateur</option>
              <option value="bulldozer">Bulldozer</option>
              <option value="grue">Grue</option>
              <option value="chargeuse">Chargeuse</option>
              <option value="compacteur">Compacteur</option>
              <option value="autres">Autres</option>
            </select>
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="Prix min"
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="Prix max"
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              placeholder="Ville"
              className="border rounded-lg px-3 py-2"
            />
          </div>
        </div>
      </div>

      {error && !showReservationModal && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {engines.length === 0 ? (
          <div className="col-span-full text-center py-8">
            <p className="text-gray-500">Aucun équipement disponible pour le moment</p>
          </div>
        ) : (
          engines.map((engine, index) => (
            <motion.div
              key={engine._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition"
            >
              {engine.images && engine.images.length > 0 ? (
                <img 
                  src={engine.images[0].url || engine.images[0].filename} 
                  alt={engine.name} 
                  className="w-full h-40 object-cover" 
                />
              ) : (
                <div className="w-full h-40 bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500">Pas d'image</span>
                </div>
              )}
              
              <div className="p-4">
                <h2 className="text-xl font-semibold">{engine.name}</h2>
                <p className="text-gray-600 text-sm mt-1">{engine.brand} {engine.model}</p>
                <p className="text-gray-600 text-sm">{engine.category}</p>
                <p className="text-gray-800 font-bold mt-2">{engine.dailyRate}€/jour</p>
                
                <p className={`flex items-center gap-2 mt-2 font-medium ${
                  engine.status === "available" ? "text-green-600" : "text-red-600"
                }`}>
                  {engine.status === "available" ? <FaCheckCircle /> : <FaTimesCircle />}
                  {engine.status === "available" ? "Disponible" : "Non disponible"}
                </p>
                
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => openDetailsModal(engine)}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded flex items-center justify-center gap-2 transition"
                  >
                    <FaEye /> Détails
                  </button>
                  
                  {engine.status === "available" && (
                    <button
                      onClick={() => openReservationModal(engine)}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded flex items-center justify-center gap-2 transition"
                    >
                      <FaCheck /> Réserver
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Modal de détails */}
      <AnimatePresence>
        {showDetailsModal && detailsEngine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-2xl font-bold mb-4">{detailsEngine.name}</h2>
              
              {detailsEngine.images && detailsEngine.images.length > 0 && (
                <img 
                  src={detailsEngine.images[0].url || detailsEngine.images[0].filename} 
                  alt={detailsEngine.name} 
                  className="w-full h-64 object-cover rounded-lg mb-4" 
                />
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p><strong>Marque:</strong> {detailsEngine.brand}</p>
                  <p><strong>Modèle:</strong> {detailsEngine.model}</p>
                  <p><strong>Catégorie:</strong> {detailsEngine.category}</p>
                  <p><strong>Année:</strong> {detailsEngine.year || 'N/A'}</p>
                </div>
                <div>
                  <p><strong>Tarif journalier:</strong> {detailsEngine.dailyRate}€</p>
                  <p><strong>Location min:</strong> {detailsEngine.minimumRentalDays} jour(s)</p>
                  <p><strong>Location max:</strong> {detailsEngine.maximumRentalDays} jour(s)</p>
                </div>
              </div>
              
              <div className="mb-4">
                <p><strong>Description:</strong></p>
                <p className="text-gray-600">{detailsEngine.description}</p>
              </div>
              
              {detailsEngine.specifications && (
                <div className="mb-4">
                  <p><strong>Spécifications:</strong></p>
                  <ul className="text-gray-600">
                    {detailsEngine.specifications.weight && <li>Poids: {detailsEngine.specifications.weight}t</li>}
                    {detailsEngine.specifications.power && <li>Puissance: {detailsEngine.specifications.power}ch</li>}
                    {detailsEngine.specifications.capacity && <li>Capacité: {detailsEngine.specifications.capacity}t</li>}
                    {detailsEngine.specifications.fuel && <li>Carburant: {detailsEngine.specifications.fuel}</li>}
                  </ul>
                </div>
              )}
              
              {detailsEngine.features && detailsEngine.features.length > 0 && (
                <div className="mb-4">
                  <p><strong>Caractéristiques:</strong></p>
                  <div className="flex flex-wrap gap-2">
                    {detailsEngine.features.map((feature, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex justify-end gap-2">
                <button
                  onClick={closeModals}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
                >
                  Fermer
                </button>
                {detailsEngine.status === "available" && (
                  <button
                    onClick={() => {
                      closeModals();
                      openReservationModal(detailsEngine);
                    }}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
                  >
                    Réserver
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de réservation */}
      <AnimatePresence>
        {showReservationModal && selectedEngine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto"
            >
              <h2 className="text-xl font-bold mb-4">
                Réservation - {selectedEngine.name}
              </h2>

              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-3 py-2 rounded mb-4 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Date de début *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    value={reservationData.startDate}
                    min={tomorrowStr}
                    onChange={handleReservationChange}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Date de fin *
                  </label>
                  <input
                    type="date"
                    name="endDate"
                    value={reservationData.endDate}
                    min={reservationData.startDate || tomorrowStr}
                    onChange={handleReservationChange}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>

                <div>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="deliveryRequired"
                      checked={reservationData.deliveryRequired}
                      onChange={handleReservationChange}
                      className="mr-2"
                    />
                    Livraison requise (+50€)
                  </label>
                </div>

                {reservationData.deliveryRequired && (
                  <div className="space-y-2 pl-4 border-l-2 border-blue-200">
                    <input
                      type="text"
                      name="deliveryAddress.street"
                      value={reservationData.deliveryAddress.street}
                      onChange={handleReservationChange}
                      placeholder="Adresse"
                      className="w-full p-2 border rounded"
                    />
                    <input
                      type="text"
                      name="deliveryAddress.city"
                      value={reservationData.deliveryAddress.city}
                      onChange={handleReservationChange}
                      placeholder="Ville"
                      className="w-full p-2 border rounded"
                    />
                    <input
                      type="text"
                      name="deliveryAddress.postalCode"
                      value={reservationData.deliveryAddress.postalCode}
                      onChange={handleReservationChange}
                      placeholder="Code postal"
                      className="w-full p-2 border rounded"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-gray-700 font-semibold mb-1">
                    Notes (optionnel)
                  </label>
                  <textarea
                    name="notes"
                    value={reservationData.notes}
                    onChange={handleReservationChange}
                    placeholder="Informations supplémentaires..."
                    className="w-full p-2 border rounded"
                    rows="3"
                  />
                </div>

                {reservationData.startDate && reservationData.endDate && (
                  <div className="p-3 bg-blue-50 rounded">
                    <p className="text-sm text-blue-800">
                      <strong>Résumé:</strong><br/>
                      Durée: {calculateDays()} jour(s)<br/>
                      Prix de base: {calculateDays() * selectedEngine.dailyRate}€<br/>
                      {reservationData.deliveryRequired && "Livraison: 50€\n"}
                      <strong>Total estimé: {calculateTotal()}€</strong>
                    </p>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  onClick={closeModals}
                  disabled={submitting}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded"
                >
                  Annuler
                </button>
                <button
                  onClick={handleReservation}
                  disabled={submitting}
                  className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded disabled:opacity-50"
                >
                  {submitting ? "Envoi..." : "Confirmer la réservation"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}