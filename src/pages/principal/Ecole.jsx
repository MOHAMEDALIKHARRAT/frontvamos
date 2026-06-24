import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ModaleEcole from "./ModaleEcole";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function Ecole({ ecoles, fetchEcoles }) {
  const token = localStorage.getItem('authToken');
  const isAuthenticated = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';
  const navigate = useNavigate();
  const [manageMode, setManageMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editingEcole, setEditingEcole] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleNavigate = (ecole) => {
    navigate(`/ecole/${ecole.id}`);
  };

  const handleDeleteEcole = async (id) => {
    if (isDeleting) return;
    if (!window.confirm("Supprimer cette école ?")) return;
    try {
      setIsDeleting(true);
      await axios.delete(`${API_BASE_URL}/ecole/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      location.reload();
      fetchEcoles();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Header actions */}
      {isAuthenticated && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 10, justifyContent: 'flex-end' }}>
          <button className="manage-btn" onClick={() => setManageMode(!manageMode)} disabled={isDeleting}>
            {manageMode ? "Visualiser" : "Gérer"}
          </button>
          {manageMode && (
            <button className="add-btn" onClick={() => {
              setModalMode("add");
              setIsModalOpen(true);
              setEditingEcole(null);
            }} disabled={isDeleting}>
              + Ajouter
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Nom</th>
              <th style={thStyle}>Groupes</th>
              {manageMode && <th style={thStyle}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {ecoles.length === 0 ? (
              <tr>
                <td colSpan={manageMode ? 3 : 2} style={{ ...tdStyle, textAlign: 'center', color: '#aaa', fontStyle: 'italic' }}>
                  Aucune école / académie
                </td>
              </tr>
            ) : ecoles.map((ecole, i) => (
              <tr
                key={ecole.id}
                style={{ ...rowStyle(i), cursor: !manageMode ? 'pointer' : 'default' }}
                onClick={() => !manageMode && handleNavigate(ecole)}
              >
                <td style={{ ...tdStyle, fontWeight: 600, color: '#000' }}>{ecole.nom}</td>
                <td style={tdStyle}>
                  <span style={{
                    display: 'inline-block',
                    background: '#f5e6b3',
                    color: '#b8941f',
                    borderRadius: 10,
                    padding: '1px 8px',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}>
                    {ecole.groupesCount ?? 0} groupe{(ecole.groupesCount ?? 0) !== 1 ? 's' : ''}
                  </span>
                </td>
                {manageMode && (
                  <td style={{ ...tdStyle, whiteSpace: 'nowrap' }}>
                    <button className="edit-btn" style={smBtn} onClick={(e) => {
                      e.stopPropagation();
                      setEditingEcole(ecole);
                      setModalMode("edit");
                      setIsModalOpen(true);
                    }} disabled={isDeleting}>
                      ✏️
                    </button>
                    <button className="delete-btn" style={smBtn} onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteEcole(ecole.id);
                    }} disabled={isDeleting}>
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
        <ModaleEcole
          isOpen={isModalOpen}
          onClose={() => { setIsModalOpen(false); setEditingEcole(null); }}
          mode={modalMode}
          ecole={editingEcole}
          fetchEcoles={fetchEcoles}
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