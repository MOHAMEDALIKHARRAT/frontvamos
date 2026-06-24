import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Grid,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Paper,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Fade,
  InputAdornment,
  Tooltip,
  Collapse
} from '@mui/material';
import {
  People as PeopleIcon,
  Class as ClassIcon,
  CalendarToday as CalendarIcon,
  Payment as PaymentIcon,
  Lock as LockIcon,
  Close as CloseIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from '@mui/icons-material';

// Options de type de paiement
const paymentTypes = [
  { value: 'espece', label: 'Espèce', color: 'success', icon: '💵' },
  { value: 'cheque', label: 'Chèque', color: 'info', icon: '' },
  { value: 'virement', label: 'Virement', color: 'primary', icon: '📤' },
  { value: 'carte', label: 'Carte', color: 'secondary', icon: '💳' },
];

// Étapes du processus
const steps = ['Vérification', 'Configuration', 'Paiement'];

// Composant pour les cartes de méthode de paiement
const PaymentMethodCard = ({ selected, onClick, children, method }) => (
  <Card 
    sx={{ 
      cursor: 'pointer',
      border: selected ? '2px solid primary.main' : '1px solid rgba(0, 0, 0, 0.12)',
      transition: 'all 0.3s ease',
      transform: selected ? 'scale(1.02)' : 'scale(1)',
      background: selected ? 'rgba(25, 118, 210, 0.08)' : 'white',
      '&:hover': {
        borderColor: 'primary.main',
        boxShadow: 2,
      },
    }}
    onClick={onClick}
  >
    {children}
  </Card>
);

const ModalEditAbonnement = ({ 
  open, 
  onClose, 
  abonnement,
  adherents, 
  cours, 
  onSuccess,
  API_BASE_URL
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    adherent_id: '',
    cours_id: '',
    groupe_id: '',
    date_debut: '',
    date_fin: '',
    durer_mois: '',
    nombre_activiter: '',
    nombre_de_personne: '',
    remise: '',
    prix_ttc: '',
    type_paiement: 'espece',
    avance_paiement: '',
    banque: '',
    numero_compte: '',
    details_paiement: '',
    pack_categorie_id: ''
  });

  const [groupes, setGroupes] = useState([]);
  const [packCategories, setPackCategories] = useState([]);
  const [packAdherents, setPackAdherents] = useState([]);
  const [adherentSelections, setAdherentSelections] = useState({});
  const [groupesByCours, setGroupesByCours] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    packInfo: true,
    adherents: true,
    period: true,
    payment: true
  });
  const token = localStorage.getItem('authToken');

  // Charger les données initiales
  useEffect(() => {
    if (open && abonnement) {
      const fetchData = async () => {
        setLoading(true);
        try {
          // Charger les packs catégories
          const packsResponse = await axios.get(`${API_BASE_URL}/pack_categories` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
          setPackCategories(packsResponse.data.data || []);

          // Charger les adhérents du pack si c'est un pack
          if (abonnement.pack_categorie_id) {
            try {
              const packAdherentsResponse = await axios.get(`${API_BASE_URL}/abnmts/pack/${abonnement.id}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
              const adherentsData = packAdherentsResponse.data.data?.adherents || [];
              setPackAdherents(adherentsData);

              // Mettre à jour les informations du pack avec les données de l'API
              if (packAdherentsResponse.data.data?.pack_info) {
                setSelectedPack(packAdherentsResponse.data.data.pack_info);
              }

              // Initialiser les sélections pour chaque adhérent
              const initialSelections = adherentsData.reduce((acc, adherent) => {
                acc[adherent.adherent_id] = {
                  cours_id: adherent.cours_id || '',
                  groupe_id: adherent.groupe_id || ''
                };
                return acc;
              }, {});
              setAdherentSelections(initialSelections);

              // Charger les groupes pour chaque cours unique
              const uniqueCoursIds = [...new Set(adherentsData.map(a => a.cours_id).filter(id => id))];
              const groupesPromises = uniqueCoursIds.map(coursId =>
                axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${coursId}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      })
              );
              
              const groupesResponses = await Promise.allSettled(groupesPromises);
              
              const newGroupesByCours = {};
              groupesResponses.forEach((response, index) => {
                const coursId = uniqueCoursIds[index];
                if (response.status === 'fulfilled') {
                  newGroupesByCours[coursId] = response.value.data.data || [];
                } else {
                  newGroupesByCours[coursId] = [];
                }
              });
              setGroupesByCours(newGroupesByCours);

            } catch (err) {
              console.error("Erreur lors du chargement des adhérents du pack:", err);
              setPackAdherents([]);
            }
          } else if (abonnement.cours_id) {
            // Charger les groupes pour un abonnement individuel
            const groupesResponse = await axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${abonnement.cours_id}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
            setGroupes(groupesResponse.data.data || []);
          }

          // Remplir le formulaire avec les données de l'abonnement
          setFormData({
            adherent_id: abonnement.adherent_id || '',
            cours_id: abonnement.cours_id || '',
            groupe_id: abonnement.groupe_id || '',
            date_debut: abonnement.date_debut || '',
            date_fin: abonnement.date_fin || '',
            durer_mois: abonnement.durer_mois?.toString() || '',
            nombre_activiter: abonnement.nombre_activiter?.toString() || '',
            nombre_de_personne: abonnement.nombre_de_personne?.toString() || '',
            remise: abonnement.remise?.toString() || '',
            prix_ttc: abonnement.prix_ttc?.toString() || '',
            type_paiement: abonnement.type_paiement || 'espece',
            avance_paiement: abonnement.avance_paiement?.toString() || '',
            banque: abonnement.banque || '',
            numero_compte: abonnement.numero_compte || '',
            details_paiement: abonnement.details_paiement || '',
            pack_categorie_id: abonnement.pack_categorie_id || ''
          });

          // Si nous n'avons pas encore chargé les infos du pack via l'API, utiliser les infos de base
          if (abonnement.pack_categorie_id && !selectedPack) {
            const pack = packsResponse.data.data.find(p => p.id === abonnement.pack_categorie_id);
            setSelectedPack(pack);
          }

        } catch (err) {
          console.error("Error loading data:", err);
          setError(err.response?.data?.message || "Erreur lors du chargement des données");
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }
  }, [open, abonnement, API_BASE_URL]);

  // Charger les groupes quand le cours change pour un abonnement individuel
  useEffect(() => {
    const fetchGroupes = async () => {
      if (formData.cours_id) {
        try {
          const response = await axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${formData.cours_id}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
          setGroupes(response.data.data || []);
        } catch (err) {
          console.error("Error loading groups:", err);
          setGroupes([]);
        }
      } else {
        setGroupes([]);
      }
    };

    if (!abonnement?.pack_categorie_id) {
      fetchGroupes();
    }
  }, [formData.cours_id, API_BASE_URL, abonnement?.pack_categorie_id]);

  // Charger les groupes quand le cours change pour un adhérent dans un pack
  const fetchGroupsForAdherent = async (coursId, adherentId) => {
    if (coursId && !groupesByCours[coursId]) {
      try {
        const response = await axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${coursId}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        setGroupesByCours(prev => ({
          ...prev,
          [coursId]: response.data.data || []
        }));
      } catch (err) {
        console.error(`Error loading groups for course ${coursId}:`, err);
        setGroupesByCours(prev => ({
          ...prev,
          [coursId]: []
        }));
      }
    }
  };

  const handleNext = () => {
    setError(null);
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setError(null);
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'type_paiement' && { 
        banque: '',
        numero_compte: '',
        avance_paiement: '' 
      }),
      ...(name === 'cours_id' && { 
        groupe_id: '' // Réinitialiser le groupe quand le cours change
      })
    }));
  };

  const handleAdherentCoursChange = (adherentId, coursId) => {
    setAdherentSelections(prev => ({
      ...prev,
      [adherentId]: {
        ...prev[adherentId],
        cours_id: coursId,
        groupe_id: '' // Réinitialiser le groupe quand le cours change
      }
    }));
    fetchGroupsForAdherent(coursId, adherentId);
  };

  const handleAdherentGroupeChange = (adherentId, groupeId) => {
    setAdherentSelections(prev => ({
      ...prev,
      [adherentId]: {
        ...prev[adherentId],
        groupe_id: groupeId
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // Validation spécifique pour virement
      if (formData.type_paiement === 'virement' && (!formData.banque || !formData.numero_compte)) {
        throw new Error('Pour un virement, la banque et le numéro de compte sont obligatoires');
      }

      let payload;

      if (abonnement.pack_categorie_id) {
        // Pour les packs: envoyer uniquement les infos de paiement et les sélections
        payload = {
          adherent_ids: packAdherents.map(a => a.adherent_id),
          type_paiement: formData.type_paiement,
          avance_paiement: formData.avance_paiement ? parseFloat(formData.avance_paiement) : 0,
          banque: formData.banque || null,
          numero_compte: formData.numero_compte || null,
          details_paiement: formData.details_paiement || null,
          adherent_selections: {}
        };

        // Ajouter les sélections individuelles pour chaque adhérent
        for (const adherentId of Object.keys(adherentSelections)) {
          payload.adherent_selections[adherentId] = {
            ecole_id: parseInt(adherentSelections[adherentId].cours_id),
            groupe_id: adherentSelections[adherentId].groupe_id ? parseInt(adherentSelections[adherentId].groupe_id) : null
          };
        }
      } else {
        // Pour les abonnements individuels: envoyer uniquement les infos de paiement et les sélections
        payload = {
          adherent_ids: [parseInt(formData.adherent_id)],
          type_paiement: formData.type_paiement,
          avance_paiement: formData.avance_paiement ? parseFloat(formData.avance_paiement) : 0,
          banque: formData.banque || null,
          numero_compte: formData.numero_compte || null,
          details_paiement: formData.details_paiement || null,
          adherent_selections: {}
        };

        // Ajouter la sélection pour l'adhérent individuel
        payload.adherent_selections[formData.adherent_id] = {
          ecole_id: formData.cours_id ? parseInt(formData.cours_id) : null,
          groupe_id: formData.groupe_id ? parseInt(formData.groupe_id) : null
        };
      }

      await axios.put(`${API_BASE_URL}/abnmts/${abonnement.id}`, payload , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Erreur lors de la mise à jour de l'abonnement");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setError(null);
    setFormData({
      adherent_id: '',
      cours_id: '',
      groupe_id: '',
      date_debut: '',
      date_fin: '',
      durer_mois: '',
      nombre_activiter: '',
      nombre_de_personne: '',
      remise: '',
      prix_ttc: '',
      type_paiement: 'espece',
      avance_paiement: '',
      banque: '',
      numero_compte: '',
      details_paiement: '',
      pack_categorie_id: ''
    });
    setPackAdherents([]);
    setAdherentSelections({});
    setGroupesByCours({});
    setSelectedPack(null);
    setActiveStep(0);
    onClose();
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  if (loading) {
    return (
      <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
        <DialogContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
          <CircularProgress />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ 
        textAlign: 'center', 
        background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', 
        color: 'white', 
        py: 2,
        position: 'relative'
      }}>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: 'white',
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
          Modifier l'Abonnement
        </Typography>
        <Stepper activeStep={activeStep} sx={{ mt: 2, px: 2 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </DialogTitle>
      
      <DialogContent sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {/* ÉTAPE 1: VÉRIFICATION DES INFORMATIONS */}
          {activeStep === 0 && (
            <Fade in={activeStep === 0}>
              <Box>
                {/* AFFICHAGE DES INFORMATIONS DU PACK SI C'EST UN PACK */}
                {selectedPack && (
                  <Paper elevation={2} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                        <LockIcon sx={{ mr: 1 }} /> Informations du Pack
                      </Typography>
                      <IconButton size="small" onClick={() => toggleSection('packInfo')}>
                        {expandedSections.packInfo ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                    </Box>
                    <Collapse in={expandedSections.packInfo}>
                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Typography variant="subtitle1" color="primary" fontWeight="bold">
                            {selectedPack.nom}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2">
                            <strong>Prix:</strong> {selectedPack.prix_ttc} DT
                          </Typography>
                          <Typography variant="body2">
                            <strong>Durée:</strong> {selectedPack.durer_mois} mois
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography variant="body2">
                            <strong>Activités incluses:</strong> {selectedPack.nombre_activiter}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Personnes max:</strong> {selectedPack.nombre_de_personne}
                          </Typography>
                          <Typography variant="body2">
                            <strong>Remise:</strong> {selectedPack.remise}%
                          </Typography>
                        </Grid>
                      </Grid>
                    </Collapse>
                  </Paper>
                )}

                {/* AFFICHAGE DES ADHÉRENTS DU PACK SI C'EST UN PACK */}
                {packAdherents.length > 0 && (
                  <Paper elevation={2} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                        <PeopleIcon sx={{ mr: 1 }} /> Adhérents du pack ({packAdherents.length})
                      </Typography>
                      <IconButton size="small" onClick={() => toggleSection('adherents')}>
                        {expandedSections.adherents ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                    </Box>
                    <Collapse in={expandedSections.adherents}>
                      <List>
                        {packAdherents.map((adherent, index) => (
                          <ListItem key={index} sx={{ py: 1, alignItems: 'flex-start' }}>
                            <ListItemAvatar>
                              <Avatar sx={{ bgcolor: 'primary.main' }}>
                                {adherent.adherent_nom?.charAt(0)}{adherent.adherent_prenom?.charAt(0)}
                              </Avatar>
                            </ListItemAvatar>
                            <Box sx={{ flex: 1 }}>
                              <ListItemText 
                                primary={`${adherent.adherent_nom} ${adherent.adherent_prenom}`}
                              />
                              <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={12} md={6}>
                                  <FormControl fullWidth size="small">
                                    <InputLabel>Cours *</InputLabel>
                                    <Select
                                      value={adherentSelections[adherent.adherent_id]?.cours_id || ''}
                                      onChange={(e) => handleAdherentCoursChange(adherent.adherent_id, e.target.value)}
                                      label="Cours"
                                      required
                                    >
                                      <MenuItem value="">Aucun cours</MenuItem>
                                      {cours.map(cour => (
                                        <MenuItem key={cour.id} value={cour.id}>
                                          {cour.nom}
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                </Grid>
                              </Grid>
                            </Box>
                          </ListItem>
                        ))}
                      </List>
                    </Collapse>
                  </Paper>
                )}

                {/* SECTION ADHÉRENT (uniquement pour les abonnements individuels) */}
                {!selectedPack && (
                  <Paper elevation={2} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
                    <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                      <PeopleIcon sx={{ mr: 1 }} /> Adhérent
                    </Typography>
                    <FormControl fullWidth>
                      <InputLabel>Adhérent *</InputLabel>
                      <Select
                        name="adherent_id"
                        value={formData.adherent_id}
                        onChange={handleChange}
                        label="Adhérent *"
                        required
                      >
                        {adherents.map(adherent => (
                          <MenuItem key={adherent.id} value={adherent.id}>
                            {adherent.nom} {adherent.prenom}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Paper>
                )}

                {/* SECTION PÉRIODE ET TARIFICATION (Lecture seule) */}
                <Paper elevation={2} sx={{ p: 2, mb: 3, borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                      <CalendarIcon sx={{ mr: 1 }} /> Période et Tarification
                    </Typography>
                    <IconButton size="small" onClick={() => toggleSection('period')}>
                      {expandedSections.period ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Box>
                  <Collapse in={expandedSections.period}>
                    <Alert severity="info" sx={{ mb: 2 }}>
                      Ces informations ne peuvent pas être modifiées après la création de l'abonnement.
                    </Alert>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Date de début"
                          type="date"
                          name="date_debut"
                          value={formData.date_debut}
                          InputLabelProps={{ shrink: true }}
                          disabled
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Date de fin"
                          type="date"
                          name="date_fin"
                          value={formData.date_fin}
                          InputLabelProps={{ shrink: true }}
                          disabled
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Durée (mois)"
                          type="number"
                          name="durer_mois"
                          value={formData.durer_mois}
                          inputProps={{ min: 1 }}
                          disabled
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Nombre d'activités"
                          type="number"
                          name="nombre_activiter"
                          value={formData.nombre_activiter}
                          inputProps={{ min: 1 }}
                          disabled
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={4}>
                        <TextField
                          fullWidth
                          label="Nombre de personnes"
                          type="number"
                          name="nombre_de_personne"
                          value={formData.nombre_de_personne}
                          inputProps={{ min: 1 }}
                          disabled
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Remise (%)"
                          type="number"
                          name="remise"
                          value={formData.remise}
                          inputProps={{ min: 0, max: 100 }}
                          disabled
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Prix HT"
                          type="number"
                          name="prix_ttc"
                          value={formData.prix_ttc}
                          inputProps={{ step: "0.01", min: 0 }}
                          disabled
                          InputProps={{
                            startAdornment: <InputAdornment position="start">DT</InputAdornment>,
                          }}
                          sx={{
                            '& .MuiInputBase-input': {
                              color: 'text.secondary',
                              backgroundColor: 'action.disabledBackground'
                            }
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Collapse>
                </Paper>
              </Box>
            </Fade>
          )}

          {/* ÉTAPE 2: CONFIGURATION DES COURS ET GROUPES */}
          {activeStep === 1 && (
            <Fade in={activeStep === 1}>
              <Box>
                {packAdherents.length > 0 ? (
                  <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <PeopleIcon sx={{ mr: 1 }} /> Configuration des cours pour les adhérents
                    </Typography>
                    <List>
                      {packAdherents.map((adherent, index) => (
                        <ListItem key={index} sx={{ py: 2, borderBottom: index < packAdherents.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                              {adherent.adherent_nom?.charAt(0)}{adherent.adherent_prenom?.charAt(0)}
                            </Avatar>
                          </ListItemAvatar>
                          <Box sx={{ flex: 1 }}>
                            <ListItemText 
                              primary={`${adherent.adherent_nom} ${adherent.adherent_prenom}`}
                              secondary={`ID: ${adherent.adherent_id}`}
                            />
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                              <Grid item xs={12} md={6}>
                                <FormControl fullWidth size="small">
                                  <InputLabel>Cours *</InputLabel>
                                  <Select
                                    value={adherentSelections[adherent.adherent_id]?.cours_id || ''}
                                    onChange={(e) => handleAdherentCoursChange(adherent.adherent_id, e.target.value)}
                                    label="Cours"
                                    required
                                  >
                                    <MenuItem value="">Sélectionner un cours</MenuItem>
                                    {cours.map(cour => (
                                      <MenuItem key={cour.id} value={cour.id}>
                                        {cour.nom}
                                      </MenuItem>
                                    ))}
                                  </Select>
                                </FormControl>
                              </Grid>
                            </Grid>
                          </Box>
                        </ListItem>
                      ))}
                    </List>
                  </Paper>
                ) : (
                  <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                      <ClassIcon sx={{ mr: 1 }} /> Configuration du cours
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth>
                          <InputLabel>Cours *</InputLabel>
                          <Select
                            name="cours_id"
                            value={formData.cours_id}
                            onChange={handleChange}
                            label="Cours *"
                          >
                            <MenuItem value="">Sélectionner un cours</MenuItem>
                            {cours.map(cour => (
                              <MenuItem key={cour.id} value={cour.id}>
                                {cour.nom}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <FormControl fullWidth disabled={!formData.cours_id}>
                          <InputLabel>Groupe</InputLabel>
                          <Select
                            name="groupe_id"
                            value={formData.groupe_id}
                            onChange={handleChange}
                            label="Groupe"
                          >
                            <MenuItem value="">Aucun groupe</MenuItem>
                            {groupes.map(groupe => (
                              <MenuItem key={groupe.id} value={groupe.id}>
                                {groupe.nom}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Paper>
                )}
              </Box>
            </Fade>
          )}

          {/* ÉTAPE 3: PAIEMENT */}
          {activeStep === 2 && (
            <Fade in={activeStep === 2}>
              <Box>
                <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
                      <PaymentIcon sx={{ mr: 1 }} /> Informations de paiement
                    </Typography>
                    <IconButton size="small" onClick={() => toggleSection('payment')}>
                      {expandedSections.payment ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Box>
                  <Collapse in={expandedSections.payment}>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Typography variant="subtitle2" gutterBottom>
                          Méthode de paiement *
                        </Typography>
                        <Grid container spacing={2}>
                          {paymentTypes.map((type) => (
                            <Grid item xs={6} sm={3} key={type.value}>
                              <PaymentMethodCard 
                                selected={formData.type_paiement === type.value}
                                onClick={() => setFormData({...formData, type_paiement: type.value})}
                                method={type}
                              >
                                <CardContent sx={{ textAlign: 'center', py: 2 }}>
                                  <Typography variant="h5" sx={{ mb: 1 }}>
                                    {type.icon}
                                  </Typography>
                                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                    {type.label}
                                  </Typography>
                                </CardContent>
                              </PaymentMethodCard>
                            </Grid>
                          ))}
                        </Grid>
                      </Grid>

                      {formData.type_paiement === 'espece' && (
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth
                            label="Avance paiement"
                            type="number"
                            name="avance_paiement"
                            value={formData.avance_paiement}
                            onChange={handleChange}
                            inputProps={{ min: 0, step: "0.01" }}
                            helperText="Laissez vide si paiement complet"
                            InputProps={{
                              startAdornment: <InputAdornment position="start">DT</InputAdornment>,
                            }}
                          />
                        </Grid>
                      )}

                      {(formData.type_paiement === 'cheque' || formData.type_paiement === 'virement') && (
                        <>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Banque"
                              name="banque"
                              value={formData.banque}
                              onChange={handleChange}
                              required={formData.type_paiement === 'virement'}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Numéro de compte"
                              name="numero_compte"
                              value={formData.numero_compte}
                              onChange={handleChange}
                              required={formData.type_paiement === 'virement'}
                            />
                          </Grid>
                        </>
                      )}

                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          label="Détails supplémentaires"
                          name="details_paiement"
                          value={formData.details_paiement}
                          onChange={handleChange}
                          multiline
                          rows={3}
                          placeholder="Notes ou informations supplémentaires sur le paiement..."
                        />
                      </Grid>
                    </Grid>
                  </Collapse>
                </Paper>

                {/* Récapitulatif */}
                <Paper sx={{ p: 2, backgroundColor: 'grey.50', borderRadius: 2 }}>
                  <Typography variant="subtitle1" gutterBottom fontWeight="bold">
                    Récapitulatif des modifications
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={6}>
                      <Typography variant="body2">Type:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="500">
                        {selectedPack ? "Pack" : "Abonnement individuel"}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">Adhérents concernés:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="500">
                        {packAdherents.length > 0 ? packAdherents.length : 1}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2">Méthode de paiement:</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" fontWeight="500">
                        {paymentTypes.find(t => t.value === formData.type_paiement)?.label}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Box>
            </Fade>
          )}
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, justifyContent: 'space-between' }}>
        <Button 
          onClick={handleBack} 
          disabled={activeStep === 0 || submitting}
          startIcon={<ArrowBackIcon />}
        >
          Retour
        </Button>
        
        <Box>
          <Button onClick={handleClose} color="inherit" sx={{ mr: 2 }}>
            Annuler
          </Button>
          {activeStep === steps.length - 1 ? (
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              onClick={handleSubmit}
              startIcon={submitting ? <CircularProgress size={20} /> : null}
            >
              {submitting ? 'Mise à jour...' : 'Confirmer les modifications'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={<ArrowForwardIcon />}
            >
              Suivant
            </Button>
          )}
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ModalEditAbonnement;