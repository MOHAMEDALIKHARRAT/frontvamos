import React, { useState , useEffect } from "react";
import axios from "axios";
import "./ModaleVente.css"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const token = localStorage.getItem('authToken');

export default function ModaleVente({ 
  isOpen, 
  onClose, 
  mode, 
  emplacement, 
  fetchEmplacements 
}) {
  const [formData, setFormData] = useState({
    nom: "",
    status: "disponible",
    type: "vente"
  });

  useEffect(() => {
    if (mode === "edit" && emplacement) {
      setFormData({
        ...emplacement
      });
    }
  }, [mode, emplacement]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      if (mode === "add") {
        await axios.post(`${API_BASE_URL}/emplacements`, formData  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      } else {
        await axios.put(`${API_BASE_URL}/emplacements/${emplacement.id}`, formData, {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      }
      
      onClose();
      fetchEmplacements();
    } catch (error) {
      console.error("Erreur:", error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content1" onClick={(e) => e.stopPropagation()}>
        <h2>{mode === "edit" ? "Modifier le point de vente" : "Ajouter un point de vente"}</h2>
        <div className="modal-body">
          <div className="input-group">
            <label>Nom du point de vente</label>
            <input
              type="text"
              name="nom"
              value={formData.nom}
              onChange={handleInputChange}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="modal-cancel-btn" onClick={onClose}>
            Annuler
          </button>
          <button className="modal-save-btn" onClick={handleSubmit}>
            {mode === "edit" ? "Sauvegarder" : "Ajouter"}
          </button>
        </div>
      </div>
    </div>
  );
}