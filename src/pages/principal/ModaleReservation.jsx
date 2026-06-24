import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Select, MenuItem, FormControl, InputLabel,
  Button, Box, Typography, Alert, CircularProgress,
  IconButton, Divider, Grid, Chip
} from "@mui/material";
import {
  Close as CloseIcon, Place as PlaceIcon, AccessTime as TimeIcon,
  AttachMoney as MoneyIcon, SportsSoccer as FieldIcon,
  EventAvailable as AvailableIcon, EventBusy as UnavailableIcon,
  Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon,
  DateRange as DateRangeIcon, Settings as SettingsIcon, Save as SaveIcon
} from "@mui/icons-material";
import "./ModaleReservation.css";

export default function ModaleReservation({ isOpen, onClose, mode, emplacement, fetchEmplacements }) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const isEditMode = mode === "edit";

  const [currentEmplacement, setCurrentEmplacement] = useState({
    nom: "", tarif_seance: "", status: "disponible", nombre_terrains: 1
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Creneaux
  const [allCreneaux, setAllCreneaux] = useState([]);
  const [newHeureDebut, setNewHeureDebut] = useState("");
  const [newHeureFin, setNewHeureFin] = useState("");
  const [newTarifSeance, setNewTarifSeance] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);

  const DAYS_OF_WEEK = [
    { key: 'lundi', label: 'Lundi' },
    { key: 'mardi', label: 'Mardi' },
    { key: 'mercredi', label: 'Mercredi' },
    { key: 'jeudi', label: 'Jeudi' },
    { key: 'vendredi', label: 'Vendredi' },
    { key: 'samedi', label: 'Samedi' },
    { key: 'dimanche', label: 'Dimanche' }
  ];

  const toggleDay = (dayKey) => {
    setSelectedDays(prev =>
      prev.includes(dayKey)
        ? prev.filter(d => d !== dayKey)
        : [...prev, dayKey]
    );
  };

  // Periodes
  const [periodes, setPeriodes] = useState([]);
  const [selectedPeriodeId, setSelectedPeriodeId] = useState("");

  // Sub-dialog periodes
  const [periodeDialogOpen, setPeriodeDialogOpen] = useState(false);
  const [newPeriode, setNewPeriode] = useState({ nom: "", date_debut: "", date_fin: "", status: "active" });
  const [editingPeriodeId, setEditingPeriodeId] = useState(null);
  const [periodeLoading, setPeriodeLoading] = useState(false);
  const [periodeError, setPeriodeError] = useState("");

  const fetchPeriodes = async () => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/periodes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setPeriodes(data || []);
      if (data && data.length > 0) {
        // If the currently selected period is not in the fetched list, select the first one
        setSelectedPeriodeId(prev => {
          const exists = data.some(p => String(p.id) === prev);
          return exists ? prev : String(data[0].id);
        });
      } else {
        setSelectedPeriodeId("");
      }
    } catch (err) {
      console.error("Erreur chargement périodes:", err);
    }
  };

  useEffect(() => {
    const initData = async () => {
      if (isEditMode && emplacement) {
        setLoading(true);
        try {
          const { data } = await axios.get(`${API_BASE_URL}/emplacements/with-creneaux/${emplacement.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          setCurrentEmplacement({ ...data });
          setAllCreneaux(data.creneaux || []);
        } catch (err) {
          console.error("Erreur chargement créneaux:", err);
          setError("Erreur lors du chargement des créneaux");
        } finally {
          setLoading(false);
        }
      } else {
        setCurrentEmplacement({ nom: "", tarif_seance: "", status: "disponible", type: "reservation", nombre_terrains: 1 });
        setAllCreneaux([]);
      }
      setSelectedDays([]);
      setSelectedPeriodeId("");
      setEditingPeriodeId(null);
      setNewPeriode({ nom: "", date_debut: "", date_fin: "", status: "active" });
      setError("");
      setSuccess("");
    };
    if (isOpen) { initData(); fetchPeriodes(); }
  }, [isEditMode, emplacement, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentEmplacement(prev => ({ ...prev, [name]: value }));
  };

  const handleTarifSeanceChange = (e) => {
    const value = e.target.value.replace(/[^0-9.]/g, '');
    setCurrentEmplacement(prev => ({ ...prev, tarif_seance: value }));
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    const numValue = Math.max(1, Math.min(100, parseInt(value) || 1));
    setCurrentEmplacement(prev => ({ ...prev, [name]: numValue }));
  };

  const validateForm = () => {
    if (!currentEmplacement.nom.trim()) { setError("Le nom est requis"); return false; }
    if (!currentEmplacement.tarif_seance || parseFloat(currentEmplacement.tarif_seance) <= 0) {
      setError("Le tarif doit être supérieur à 0"); return false;
    }
    return true;
  };

  // --- Creneaux ---
  const getFilteredCreneaux = () => {
    if (!selectedPeriodeId) return [];
    return allCreneaux.filter(c => c.periode_id === parseInt(selectedPeriodeId));
  };

  const fmt = (t) => t ? t.slice(0, 5) : "";

  const handleAddCreneau = () => {
    if (!newHeureDebut || !newHeureFin) { setError("Renseignez début et fin"); return; }
    if (newHeureDebut >= newHeureFin) { setError("Fin doit être après début"); return; }
    if (!selectedPeriodeId) { setError("Sélectionnez ou créez une période d'abord"); return; }
    if (selectedDays.length === 0) { setError("Sélectionnez au moins un jour de la semaine"); return; }

    const start = fmt(newHeureDebut), end = fmt(newHeureFin);
    const periodeId = parseInt(selectedPeriodeId);

    const daysOrder = {
      'lundi': 1,
      'mardi': 2,
      'mercredi': 3,
      'jeudi': 4,
      'vendredi': 5,
      'samedi': 6,
      'dimanche': 7
    };

    let addedCount = 0;
    let dupCount = 0;
    const newCreneauxToAdd = [];

    selectedDays.forEach(day => {
      const isDup = allCreneaux.some(c =>
        fmt(c.heure_debut) === start &&
        fmt(c.heure_fin) === end &&
        c.periode_id === periodeId &&
        c.jour_semaine === day
      );
      if (isDup) {
        dupCount++;
      } else {
        newCreneauxToAdd.push({
          heure_debut: start,
          heure_fin: end,
          periode_id: periodeId,
          jour_semaine: day,
          tarif_seance: newTarifSeance ? parseFloat(newTarifSeance) : null
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      setAllCreneaux(prev => [...prev, ...newCreneauxToAdd].sort((a, b) => {
        const dayA = daysOrder[a.jour_semaine] || 0;
        const dayB = daysOrder[b.jour_semaine] || 0;
        if (dayA !== dayB) return dayA - dayB;
        return a.heure_debut.localeCompare(b.heure_debut);
      }));
      setError("");
    }

    if (dupCount > 0 && addedCount === 0) {
      setError("Ce créneau existe déjà pour le(s) jour(s) sélectionné(s)");
    } else if (dupCount > 0) {
      setError("Certains créneaux ont été ignorés car ils existaient déjà");
    } else {
      setError("");
    }

    setNewHeureDebut("");
    setNewHeureFin("");
    setNewTarifSeance("");
    setSelectedDays([]);
  };

  const handleDeleteCreneau = (creneauToDelete) => {
    setAllCreneaux(prev => prev.filter(c => c !== creneauToDelete));
  };

  // --- Submit ---
  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true); setError(""); setSuccess("");
    try {
      const payload = {
        nom: currentEmplacement.nom,
        tarif_seance: currentEmplacement.tarif_seance,
        status: currentEmplacement.status,
        type: currentEmplacement.type || "reservation",
        nombre_terrains: currentEmplacement.nombre_terrains,
        creneaux: allCreneaux.map(c => ({
          periode_id: c.periode_id || null,
          jour_semaine: c.jour_semaine,
          heure_debut: c.heure_debut.split(':').length === 2 ? `${c.heure_debut}:00` : c.heure_debut,
          heure_fin: c.heure_fin.split(':').length === 2 ? `${c.heure_fin}:00` : c.heure_fin,
          tarif_seance: c.tarif_seance != null && c.tarif_seance !== '' ? parseFloat(c.tarif_seance) : null
        }))
      };

      if (isEditMode) {
        await axios.put(`${API_BASE_URL}/emplacements/${currentEmplacement.id}`, payload,
          { headers: { 'Authorization': `Bearer ${token}` } });
        setSuccess("Emplacement modifié avec succès");
      } else {
        await axios.post(`${API_BASE_URL}/emplacements`, payload,
          { headers: { 'Authorization': `Bearer ${token}` } });
        setSuccess("Emplacement ajouté avec succès");
      }
      setTimeout(() => { fetchEmplacements(); onClose(); }, 1000);
    } catch (err) {
      console.error("Erreur:", err);
      setError(isEditMode ? "Erreur lors de la modification" : "Erreur lors de l'ajout");
    } finally { setLoading(false); }
  };

  // --- Periodes sub-dialog ---
  const handleSavePeriode = async () => {
    if (!newPeriode.nom || !newPeriode.date_debut || !newPeriode.date_fin) {
      setPeriodeError("Tous les champs sont obligatoires"); return;
    }
    setPeriodeLoading(true); setPeriodeError("");
    try {
      if (editingPeriodeId) {
        await axios.put(`${API_BASE_URL}/periodes/${editingPeriodeId}`, newPeriode,
          { headers: { 'Authorization': `Bearer ${token}` } });
        setEditingPeriodeId(null);
      } else {
        await axios.post(`${API_BASE_URL}/periodes`, newPeriode,
          { headers: { 'Authorization': `Bearer ${token}` } });
      }
      await fetchPeriodes();
      setNewPeriode({ nom: "", date_debut: "", date_fin: "", status: "active" });
    } catch (err) {
      setPeriodeError(editingPeriodeId ? "Erreur lors de la modification" : "Erreur lors de l'ajout");
    } finally { setPeriodeLoading(false); }
  };

  const handleEditPeriode = (periode) => {
    const formatDate = (dateStr) => {
      if (!dateStr) return "";
      const d = new Date(dateStr);
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const year = d.getFullYear();
      return `${year}-${month}-${day}`;
    };

    setNewPeriode({
      nom: periode.nom,
      date_debut: formatDate(periode.date_debut),
      date_fin: formatDate(periode.date_fin),
      status: periode.status || "active"
    });
    setEditingPeriodeId(periode.id);
  };

  const handleCancelEditPeriode = () => {
    setNewPeriode({ nom: "", date_debut: "", date_fin: "", status: "active" });
    setEditingPeriodeId(null);
    setPeriodeError("");
  };

  const handleDeletePeriode = async (pid) => {
    if (!window.confirm("Supprimer cette période et ses créneaux associés ?")) return;
    setPeriodeLoading(true);
    try {
      await axios.delete(`${API_BASE_URL}/periodes/${pid}`,
        { headers: { 'Authorization': `Bearer ${token}` } });
      setAllCreneaux(prev => prev.filter(c => c.periode_id !== pid));
      if (selectedPeriodeId === String(pid)) {
        const remaining = periodes.filter(p => p.id !== pid);
        setSelectedPeriodeId(remaining.length > 0 ? String(remaining[0].id) : "");
      }
      await fetchPeriodes();
    } catch (err) {
      setPeriodeError("Erreur lors de la suppression");
    } finally { setPeriodeLoading(false); }
  };

  const getPeriodeNom = (pid) => {
    if (!pid) return "Sans période";
    const p = periodes.find(x => x.id === pid);
    return p ? p.nom : `Période #${pid}`;
  };

  const filteredCreneaux = getFilteredCreneaux();

  if (!isOpen) return null;

  return (
    <>
      {/* Main Dialog */}
      <Dialog open={isOpen} onClose={onClose} maxWidth="sm" fullWidth
        className="modal-reservation-dialog" PaperProps={{ className: "modal-reservation-paper" }}>
        <DialogTitle className="modal-reservation-title">
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1}>
              <PlaceIcon className="modal-reservation-title-icon" />
              <Typography variant="h6" className="modal-reservation-title-text">
                {isEditMode ? "Modifier l'emplacement" : "Ajouter un emplacement"}
              </Typography>
            </Box>
            <IconButton onClick={onClose} size="small" className="modal-reservation-close-btn">
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <Divider className="modal-reservation-divider" />

        <DialogContent className="modal-reservation-content">
          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}
          {loading && <Box display="flex" justifyContent="center" my={2}><CircularProgress /></Box>}

          <Box className="modal-reservation-form">
            <Grid container spacing={2}>
              {/* Nom */}
              <Grid item xs={12}>
                <TextField label="Nom de l'emplacement" name="nom" value={currentEmplacement.nom}
                  onChange={handleInputChange} fullWidth variant="outlined" className="modal-reservation-input"
                  disabled={loading} required placeholder="Ex: Padel, Tennis..." />
              </Grid>

              {/* Tarif + Terrains */}
              <Grid item xs={6}>
                <TextField label="Tarif par défaut (DT)" name="tarif_seance"
                  value={currentEmplacement.tarif_seance} onChange={handleTarifSeanceChange}
                  fullWidth variant="outlined" className="modal-reservation-input" disabled={loading} required
                  InputProps={{ startAdornment: <MoneyIcon fontSize="small" sx={{ mr: 1, color: '#d4af37' }} /> }} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Nombre de terrains" name="nombre_terrains" type="number"
                  value={currentEmplacement.nombre_terrains} onChange={handleNumberChange}
                  fullWidth variant="outlined" className="modal-reservation-input" disabled={loading}
                  InputProps={{ startAdornment: <FieldIcon fontSize="small" sx={{ mr: 1, color: '#d4af37' }} /> }} />
              </Grid>

              {/* Statut */}
              <Grid item xs={12}>
                <FormControl fullWidth className="modal-reservation-select">
                  <InputLabel>Statut</InputLabel>
                  <Select name="status" value={currentEmplacement.status} onChange={handleInputChange}
                    label="Statut" disabled={loading}>
                    <MenuItem value="disponible">
                      <Box display="flex" alignItems="center" gap={1}>
                        <AvailableIcon fontSize="small" sx={{ color: '#d4af37' }} /> <span>Disponible</span>
                      </Box>
                    </MenuItem>
                    <MenuItem value="indisponible">
                      <Box display="flex" alignItems="center" gap={1}>
                        <UnavailableIcon fontSize="small" sx={{ color: '#666' }} /> <span>Indisponible</span>
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              {/* ========== CRÉNEAUX PAR PÉRIODE ========== */}
              <Grid item xs={12}>
                <Divider sx={{ my: 1, borderColor: 'rgba(212,175,55,0.2)' }} />
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1.5} mt={1}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#000', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TimeIcon fontSize="small" sx={{ color: '#d4af37' }} />
                    Créneaux par Période
                  </Typography>
                  <Button size="small" variant="outlined" startIcon={<SettingsIcon />}
                    onClick={() => setPeriodeDialogOpen(true)}
                    sx={{ borderColor: '#d4af37', color: '#d4af37', '&:hover': { borderColor: '#b8941f', bgcolor: 'rgba(212,175,55,0.05)' } }}>
                    Gérer périodes
                  </Button>
                </Box>

                {/* Period selector */}
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Filtrer par période</InputLabel>
                  <Select value={selectedPeriodeId} onChange={(e) => setSelectedPeriodeId(e.target.value)}
                    label="Filtrer par période" disabled={loading || periodes.length === 0}>
                    {periodes.map(p => (
                      <MenuItem key={p.id} value={String(p.id)}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <DateRangeIcon fontSize="small" sx={{ color: p.status === 'active' ? '#d4af37' : '#ccc' }} />
                          {p.nom} ({allCreneaux.filter(c => c.periode_id === p.id).length})
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {periodes.length === 0 ? (
                  <Alert severity="info" sx={{ mb: 2 }}>
                    Veuillez ajouter une période à l'aide du bouton "Gérer périodes" ci-dessus pour pouvoir configurer des créneaux.
                  </Alert>
                ) : (
                  <>
                    {/* Add creneau form — only when a period is selected */}
                    {selectedPeriodeId && (
                      <Box sx={{ mb: 2, p: 1.5, border: '1px dashed rgba(212,175,55,0.4)', borderRadius: 2, bgcolor: '#fafaf5' }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5, color: '#555' }}>
                          Ajouter un créneau — {getPeriodeNom(parseInt(selectedPeriodeId))}
                        </Typography>

                        {/* Weekday selector */}
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="caption" display="block" sx={{ fontWeight: 600, mb: 1, color: '#777' }}>
                            Sélectionnez les jours de la semaine :
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {DAYS_OF_WEEK.map(day => {
                              const isSelected = selectedDays.includes(day.key);
                              return (
                                <Chip
                                  key={day.key}
                                  label={day.label}
                                  clickable
                                  onClick={() => toggleDay(day.key)}
                                  sx={{
                                    fontWeight: isSelected ? 'bold' : 'normal',
                                    border: isSelected ? '1.5px solid #d4af37' : '1.5px solid #ccc',
                                    bgcolor: isSelected ? '#000000 !important' : '#ffffff',
                                    color: isSelected ? '#ffffff !important' : '#000000',
                                    height: '32px',
                                    fontSize: '0.8rem',
                                    '&:hover': {
                                      bgcolor: isSelected ? '#333333' : '#f0f0f0'
                                    }
                                  }}
                                />
                              );
                            })}
                          </Box>
                        </Box>

                        <Box display="flex" gap={1} alignItems="center" flexWrap="wrap">
                          <TextField label="Début" type="time" value={newHeureDebut}
                            onChange={(e) => setNewHeureDebut(e.target.value)} disabled={loading}
                            InputLabelProps={{ shrink: true }} sx={{ flex: 1, minWidth: '90px' }}
                            className="modal-reservation-input" />
                          <TextField label="Fin" type="time" value={newHeureFin}
                            onChange={(e) => setNewHeureFin(e.target.value)} disabled={loading}
                            InputLabelProps={{ shrink: true }} sx={{ flex: 1, minWidth: '90px' }}
                            className="modal-reservation-input" />
                          <TextField style={{ display: "none" }} label="Tarif (DT)" type="number" value={newTarifSeance}
                            onChange={(e) => setNewTarifSeance(e.target.value)} disabled={loading}
                            placeholder="Opt." sx={{ width: '90px' }} className="modal-reservation-input"
                            InputLabelProps={{ shrink: true }} />
                          <Button variant="contained" onClick={handleAddCreneau} disabled={loading}
                            sx={{ bgcolor: '#000', color: '#fff', height: '56px', minWidth: '56px',
                              border: '1px solid #d4af37', '&:hover': { bgcolor: '#333' } }}>
                            <AddIcon />
                          </Button>
                        </Box>
                      </Box>
                    )}

                    {/* Creneaux list */}
                    {filteredCreneaux.length === 0 ? (
                      <Typography variant="body2" sx={{ color: '#666', fontStyle: 'italic', textAlign: 'center', py: 2 }}>
                        Aucun créneau pour cette période.
                      </Typography>
                    ) : (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, maxHeight: '200px', overflowY: 'auto',
                        p: 1.5, border: '2px solid #f5e6b3', borderRadius: '8px', bgcolor: '#f8f8f8' }}>
                        {filteredCreneaux.map((c, index) => (
                          <Box key={index} display="flex" alignItems="center" gap={0.5}
                            sx={{ bgcolor: '#fff', border: '1.5px solid #d4af37', color: '#000',
                              px: 1.5, py: 0.5, borderRadius: '16px', fontSize: '0.82rem', fontWeight: 600,
                              boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                            <span style={{ textTransform: 'capitalize', color: '#777' }}>{c.jour_semaine}</span>
                            <span style={{ color: '#ccc' }}>|</span>
                            <span>{fmt(c.heure_debut)} - {fmt(c.heure_fin)}</span>
                            {c.tarif_seance != null && (
                              <Chip label={`${c.tarif_seance} DT`} size="small"
                                sx={{ height: '20px', fontSize: '0.7rem', bgcolor: '#e8f5e9', color: '#2e7d32', fontWeight: 700 }} />
                            )}
                            <IconButton size="small" onClick={() => handleDeleteCreneau(c)} disabled={loading}
                              sx={{ color: '#c62828', p: 0.2, ml: 0.5, '&:hover': { bgcolor: 'rgba(198,40,40,0.1)' } }}>
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ))}
                      </Box>
                    )}
                  </>
                )}
              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <Divider className="modal-reservation-divider" />

        <DialogActions className="modal-reservation-actions">
          <Button onClick={onClose} className="modal-reservation-cancel-btn" disabled={loading}
            variant="outlined" startIcon={<CloseIcon />}>Annuler</Button>
          <Button onClick={handleSubmit} variant="contained" className="modal-reservation-save-btn"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : isEditMode ? <EditIcon /> : <AddIcon />}>
            {isEditMode ? "Sauvegarder" : "Ajouter"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ========== SUB-DIALOG: Gestion des Périodes ========== */}
      <Dialog open={periodeDialogOpen} onClose={() => setPeriodeDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}>
        <DialogTitle sx={{ bgcolor: '#000', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box display="flex" alignItems="center" gap={1}>
            <DateRangeIcon sx={{ color: '#d4af37' }} />
            <Typography variant="h6">Gestion des Périodes</Typography>
          </Box>
          <IconButton onClick={() => setPeriodeDialogOpen(false)} sx={{ color: '#fff' }}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {periodeError && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setPeriodeError("")}>{periodeError}</Alert>}

          {/* Add/Edit period form */}
          <Box sx={{ p: 2, mb: 2, border: '1px dashed rgba(212,175,55,0.4)', borderRadius: 2, bgcolor: '#fafaf5' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: '#333' }}>
              {editingPeriodeId ? "Modifier la période" : "Ajouter une nouvelle période"}
            </Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={editingPeriodeId ? 8 : 12}>
                <TextField label="Nom de la période" value={newPeriode.nom} fullWidth size="small"
                  onChange={(e) => setNewPeriode(prev => ({ ...prev, nom: e.target.value }))}
                  placeholder="Ex: Période été" disabled={periodeLoading} />
              </Grid>
              {editingPeriodeId && (
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Statut</InputLabel>
                    <Select
                      value={newPeriode.status || "active"}
                      label="Statut"
                      onChange={(e) => setNewPeriode(prev => ({ ...prev, status: e.target.value }))}
                      disabled={periodeLoading}
                    >
                      <MenuItem value="active">Active</MenuItem>
                      <MenuItem value="inactive">Inactive</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              )}
              <Grid item xs={6}>
                <TextField label="Date début" type="date" value={newPeriode.date_debut} fullWidth size="small"
                  InputLabelProps={{ shrink: true }} disabled={periodeLoading}
                  onChange={(e) => setNewPeriode(prev => ({ ...prev, date_debut: e.target.value }))} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Date fin" type="date" value={newPeriode.date_fin} fullWidth size="small"
                  InputLabelProps={{ shrink: true }} disabled={periodeLoading}
                  onChange={(e) => setNewPeriode(prev => ({ ...prev, date_fin: e.target.value }))} />
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {editingPeriodeId && (
                    <Button variant="outlined" color="error" onClick={handleCancelEditPeriode} disabled={periodeLoading} sx={{ flex: 1 }}>
                      Annuler
                    </Button>
                  )}
                  <Button variant="contained" onClick={handleSavePeriode} disabled={periodeLoading} sx={{ flex: 2, bgcolor: '#d4af37', color: '#000', fontWeight: 700, '&:hover': { bgcolor: '#b8941f' } }}
                    startIcon={periodeLoading ? <CircularProgress size={16} /> : (editingPeriodeId ? <SaveIcon /> : <AddIcon />)}>
                    {editingPeriodeId ? "Enregistrer" : "Ajouter la période"}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>

          {/* List of existing periods */}
          <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, color: '#333' }}>
            Périodes existantes ({periodes.length})
          </Typography>
          {periodes.length === 0 ? (
            <Typography variant="body2" sx={{ color: '#999', fontStyle: 'italic', textAlign: 'center', py: 2 }}>
              Aucune période configurée.
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: '250px', overflowY: 'auto' }}>
              {periodes.map(p => (
                <Box key={p.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  p: 1.5, border: '1px solid #e0e0e0', borderRadius: 2, bgcolor: '#fff',
                  '&:hover': { bgcolor: '#f5f5f5' } }}>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#000' }}>{p.nom}</Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      {new Date(p.date_debut).toLocaleDateString('fr-FR')} → {new Date(p.date_fin).toLocaleDateString('fr-FR')}
                    </Typography>
                    <Chip label={p.status} size="small" sx={{ ml: 1, height: '18px', fontSize: '0.65rem',
                      bgcolor: p.status === 'active' ? '#e8f5e9' : '#fbe9e7',
                      color: p.status === 'active' ? '#2e7d32' : '#c62828' }} />
                  </Box>
                  <Box display="flex" alignItems="center">
                    <IconButton onClick={() => handleEditPeriode(p)} disabled={periodeLoading}
                      sx={{ color: '#d4af37', mr: 0.5, '&:hover': { bgcolor: 'rgba(212,175,55,0.1)' } }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton onClick={() => handleDeletePeriode(p.id)} disabled={periodeLoading}
                      sx={{ color: '#c62828', '&:hover': { bgcolor: 'rgba(198,40,40,0.1)' } }}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPeriodeDialogOpen(false)} variant="outlined"
            sx={{ borderColor: '#d4af37', color: '#d4af37' }}>Fermer</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}