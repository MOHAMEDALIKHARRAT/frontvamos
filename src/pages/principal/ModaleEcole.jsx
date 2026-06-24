import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Box,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  Divider,
  Grid,
  Chip,
  OutlinedInput,
  Checkbox,
  ListItemText,
  FormHelperText
} from "@mui/material";
import {
  Close as CloseIcon,
  School as SchoolIcon,
  Person as CoachIcon,
  Place as PlaceIcon,
  Add as AddIcon,
  Edit as EditIcon
} from "@mui/icons-material";
import "./ModaleEcole.css";



const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

export default function ModaleEcole({
  isOpen,
  onClose,
  mode,
  ecole,
  fetchEcoles,
}) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const isEditMode = mode === "edit";
  
  const [formData, setFormData] = useState({
    nom: "",
    selectedEmplacements: [],
    selectedCoaches: []
  });
  
  const [emplacementsList, setEmplacementsList] = useState([]);
  const [coachesList, setCoachesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setFetching(true);
      try {
        const [emplacementsRes, coachesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/emplacements`  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }),
          axios.get(`${API_BASE_URL}/coaches`  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }),
        ]);
        setEmplacementsList(emplacementsRes.data);
        setCoachesList(coachesRes.data);
      } catch (error) {
        console.error("Erreur lors du chargement des données:", error);
        setError("Erreur lors du chargement des données");
      } finally {
        setFetching(false);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  useEffect(() => {
    if (isEditMode && ecole) {
      const fetchEcoleData = async () => {
        setLoading(true);
        try {
          const [emplacementsRes, coachesRes] = await Promise.all([
            axios.get(`${API_BASE_URL}/ecole/${ecole.id}/emplacements`, {
              headers: { Authorization: `Bearer ${token}` }
            }),
            axios.get(`${API_BASE_URL}/ecole/${ecole.id}/coaches`, {
              headers: { Authorization: `Bearer ${token}` }
            })
          ]);
          
          setFormData({
            nom: ecole.nom,
            selectedEmplacements: emplacementsRes.data.map((e) => e.id),
            selectedCoaches: coachesRes.data.map((c) => c.id)
          });
        } catch (error) {
          console.error("Erreur:", error);
          setError("Erreur lors du chargement des données de l'école");
        } finally {
          setLoading(false);
        }
      };
      fetchEcoleData();
    } else {
      setFormData({
        nom: "",
        selectedEmplacements: [],
        selectedCoaches: []
      });
      setError("");
      setSuccess("");
    }
  }, [isEditMode, ecole, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleEmplacementChange = (event) => {
    const {
      target: { value },
    } = event;
    setFormData((prev) => ({ 
      ...prev, 
      selectedEmplacements: typeof value === 'string' ? value.split(',') : value 
    }));
  };

  const handleCoachChange = (event) => {
    const {
      target: { value },
    } = event;
    setFormData((prev) => ({ 
      ...prev, 
      selectedCoaches: typeof value === 'string' ? value.split(',') : value 
    }));
  };

  const validateForm = () => {
    if (!formData.nom.trim()) {
      setError("Le nom de l'école est requis");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const ecoleData = {
        nom: formData.nom
      };

      if (isEditMode) {
        // Mettre à jour l'école et ses relations
        await Promise.all([
          axios.put(`${API_BASE_URL}/ecole/${ecole.id}`, ecoleData  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }),
          axios.put(`${API_BASE_URL}/ecole/${ecole.id}/emplacements`, {
            emplacements: formData.selectedEmplacements,
          }  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      }),
          axios.put(`${API_BASE_URL}/ecole/${ecole.id}/coaches`, {
            coaches: formData.selectedCoaches,
          } , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      })
        ]);
        setSuccess("École modifiée avec succès !");
        
        // Fermer la modal et rafraîchir après délai
        setTimeout(() => {
          onClose();
          window.location.reload(); // Refresh toute la page
        }, 1500);
        
      } else {
        // Créer l'école d'abord
        const res = await axios.post(`${API_BASE_URL}/ecole`, ecoleData  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        
        // Puis ajouter les relations
        const promises = [];
        if (formData.selectedEmplacements.length > 0) {
          promises.push(
            axios.post(`${API_BASE_URL}/ecole/${res.data.id}/emplacements`, {
              emplacements: formData.selectedEmplacements,
            } , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      })
          );
        }
        if (formData.selectedCoaches.length > 0) {
          promises.push(
            axios.post(`${API_BASE_URL}/ecole/${res.data.id}/coaches`, {
              coaches: formData.selectedCoaches,
            } , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      })
          );
        }
        
        if (promises.length > 0) {
          await Promise.all(promises);
        }
        
        setSuccess("École ajoutée avec succès !");
        
        // Fermer la modal et rafraîchir après délai
        setTimeout(() => {
          onClose();
          window.location.reload(); // Refresh toute la page
        }, 1500);
      }
      
    } catch (error) {
      console.error("Erreur:", error);
      setError(isEditMode 
        ? "Erreur lors de la modification de l'école" 
        : "Erreur lors de l'ajout de l'école"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Dialog 
      open={isOpen} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      className="modal-ecole-dialog"
      PaperProps={{
        className: "modal-ecole-paper"
      }}
    >
      <DialogTitle className="modal-ecole-title">
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <SchoolIcon className="modal-ecole-title-icon" />
            <Typography variant="h6" className="modal-ecole-title-text">
              {isEditMode ? "Modifier l'école" : "Ajouter une école"}
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small" className="modal-ecole-close-btn">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <Divider className="modal-ecole-divider" />

      <DialogContent className="modal-ecole-content">
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
            {success}
            <Typography variant="caption" display="block" sx={{ mt: 1, color: 'inherit', opacity: 0.9 }}>
              La page va se rafraîchir automatiquement...
            </Typography>
          </Alert>
        )}

        {fetching || loading ? (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        ) : (
          <Box className="modal-ecole-form">
            <Grid container spacing={2}>
              {/* Nom de l'école */}
              <Grid item xs={12}>
                <TextField
                  label="Nom de l'école"
                  name="nom"
                  value={formData.nom}
                  onChange={handleInputChange}
                  fullWidth
                  variant="outlined"
                  className="modal-ecole-input"
                  disabled={loading}
                  required
                  placeholder="Ex: École de tennis, École de football..."
                  InputProps={{
                    startAdornment: <SchoolIcon fontSize="small" sx={{ mr: 1, color: '#d4af37' }} />
                  }}
                />
              </Grid>

              {/* Emplacements */}
              <Grid item xs={12}>
                <FormControl fullWidth className="modal-ecole-select">
                  <InputLabel>Emplacements</InputLabel>
                  <Select
                    multiple
                    value={formData.selectedEmplacements}
                    onChange={handleEmplacementChange}
                    input={<OutlinedInput label="Emplacements" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => {
                          const emplacement = emplacementsList.find(e => e.id === value);
                          return (
                            <Chip 
                              key={value} 
                              label={emplacement ? emplacement.nom : value}
                              className="modal-ecole-chip"
                              size="small"
                            />
                          );
                        })}
                      </Box>
                    )}
                    MenuProps={MenuProps}
                    disabled={loading || fetching}
                  >
                    {emplacementsList.map((emp) => (
                      <MenuItem key={emp.id} value={emp.id} className="modal-ecole-menu-item">
                        <Checkbox checked={formData.selectedEmplacements.indexOf(emp.id) > -1} />
                        <ListItemText primary={`${emp.nom} - ${emp.type}`} />
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>
                    {formData.selectedEmplacements.length} emplacement(s) sélectionné(s)
                  </FormHelperText>
                </FormControl>
              </Grid>

              {/* Coaches */}
              <Grid item xs={12}>
                <FormControl fullWidth className="modal-ecole-select">
                  <InputLabel>Coaches</InputLabel>
                  <Select
                    multiple
                    value={formData.selectedCoaches}
                    onChange={handleCoachChange}
                    input={<OutlinedInput label="Coaches" />}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => {
                          const coach = coachesList.find(c => c.id === value);
                          return (
                            <Chip 
                              key={value} 
                              label={coach ? `${coach.prenom} ${coach.nom}` : value}
                              className="modal-ecole-chip"
                              size="small"
                            />
                          );
                        })}
                      </Box>
                    )}
                    MenuProps={MenuProps}
                    disabled={loading || fetching}
                  >
                    {coachesList.map((coach) => (
                      <MenuItem key={coach.id} value={coach.id} className="modal-ecole-menu-item">
                        <Checkbox checked={formData.selectedCoaches.indexOf(coach.id) > -1} />
                        <ListItemText primary={`${coach.prenom} ${coach.nom}`} />
                      </MenuItem>
                    ))}
                  </Select>
                  <FormHelperText>
                    {formData.selectedCoaches.length} coach(s) sélectionné(s)
                  </FormHelperText>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        )}
      </DialogContent>

      <Divider className="modal-ecole-divider" />

      <DialogActions className="modal-ecole-actions">
        <Button 
          onClick={handleClose} 
          className="modal-ecole-cancel-btn"
          disabled={loading}
          variant="outlined"
          startIcon={<CloseIcon />}
        >
          Annuler
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained" 
          className="modal-ecole-save-btn"
          disabled={loading || fetching || success}
          startIcon={loading ? <CircularProgress size={20} /> : isEditMode ? <EditIcon /> : <AddIcon />}
        >
          {isEditMode ? "Sauvegarder" : "Ajouter"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}