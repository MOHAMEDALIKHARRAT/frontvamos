import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Grid,
  Typography,
  Box,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider,
  Paper,
  Alert
} from '@mui/material';
import {
  Euro as EuroIcon,
  CalendarMonth as CalendarIcon,
  Percent as PercentIcon,
  FitnessCenter as FitnessCenterIcon,
  People as PeopleIcon,
  Receipt as ReceiptIcon,
  EventSeat as EventSeatIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { color } from 'framer-motion';



const ModalPackCategorie = ({ 
  open, 
  onClose, 
  category, 
  onSuccess, 
  onError 
}) => {
  const [formData, setFormData] = useState({
    nom: '',
    tarif: '',
    durer_mois: '',
    nombre_activiter: '',
    nombre_seances: '',
    nombre_de_personne: '',
    remise: '',
    prix_ttc: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');

  // Initialiser le formulaire
  useEffect(() => {
    if (category) {
      setFormData({
        nom: category.nom || '',
        tarif: category.tarif || '',
        durer_mois: category.durer_mois || '',
        nombre_activiter: category.nombre_activiter || '',
        nombre_seances: category.nombre_seances || '0',
        nombre_de_personne: category.nombre_de_personne || '',
        remise: category.remise || '',
        prix_ttc: category.prix_ttc || ''
      });
    } else {
      setFormData({
        nom: '',
        tarif: '',
        durer_mois: '1',
        nombre_activiter: '1',
        nombre_seances: '0',
        nombre_de_personne: '1',
        remise: '0',
        prix_ttc: '0.00'
      });
    }
    setFormError('');
  }, [category, open]);

  // Gérer les changements du formulaire
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Calculer automatiquement le prix TTC
  useEffect(() => {
    const tarif = parseFloat(formData.tarif) || 0;
    const remise = parseFloat(formData.remise) || 0;
    
    if (tarif > 0) {
      const montantRemise = tarif * (remise / 100);
      const prixTTC = tarif - montantRemise;
      setFormData(prev => ({
        ...prev,
        prix_ttc: prixTTC.toFixed(2)
      }));
    } else if (formData.tarif === '') {
      setFormData(prev => ({
        ...prev,
        prix_ttc: '0.00'
      }));
    }
  }, [formData.tarif, formData.remise]);

  // Valider le formulaire
  const validateForm = () => {
    if (!formData.nom.trim()) {
      setFormError('Le nom de la catégorie est requis');
      return false;
    }
    if (!formData.tarif || parseFloat(formData.tarif) <= 0) {
      setFormError('Le tarif doit être supérieur à 0');
      return false;
    }
    if (!formData.durer_mois || parseInt(formData.durer_mois) <= 0) {
      setFormError('La durée doit être supérieure à 0 mois');
      return false;
    }
    if (!formData.nombre_activiter || parseInt(formData.nombre_activiter) <= 0) {
      setFormError('Le nombre d\'activités doit être supérieur à 0');
      return false;
    }
    if (!formData.nombre_de_personne || parseInt(formData.nombre_de_personne) <= 0) {
      setFormError('Le nombre de personnes doit être supérieur à 0');
      return false;
    }
    const remise = parseFloat(formData.remise);
    if (remise < 0 || remise > 100) {
      setFormError('La remise doit être comprise entre 0 et 100%');
      return false;
    }
    return true;
  };

  // Soumettre le formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const dataToSend = {
        ...formData,
        tarif: parseFloat(formData.tarif),
        durer_mois: parseInt(formData.durer_mois),
        nombre_activiter: parseInt(formData.nombre_activiter),
        nombre_seances: parseInt(formData.nombre_seances) || 0,
        nombre_de_personne: parseInt(formData.nombre_de_personne),
        remise: parseFloat(formData.remise),
        prix_ttc: parseFloat(formData.prix_ttc)
      };

      if (category) {
        await axios.put(`${API_BASE_URL}/pack_categories/${category.id}`, dataToSend  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        onSuccess('Pack modifié avec succès !');
      } else {
        await axios.post(`${API_BASE_URL}/pack_categories`, dataToSend  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        onSuccess('Pack créé avec succès !');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Erreur lors de l\'enregistrement';
      onError(errorMsg);
      setFormError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: '2px solid #000',
          bgcolor: '#fff',
          position: 'relative',
          overflow: 'hidden',
          
        }
      }}
    >
      {/* Bandeau supérieur */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 4,
      }} />
      
      <DialogTitle sx={{ pb: 1, pt: 2 , backgroundColor: '#d4af37'  }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          pr: 1,
        }}>
          <Box sx={{  display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ 
              width: 50, 
              height: 50, 
              borderRadius: 2,
              bgcolor: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #d4af37'
            }}>
              <ReceiptIcon sx={{ fontSize: 28, color: '#d4af37' }} />
            </Box>
            <Box >
              <Typography variant="h4" sx={{ fontWeight: '800', color: '#000' }}>
                {category ? 'Modifier le Pack' : 'Nouveau Pack'}
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                {category ? 'Mettez à jour les informations du pack' : 'Créez un nouveau pack d\'abonnement'}
              </Typography>
            </Box>
          </Box>
          <IconButton 
            onClick={onClose}
            sx={{
              color: '#000',
              '&:hover': {
                color: '#d4af37',
                bgcolor: 'rgba(212,175,55,0.1)'
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)', mx: 3 }} />
      
      <DialogContent sx={{ pt: 3 }}>
        {formError && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 3, 
              borderRadius: 2,
              bgcolor: '#000',
              color: '#fff',
              border: '2px solid #d4af37',
              '& .MuiAlert-icon': {
                color: '#d4af37'
              }
            }}
            onClose={() => setFormError('')}
          >
            {formError}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {/* Nom */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Nom du pack"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
                disabled={submitting}
                placeholder="Ex: Pack Familial, Pack Étudiant..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  },
                  '& .MuiInputLabel-root': {
                    color: '#000',
                    '&.Mui-focused': {
                      color: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            
            {/* Tarif HT */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Tarif HT (DT)"
                name="tarif"
                type="number"
                value={formData.tarif}
                onChange={handleChange}
                required
                disabled={submitting}
                inputProps={{ step: "0.01", min: 0 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EuroIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            
            {/* Durée */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Durée (mois)"
                name="durer_mois"
                type="number"
                value={formData.durer_mois}
                onChange={handleChange}
                required
                disabled={submitting}
                inputProps={{ min: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>

            {/* Nombre d'activités */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nombre d'activités"
                name="nombre_activiter"
                type="number"
                value={formData.nombre_activiter}
                onChange={handleChange}
                required
                disabled={submitting}
                inputProps={{ min: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FitnessCenterIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>

            {/* Nombre de séances */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nombre de séances"
                name="nombre_seances"
                type="number"
                value={formData.nombre_seances}
                onChange={handleChange}
                required
                disabled={submitting}
                inputProps={{ min: 0 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EventSeatIcon sx={{ color: '#000' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>

            {/* Nombre de personnes */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nombre de personnes"
                name="nombre_de_personne"
                type="number"
                value={formData.nombre_de_personne}
                onChange={handleChange}
                required
                disabled={submitting}
                inputProps={{ min: 1, max: 20 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PeopleIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>

            {/* Remise */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Remise (%)"
                name="remise"
                type="number"
                value={formData.remise}
                onChange={handleChange}
                required
                disabled={submitting}
                inputProps={{ step: "0.01", min: 0, max: 100 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PercentIcon sx={{ color: '#000' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>

            {/* Prix HT (calculé automatiquement) */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Prix HT (DT)"
                name="prix_ttc"
                type="number"
                value={formData.prix_ttc}
                disabled
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ReceiptIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '& .MuiInputBase-input': {
                      fontWeight: 'bold',
                      color: '#d4af37',
                      fontSize: '1.1rem'
                    }
                  }
                }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                <InfoIcon sx={{ fontSize: 14, color: '#666' }} />
                <Typography variant="caption" sx={{ color: '#666' }}>
                  Prix HT = Tarif HT - (Tarif HT × Remise %)
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      
      <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)', mx: 3 }} />
      
      <DialogActions sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.02)' }}>
        <Button 
          onClick={onClose} 
          disabled={submitting}
          variant="outlined"
          sx={{
            borderRadius: 2,
            borderColor: '#000',
            color: '#000',
            fontWeight: '600',
            px: 4,
            py: 1.2,
            '&:hover': {
              borderColor: '#333',
              bgcolor: 'rgba(0,0,0,0.05)'
            }
          }}
        >
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={submitting}
          startIcon={submitting ? <CircularProgress size={20} sx={{ color: '#000' }} /> : null}
          sx={{
            borderRadius: 2,
            bgcolor: '#d4af37',
            color: '#000',
            fontWeight: '700',
            px: 4,
            py: 1.2,
            border: '2px solid #000',
            '&:hover': {
              bgcolor: '#b8941f',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 20px rgba(212,175,55,0.4)'
            },
            '&:disabled': {
              bgcolor: '#e0e0e0',
              color: '#999',
              borderColor: '#ccc'
            },
            transition: 'all 0.3s'
          }}
        >
          {submitting ? 'Enregistrement...' : (category ? 'Modifier' : 'Créer le Pack')}
        </Button>
      </DialogActions>

      {/* Note informative */}
      <Box sx={{ 
        p: 2, 
        bgcolor: 'rgba(212,175,55,0.05)',
        borderTop: '1px solid rgba(212,175,55,0.2)'
      }}>
        <Typography variant="caption" sx={{ color: '#666', display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircleIcon sx={{ fontSize: 14, color: '#d4af37' }} />
          <span>Les packs simplifient la gestion des abonnements pour plusieurs personnes.</span>
        </Typography>
      </Box>
    </Dialog>
  );
};

export default ModalPackCategorie;