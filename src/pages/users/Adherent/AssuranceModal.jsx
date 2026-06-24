import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, PlusCircle, ShieldCheck } from 'lucide-react';

const addDays = (dateStr, days) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const addYear = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().split('T')[0];
};

// Format date for display (e.g., "dd/mm/yyyy")
const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  try {
    return d.toLocaleDateString('fr-FR');
  } catch (e) {
    return d.toISOString().split('T')[0];
  }
};

const AssuranceModal = ({ isOpen, onClose, adherentId }) => {
  const [assurances, setAssurances] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    montant: '',
    date_debut: '',
    date_expiration: '',
    remarque: ''
  });
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    if (isOpen && adherentId) {
      fetchAssurances();
    }
    if (!isOpen) {
      setForm({ montant: '', date_debut: '', date_expiration: '', remarque: '' });
      setError('');
    }
  }, [isOpen, adherentId]);

  const fetchAssurances = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/assurances/adherent/${adherentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = res.data || [];
      setAssurances(data);

      // Pré-remplissage automatique
      if (data.length > 0) {
        // Trouver la date d'expiration la plus tardive
        const latest = data.reduce((max, cur) => 
          new Date(cur.date_expiration) > new Date(max.date_expiration) ? cur : max, data[0]
        );
        const nextStart = addDays(latest.date_expiration, 1);
        setForm(prev => ({
          ...prev,
          date_debut: nextStart,
          date_expiration: addYear(nextStart)
        }));
      } else {
        const today = new Date().toISOString().split('T')[0];
        setForm(prev => ({
          ...prev,
          date_debut: today,
          date_expiration: addYear(today)
        }));
      }
    } catch (err) {
      console.error("Erreur récupération assurances:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const newForm = { ...prev, [name]: value };
      // Si on change la date de début, on suggère +1 an pour l'expiration
      if (name === 'date_debut' && value) {
        newForm.date_expiration = addYear(value);
      }
      return newForm;
    });
    setError('');
  };

  const handleAdd = async () => {
    if (!form.montant || !form.date_debut || !form.date_expiration) {
      setError('Montant, date de début et date d\'expiration sont requis.');
      return;
    }
    try {
      setSaving(true);
      await axios.post(`${API_BASE_URL}/assurances`, {
        adherent_id: adherentId,
        ...form
      }, { headers: { Authorization: `Bearer ${token}` } });
      setForm({ montant: '', date_debut: '', date_expiration: '', remarque: '' });
      fetchAssurances();
    } catch (err) {
      setError("Erreur lors de l'ajout.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette assurance ?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/assurances/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAssurances(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      alert("Erreur lors de la suppression.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            Gestion des Assurances
          </DialogTitle>
        </DialogHeader>

        {/* Formulaire compact */}
        <div className="bg-gray-50 rounded-lg p-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Montant (DT) *</Label>
              <Input
                name="montant"
                type="number"
                placeholder="ex: 150"
                value={form.montant}
                onChange={handleChange}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Remarque</Label>
              <Input
                name="remarque"
                type="text"
                placeholder="Optionnel..."
                value={form.remarque}
                onChange={handleChange}
                className="h-8 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Date début *</Label>
              <Input
                name="date_debut"
                type="date"
                value={form.date_debut}
                onChange={handleChange}
                className="h-8 text-sm"
              />
            </div>
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Date expiration *</Label>
              <Input
                name="date_expiration"
                type="date"
                value={form.date_expiration}
                onChange={handleChange}
                className="h-8 text-sm"
              />
            </div>
          </div>
          {error && <p className="text-red-500 text-xs">{error}</p>}
          <Button
            onClick={handleAdd}
            disabled={saving}
            className="w-full h-8 text-sm bg-blue-600 hover:bg-blue-700 flex items-center gap-1"
          >
            <PlusCircle className="w-4 h-4" />
            {saving ? 'Ajout en cours...' : 'Ajouter cette assurance'}
          </Button>
        </div>

        {/* Liste */}
        <div className="mt-1">
          {loading ? (
            <div className="text-center py-4 text-sm text-gray-500">Chargement...</div>
          ) : assurances.length === 0 ? (
            <div className="text-center py-4 text-sm text-gray-400 bg-gray-50 rounded-lg">
              Aucune assurance enregistrée
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {assurances.map(a => (
                <div
                  key={a.id}
                  className="flex items-center justify-between bg-white border border-gray-100 rounded-lg px-3 py-2 shadow-sm"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-sm text-blue-700">
                        {a.montant ? `${parseFloat(a.montant).toFixed(0)} DT` : '-'}
                      </span>
                      <span className="text-xs text-gray-400">|</span>
                      <span className="text-xs text-gray-600">
                        {formatDate(a.date_debut)} → {formatDate(a.date_expiration)}
                      </span>
                    </div>
                    {a.remarque && (
                      <p className="text-xs text-gray-400 truncate mt-0.5">{a.remarque}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="ml-2 p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AssuranceModal;
