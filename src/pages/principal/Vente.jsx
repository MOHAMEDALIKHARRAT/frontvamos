import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ModaleVente from "./ModaleVente";
import "./Vente.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function Vente({ emplacements, fetchEmplacements }) {
  const token = localStorage.getItem('authToken');
  const isAutorised = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';
  const navigate = useNavigate();
  const [manageMode, setManageMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editingEmplacement, setEditingEmplacement] = useState(null);

  const handleNavigate = () => {
    navigate('/vente');
  };

  const handleDeleteEmplacement = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/emplacements/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      fetchEmplacements();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  return (
    <>
      {isAutorised && (
        <div className="category-container">
          <div className="category-header">
            <div className="category-btn">
              Vente
            </div>
            <button className="manage-btn" onClick={() => setManageMode(!manageMode)}>
              {manageMode ? "Visualiser" : "Gérer"}
            </button>
            {manageMode && (
              <button
                className="add-btn"
                onClick={() => {
                  setModalMode("add");
                  setIsModalOpen(true);
                  setEditingEmplacement(null);
                }}
              >
                Ajouter
              </button>
            )}
          </div>

          {emplacements.map((emplacement) => (
            <li
              key={emplacement.id}
              className="subcategory-item"
              onClick={() => !manageMode && handleNavigate()}
              style={{ cursor: !manageMode ? "pointer" : "default" }}
            >
              <div className="subcategory-display">
                {manageMode ? (
                  <div className="subcategory-display1">
                    <span>{emplacement.nom}</span>
                    <span>Statut: {emplacement.status}</span>
                  </div>
                ) : (
                  <div className="subcategory-display2">
                    <span>{emplacement.nom}</span>
                  </div>
                )}

                {manageMode && (
                  <div className="action-buttons">
                    <button
                      className="edit-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingEmplacement(emplacement);
                        setModalMode("edit");
                        setIsModalOpen(true);
                      }}
                    >
                      Modifier
                    </button>
                    <button
                      className="delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteEmplacement(emplacement.id);
                      }}
                    >
                      Supprimer
                    </button>
                  </div>
                )}
              </div>
            </li>
          ))}

          {isModalOpen && (
            <ModaleVente
              isOpen={isModalOpen}
              onClose={() => {
                setIsModalOpen(false);
                setEditingEmplacement(null);
              }}
              mode={modalMode}
              emplacement={editingEmplacement}
              fetchEmplacements={fetchEmplacements}
            />
          )}
        </div>
      )}
    </>
  );

}