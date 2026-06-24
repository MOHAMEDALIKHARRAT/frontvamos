import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ModaleReservation from "./ModaleReservation";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function Reservation({ emplacements, fetchEmplacements }) {
  const token = localStorage.getItem('authToken');
  const isAutorised = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';
  const navigate = useNavigate();
  const [manageMode, setManageMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editingEmplacement, setEditingEmplacement] = useState(null);

  const handleNavigate = (emplacement) => {
    navigate(`/calendrier/${emplacement.id}/${emplacement.nombre_terrains}/${emplacement.duree_seance}/${emplacement.nombre_seances}/${emplacement.date_ouverture}/null/${emplacement.tarif_seance}`);
  };

  const handleDeleteEmplacement = async (id) => {
    if (!window.confirm("Supprimer cet emplacement ?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/emplacements/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      location.reload();
      fetchEmplacements();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  if (!isAutorised) return null;

  return (
    <div style={{ width: '100%' }}>
      {/* Header actions */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 10, justifyContent: 'flex-end' }}>
        <button className="manage-btn" onClick={() => setManageMode(!manageMode)}>
          {manageMode ? "Visualiser" : "Gérer"}
        </button>
        {manageMode && (
          <button className="add-btn" onClick={() => {
            setModalMode("add");
            setIsModalOpen(true);
            setEditingEmplacement(null);
          }}>
            + Ajouter
          </button>
        )}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Nom</th>
              <th style={thStyle}>Tarif</th>
              <th style={thStyle}>Durée</th>
              <th style={thStyle}>Terrains</th>
              {manageMode && <th style={thStyle}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {emplacements.length === 0 ? (
              <tr>
                <td colSpan={manageMode ? 5 : 4} style={{ ...tdStyle, textAlign: 'center', color: '#aaa', fontStyle: 'italic' }}>
                  Aucune réservation
                </td>
              </tr>
            ) : emplacements.map((emplacement, i) => (
              <tr
                key={emplacement.id}
                style={{ ...rowStyle(i), cursor: !manageMode ? 'pointer' : 'default' }}
                onClick={() => !manageMode && handleNavigate(emplacement)}
              >
                <td style={{ ...tdStyle, fontWeight: 600, color: '#000' }}>{emplacement.nom}</td>
                <td style={tdStyle}>{emplacement.tarif_seance} DT</td>
                <td style={tdStyle}>{emplacement.duree_seance} min</td>
                <td style={tdStyle}>{emplacement.nombre_terrains}</td>
                {manageMode && (
                  <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                    <button className="edit-btn" style={smBtn} onClick={(e) => {
                      e.stopPropagation();
                      setEditingEmplacement(emplacement);
                      setModalMode("edit");
                      setIsModalOpen(true);
                    }}>
                      ✏️
                    </button>
                    <button className="delete-btn" style={smBtn} onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEmplacement(emplacement.id);
                    }}>
                      🗑️
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <ModaleReservation
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingEmplacement(null); }}
          mode={modalMode}
          emplacement={editingEmplacement}
          fetchEmplacements={fetchEmplacements}
        />
      )}
    </div>
  );
}

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.82rem',
  fontFamily: 'Inter, sans-serif',
};

const thStyle = {
  backgroundColor: '#000',
  color: '#D4AF37',
  padding: '8px 10px',
  textAlign: 'left',
  fontWeight: 700,
  fontSize: '0.72rem',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  borderBottom: '2px solid #D4AF37',
};

const tdStyle = {
  padding: '7px 10px',
  color: '#333',
  borderBottom: '1px solid #f0e8cc',
  verticalAlign: 'middle',
  fontSize: '0.81rem',
};

const rowStyle = (i) => ({
  backgroundColor: i % 2 === 0 ? '#ffffff' : '#fafaf6',
  transition: 'background 0.15s',
});

const smBtn = {
  padding: '2px 8px',
  fontSize: 13,
  marginRight: 4,
  borderRadius: 4,
  lineHeight: 1.6,
};