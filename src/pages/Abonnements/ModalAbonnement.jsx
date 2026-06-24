import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  Button,
  CircularProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Fade,
  Paper,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Close as CloseIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

// Import des composants
import SelectionAdherents from './modalAbonnement/SelectionAdherents';
import ChoixPack from './modalAbonnement/ChoixPack';
import SelectedAdherentsList from './modalAbonnement/SelectedAdherentsList';
import ConfigurationAbonnement from './modalAbonnement/ConfigurationAbonnement';
import PaiementAbonnement from './modalAbonnement/PaiementAbonnement';
import ConfirmationAbonnement from './modalAbonnement/ConfirmationAbonnement';

// Options de type de paiement
const paymentTypes = [
  { value: 'espece', label: 'Espèce', color: 'success', icon: '💵' },
  { value: 'cheque', label: 'Chèque', color: 'info', icon: '' },
  { value: 'virement', label: 'Virement', color: 'primary', icon: '📤' },
  { value: 'carte', label: 'TPE', color: 'secondary', icon: '💳' },
];



// Étapes du processus (sans impression)
const steps = ['Sélection', 'Configuration', 'Paiement', 'Confirmation'];

const ModalAbonnement = ({
  open,
  onClose,
  adherents,
  cours,
  adherentIdFromUrl,
  onSuccess
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    adherent_ids: adherentIdFromUrl ? [adherentIdFromUrl] : [],
    date_debut: new Date().toISOString().split('T')[0],
    date_fin: '',
    durer_mois: '',
    nombre_activiter: '',
    nombre_de_personne: '1',
    remise: '',
    remise_montant: '',
    prix_ttc: '',
    type_paiement: 'espece',
    avance_paiement: '',
    banque: '',
    numero_compte: '',
    details_paiement: '',
    pack_categorie_id: '',
    nom: '',
    date_dechiance: ''
  });
  const token = localStorage.getItem('authToken');
  const [groupesByCours, setGroupesByCours] = useState({});
  const [packCategories, setPackCategories] = useState([]);
  const [loadingPacks, setLoadingPacks] = useState(false);
  const [loadingGroupes, setLoadingGroupes] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [maxAdherents, setMaxAdherents] = useState(1);
  const [adherentSelections, setAdherentSelections] = useState({});
  const [success, setSuccess] = useState(false);
  const [smsStatus, setSmsStatus] = useState({
    sending: false,
    results: []
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

  const getPricing = (data) => {
    const baseValue = parseFloat(data.prix_ttc);
    const basePrice = Number.isFinite(baseValue) ? baseValue : 0;
    const percentValue = parseFloat(data.remise);
    const amountValue = parseFloat(data.remise_montant);
    const remisePercentInput = Number.isFinite(percentValue) ? percentValue : 0;
    const remiseMontantInput = Number.isFinite(amountValue) ? amountValue : 0;

    if (remiseMontantInput > 0) {
      const cappedMontant = Math.min(remiseMontantInput, basePrice);
      const computedPercent = basePrice > 0 ? (cappedMontant / basePrice) * 100 : 0;
      return {
        basePrice: roundCurrency(basePrice),
        remisePercent: roundCurrency(Math.min(computedPercent, 100)),
        remiseMontant: roundCurrency(cappedMontant),
        finalPrice: roundCurrency(Math.max(basePrice - cappedMontant, 0))
      };
    }

    if (remisePercentInput > 0) {
      const cappedPercent = Math.min(remisePercentInput, 100);
      const computedMontant = basePrice * (cappedPercent / 100);
      return {
        basePrice: roundCurrency(basePrice),
        remisePercent: roundCurrency(cappedPercent),
        remiseMontant: roundCurrency(computedMontant),
        finalPrice: roundCurrency(Math.max(basePrice - computedMontant, 0))
      };
    }

    return {
      basePrice: roundCurrency(basePrice),
      remisePercent: 0,
      remiseMontant: 0,
      finalPrice: roundCurrency(basePrice)
    };
  };

  // Fonction pour envoyer les SMS après création d'abonnement - VERSION BACKEND
  const sendSubscriptionSMS = async (adherentIds, abonnementDetails) => {
    setSmsStatus({ sending: true, results: [] });

    try {
      // Préparer les données des adhérents
      const adherentsData = adherentIds.map(adherentId => {
        const adherent = adherents.find(a => a.id.toString() === adherentId.toString());
        return {
          nom: adherent.nom,
          prenom: adherent.prenom,
          phone: adherent.phone,
          phone2: adherent.phone2
        };
      });

      // Appeler l'API backend pour envoyer les SMS
      const response = await axios.post(`${API_BASE_URL}/sms/send-subscription-sms`, {
        adherents: adherentsData,
        abonnementDetails: abonnementDetails
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const results = response.data.results || [];

      setSmsStatus({ sending: false, results });
      return results;

    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi des SMS via backend:', error);

      // Fallback: créer des résultats d'erreur
      const errorResults = adherentIds.map(adherentId => {
        const adherent = adherents.find(a => a.id.toString() === adherentId.toString());
        return {
          adherent: `${adherent.prenom} ${adherent.nom}`,
          phone: adherent.phone || adherent.phone2,
          success: false,
          error: error.message
        };
      });

      setSmsStatus({ sending: false, results: errorResults });
      return errorResults;
    }
  };

  // Charger les packs catégories
  useEffect(() => {
    const fetchPackCategories = async () => {
      setLoadingPacks(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/pack_categories`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setPackCategories(response.data.data || []);
      } catch (err) {
        console.error("Error loading pack categories:", err);
        setPackCategories([]);
      } finally {
        setLoadingPacks(false);
      }
    };

    if (open) {
      fetchPackCategories();
    }
  }, [open, API_BASE_URL]);

  // Load groups when a course is selected for any adherent
  useEffect(() => {
    const fetchGroupsForCourses = async () => {
      const courseIdsToLoad = [...new Set(
        Object.values(adherentSelections)
          .flatMap(selection => selection.cours?.map(c => c.cours_id) || [])
          .filter(coursId => coursId && !groupesByCours[coursId] && !loadingGroupes[coursId])
      )];

      if (courseIdsToLoad.length === 0) return;

      setLoadingGroupes(prev => ({
        ...prev,
        ...courseIdsToLoad.reduce((acc, coursId) => {
          acc[coursId] = true;
          return acc;
        }, {})
      }));

      try {
        const groupsPromises = courseIdsToLoad.map(coursId =>
          axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${coursId}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          })
        );

        const groupsResponses = await Promise.allSettled(groupsPromises);

        const newGroupesByCours = { ...groupesByCours };

        groupsResponses.forEach((response, index) => {
          const coursId = courseIdsToLoad[index];
          if (response.status === 'fulfilled') {
            newGroupesByCours[coursId] = response.value.data.data || [];
          } else {
            console.error(`Error loading groups for course ${coursId}:`, response.reason);
            newGroupesByCours[coursId] = [];
          }
        });

        setGroupesByCours(newGroupesByCours);
      } catch (err) {
        console.error("Error loading groups:", err);
      } finally {
        setLoadingGroupes(prev => {
          const newLoading = { ...prev };
          courseIdsToLoad.forEach(coursId => {
            delete newLoading[coursId];
          });
          return newLoading;
        });
      }
    };

    fetchGroupsForCourses();
  }, [adherentSelections, API_BASE_URL, groupesByCours, loadingGroupes]);

  // Set adherent if coming from AddAdherent
  useEffect(() => {
    if (adherentIdFromUrl && adherents.length > 0) {
      const adherentExists = adherents.some(a => a.id.toString() === adherentIdFromUrl);
      if (adherentExists) {
        setFormData(prev => ({
          ...prev,
          adherent_ids: [adherentIdFromUrl]
        }));

        const nombreActiviter = parseInt(prev.nombre_activiter) || 1;
        setAdherentSelections(prevSelections => ({
          ...prevSelections,
          [adherentIdFromUrl]: {
            cours: Array(nombreActiviter).fill().map(() => ({}))
          }
        }));
      }
    }
  }, [adherentIdFromUrl, adherents]);

  // Calculer la date de fin automatiquement
  useEffect(() => {
    if (formData.pack_categorie_id && formData.date_debut && formData.durer_mois) {
      const startDate = new Date(formData.date_debut);
      const endDate = new Date(startDate);
      endDate.setMonth(startDate.getMonth() + parseInt(formData.durer_mois));
      endDate.setDate(endDate.getDate() - 1);

      const formattedEndDate = endDate.toISOString().split('T')[0];
      setFormData(prev => ({
        ...prev,
        date_fin: formattedEndDate
      }));
    }
  }, [formData.date_debut, formData.durer_mois, formData.pack_categorie_id]);

  // Gérer le nombre maximum d'adhérents
  useEffect(() => {
    if (!formData.pack_categorie_id) {
      setMaxAdherents(parseInt(formData.nombre_de_personne) || 1);
    }
  }, [formData.nombre_de_personne, formData.pack_categorie_id]);

  const handleNext = () => {
    if (activeStep === 0) {
      if (formData.adherent_ids.length === 0) {
        setError("Veuillez sélectionner au moins un adhérent");
        return;
      }
    } else if (activeStep === 1) {
      if (!formData.date_debut || !formData.durer_mois || !formData.nombre_activiter ||
        !formData.nombre_de_personne || !formData.prix_ttc) {
        setError("Veuillez remplir tous les champs obligatoires");
        return;
      }
      // Dans la fonction handleNext du ModalAbonnement, remplacez la partie validation de l'étape 2 par :
    } else if (activeStep === 2) {
      // Aucune validation pour les champs de paiement - tous sont optionnels
      // Pour tous les types de paiement (chèque, carte, virement), les champs sont facultatifs
      // Aucune validation nécessaire
    }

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
      ...(name === 'remise' && value !== '' && { remise_montant: '' }),
      ...(name === 'remise_montant' && value !== '' && { remise: '' }),
      ...(name === 'type_paiement' && {
        banque: '',
        numero_compte: '',
        avance_paiement: '',
        nom: '',
        date_dechiance: ''
      })
    }));
  };

  const handleAdherentSelect = (adherentId) => {
    setFormData(prev => {
      const newAdherentIds = [...prev.adherent_ids];
      const index = newAdherentIds.indexOf(adherentId);

      if (index > -1) {
        newAdherentIds.splice(index, 1);
        setAdherentSelections(prevSelections => {
          const newSelections = { ...prevSelections };
          delete newSelections[adherentId];
          return newSelections;
        });
      } else {
        if (newAdherentIds.length < maxAdherents) {
          newAdherentIds.push(adherentId);
          const nombreActiviter = parseInt(formData.nombre_activiter) || 1;
          setAdherentSelections(prevSelections => ({
            ...prevSelections,
            [adherentId]: {
              cours: Array(nombreActiviter).fill().map(() => ({}))
            }
          }));
        }
      }

      return {
        ...prev,
        adherent_ids: newAdherentIds
      };
    });
  };

  const handleAdherentCoursChange = (adherentId, coursIndex, coursId) => {
    setAdherentSelections(prev => ({
      ...prev,
      [adherentId]: {
        ...prev[adherentId],
        cours: prev[adherentId].cours.map((cours, index) =>
          index === coursIndex ? { ...cours, cours_id: coursId, groupe_id: '' } : cours
        )
      }
    }));
  };

  const handleAdherentGroupeChange = (adherentId, coursIndex, groupeId) => {
    setAdherentSelections(prev => ({
      ...prev,
      [adherentId]: {
        ...prev[adherentId],
        cours: prev[adherentId].cours.map((cours, index) =>
          index === coursIndex ? { ...cours, groupe_id: groupeId } : cours
        )
      }
    }));
  };

  const handleAddCours = (adherentId) => {
    setAdherentSelections(prev => ({
      ...prev,
      [adherentId]: {
        ...prev[adherentId],
        cours: [...prev[adherentId].cours, {}]
      }
    }));
  };

  const handleRemoveCours = (adherentId, coursIndex) => {
    setAdherentSelections(prev => ({
      ...prev,
      [adherentId]: {
        ...prev[adherentId],
        cours: prev[adherentId].cours.filter((_, index) => index !== coursIndex)
      }
    }));
  };

  const handlePackSelect = (packId) => {
    if (packId) {
      const selectedPack = packCategories.find(pack => pack.id === packId);
      if (selectedPack) {
        setFormData(prev => ({
          ...prev,
          pack_categorie_id: packId,
          durer_mois: selectedPack.durer_mois.toString(),
          nombre_activiter: selectedPack.nombre_activiter.toString(),
          nombre_de_personne: selectedPack.nombre_de_personne.toString(),
          remise: selectedPack.remise.toString(),
          remise_montant: '',
          prix_ttc: selectedPack.prix_ttc.toString()
        }));

        setMaxAdherents(selectedPack.nombre_de_personne);

        setAdherentSelections(prevSelections => {
          const newSelections = { ...prevSelections };
          Object.keys(newSelections).forEach(adherentId => {
            newSelections[adherentId] = {
              cours: Array(selectedPack.nombre_activiter).fill().map(() => ({}))
            };
          });
          return newSelections;
        });

        if (prev.adherent_ids.length > selectedPack.nombre_de_personne) {
          const newAdherentIds = prev.adherent_ids.slice(0, selectedPack.nombre_de_personne);
          setFormData(prev => ({
            ...prev,
            adherent_ids: newAdherentIds
          }));

          setAdherentSelections(prevSelections => {
            const newSelections = { ...prevSelections };
            prev.adherent_ids.slice(selectedPack.nombre_de_personne).forEach(id => {
              delete newSelections[id];
            });
            return newSelections;
          });
        }
      }
    } else {
      setFormData(prev => ({
        ...prev,
        pack_categorie_id: '',
        nombre_de_personne: '1',
        durer_mois: prev.durer_mois || '',
        nombre_activiter: prev.nombre_activiter || '',
        remise: prev.remise || '',
        remise_montant: prev.remise_montant || '',
        prix_ttc: prev.prix_ttc || ''
      }));
      setMaxAdherents(1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (formData.adherent_ids.length === 0 || !formData.date_debut ||
        !formData.date_fin || !formData.durer_mois || !formData.nombre_activiter ||
        !formData.nombre_de_personne || !formData.prix_ttc || !formData.type_paiement) {
        throw new Error("Tous les champs obligatoires doivent être remplis");
      }

      const pricing = getPricing(formData);
      const payload = {
        adherent_ids: formData.adherent_ids,
        date_debut: formData.date_debut,
        date_fin: formData.date_fin,
        durer_mois: parseInt(formData.durer_mois),
        nombre_activiter: parseInt(formData.nombre_activiter),
        nombre_de_personne: parseInt(formData.nombre_de_personne),
        prix_ttc: pricing.finalPrice,
        remise: pricing.remisePercent,
        type_paiement: formData.type_paiement,
        avance_paiement: formData.avance_paiement ? parseFloat(formData.avance_paiement) : 0,
        banque: formData.banque || null,
        numero_compte: formData.numero_compte || null,
        details_paiement: formData.details_paiement || null,
        pack_categorie_id: formData.pack_categorie_id || null,
        nom: formData.nom || null,
        date_dechiance: formData.date_dechiance || null,
        adherent_selections: {}
      };

      for (const adherentId of formData.adherent_ids) {
        const selection = adherentSelections[adherentId];
        payload.adherent_selections[adherentId] = {
          ecoles: selection.cours.map(cours => ({
            ecole_id: cours.cours_id,
            groupe_id: cours.groupe_id || null
          }))
        };
      }

      // 1. Créer l'abonnement
      const response = await axios.post(`${API_BASE_URL}/abnmts`, payload, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Récupérer l'ID de l'abonnement créé
      const abonnementId = response.data?.data?.id;

      // 2. Envoyer les SMS après création réussie
      const avancePaiement = formData.avance_paiement ? parseFloat(formData.avance_paiement) : 0;
      const resteAPayer = pricing.finalPrice - avancePaiement;

      const smsResults = await sendSubscriptionSMS(formData.adherent_ids, {
        date_debut: formData.date_debut,
        date_fin: formData.date_fin,
        prix_ttc: pricing.finalPrice,
        avance_paiement: avancePaiement,
        reste_a_payer: resteAPayer,
        abonnement_id: Array.isArray(abonnementId) ? abonnementId[0] : abonnementId
      });

      // 3. Afficher les résultats des SMS
      const successfulSMS = smsResults.filter(result => result.success);
      const failedSMS = smsResults.filter(result => !result.success);


      // 4. Afficher un message à l'utilisateur
      let successMessage = "Abonnement créé avec succès !";
      if (successfulSMS.length > 0) {
        successMessage += ` ${successfulSMS.length} SMS envoyés.`;
      }
      if (failedSMS.length > 0) {
        successMessage += ` ${failedSMS.length} SMS en échec.`;
      }

      setSuccess(successMessage);

      // 5. Appeler le callback de succès si fourni
      if (onSuccess) {
        onSuccess(response.data, smsResults);
      }

      // 6. Fermer la modale après un délai
      setTimeout(() => {
        handleClose();
        window.location.reload();
      }, 3000);

    } catch (err) {
      setError(err.response?.data?.message || err.message || "Erreur lors de la création de l'abonnement");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setError(null);
    setAdherentSelections({});
    setGroupesByCours({});
    setActiveStep(0);
    setSuccess(false);
    setSmsStatus({ sending: false, results: [] });
    onClose();
  };

  const selectedPack = formData.pack_categorie_id
    ? packCategories.find(pack => pack.id === formData.pack_categorie_id)
    : null;

  const pricing = getPricing(formData);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 2,
          background: '#ffffff',
          border: '2px solid #000000',
        }
      }}
    >
      <DialogTitle sx={{
        textAlign: 'center',
        background: '#d4af37',
        color: '#000000',
        py: 3,
        position: 'relative',
        borderBottom: '3px solid #000000',
      }}>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 16,
            top: 16,
            color: '#000000',
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.2)',
            }
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography variant="h4" component="h2" sx={{ fontWeight: 700, mb: 1, color: '#000000' }}>
          Nouvel Abonnement
        </Typography>
        <Typography variant="subtitle1" sx={{ color: '#000000', opacity: 0.9 }}>
          Création d'un nouvel abonnement en {steps.length} étapes
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mt: 3, px: 2, '& .MuiStepLabel-label': { color: '#000000' } }}>
          {steps.map((label, index) => (
            <Step key={label}>
              <StepLabel
                StepIconProps={{
                  sx: {
                    color: 'rgba(0,0,0,0.3)',
                    '&.Mui-completed, &.Mui-active': {
                      color: '#000000'
                    }
                  }
                }}
              >
                {isMobile ? `${index + 1}` : label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>
      </DialogTitle>

      <DialogContent sx={{ p: 0, mt: 2 }}>
        {error && (
          <Alert
            severity="error"
            sx={{
              mx: 3,
              mt: 2,
              mb: 2,
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
            onClose={() => setError(null)}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{
              mx: 3,
              mt: 2,
              mb: 2,
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          >
            {success}
            {smsStatus.results.length > 0 && (
              <Box sx={{ mt: 1, fontSize: '0.9em' }}>
                <strong>Détails SMS:</strong>
                <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                  {smsStatus.results.map((result, index) => (
                    <li key={index}>
                      {result.adherent} ({result.phone}):
                      {result.success ? ' ✅' : ' ❌'}
                    </li>
                  ))}
                </ul>
              </Box>
            )}
          </Alert>
        )}

        {smsStatus.sending && (
          <Alert
            severity="info"
            sx={{
              mx: 3,
              mt: 2,
              mb: 2,
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} sx={{ color: '#000000' }} />
              <span>Envoi des SMS en cours...</span>
            </Box>
            {smsStatus.results.length > 0 && (
              <Box sx={{ mt: 1, fontSize: '0.9em' }}>
                {smsStatus.results.filter(r => r.success).length} SMS envoyés sur {smsStatus.results.length}
              </Box>
            )}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
          {/* ÉTAPE 1: SÉLECTION DES ADHÉRENTS ET COURS */}
          {activeStep === 0 && (
            <Fade in={activeStep === 0}>
              <Box>
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    mb: 3,
                    background: 'white',
                    borderRadius: 3,
                    border: '2px solid',
                    borderColor: '#000000',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                >
                  <ChoixPack
                    packCategories={packCategories}
                    selectedPackId={formData.pack_categorie_id}
                    loadingPacks={loadingPacks}
                    onPackSelect={handlePackSelect}
                  />
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    background: 'white',
                    borderRadius: 3,
                    border: '2px solid',
                    borderColor: '#000000',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                >
                  <SelectionAdherents
                    adherents={adherents}
                    selectedAdherentIds={formData.adherent_ids}
                    maxAdherents={maxAdherents}
                    nombreActiviter={parseInt(formData.nombre_activiter) || 1}
                    onAdherentSelect={handleAdherentSelect}
                  >
                    <SelectedAdherentsList
                      adherentIds={formData.adherent_ids}
                      adherents={adherents}
                      adherentSelections={adherentSelections}
                      groupesByCours={groupesByCours}
                      cours={cours}
                      nombreActiviter={parseInt(formData.nombre_activiter) || 1}
                      onRemove={handleAdherentSelect}
                      onCoursChange={handleAdherentCoursChange}
                      onGroupeChange={handleAdherentGroupeChange}
                      onAddCours={handleAddCours}
                      onRemoveCours={handleRemoveCours}
                    />
                  </SelectionAdherents>
                </Paper>
              </Box>
            </Fade>
          )}

          {/* ÉTAPE 2: CONFIGURATION DE L'ABONNEMENT */}
          {activeStep === 1 && (
            <ConfigurationAbonnement
              formData={formData}
              onChange={handleChange}
              selectedPack={selectedPack}
              pricing={pricing}
            />
          )}

          {/* ÉTAPE 3: PAIEMENT */}
          {activeStep === 2 && (
            <PaiementAbonnement
              formData={formData}
              onChange={handleChange}
              paymentTypes={paymentTypes}
              adherentIds={formData.adherent_ids}
            />
          )}

          {/* ÉTAPE 4: CONFIRMATION */}
          {activeStep === 3 && (
            <ConfirmationAbonnement
              formData={formData}
              paymentTypes={paymentTypes}
              adherents={adherents}
              adherentSelections={adherentSelections}
              cours={cours}
              pricing={pricing}
              success={success}
            />
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{
        p: 3,
        justifyContent: 'space-between',
        background: '#fff',
        borderTop: '3px solid #000000'
      }}>
        <Button
          onClick={handleBack}
          disabled={activeStep === 0 || submitting}
          startIcon={<ArrowBackIcon />}
          variant="outlined"
          sx={{
            borderRadius: 2,
            px: 3,
            py: 1,
            color: '#000000',
            borderColor: '#000000',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.1)',
              borderColor: '#000000'
            }
          }}
        >
          Retour
        </Button>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            onClick={handleClose}
            color="inherit"
            variant="outlined"
            sx={{
              borderRadius: 2,
              px: 3,
              py: 1,
              color: '#000000',
              borderColor: '#666666',
              '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.1)',
                borderColor: '#000000'
              }
            }}
          >
            Annuler
          </Button>
          {activeStep === steps.length - 1 ? (
            <Button
              type="submit"
              variant="contained"
              disabled={submitting || success}
              onClick={handleSubmit}
              startIcon={submitting ? <CircularProgress size={20} sx={{ color: '#ffffff' }} /> : <CheckCircleIcon />}
              sx={{
                borderRadius: 2,
                px: 4,
                py: 1,
                backgroundColor: '#000000',
                color: '#ffffff',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)',
                '&:hover': {
                  backgroundColor: '#000000',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.6)',
                  transform: 'translateY(-1px)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              {submitting ? 'Création...' : success ? 'Succès !' : 'Confirmer et Terminer'}
            </Button>
          ) : activeStep < steps.length - 1 ? (
            <Button
              variant="contained"
              onClick={handleNext}
              endIcon={<ArrowForwardIcon />}
              sx={{
                borderRadius: 2,
                px: 4,
                py: 1,
                backgroundColor: '#000000',
                color: '#ffffff',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)',
                '&:hover': {
                  backgroundColor: '#000000',
                  boxShadow: '0 6px 20px rgba(0, 0, 0, 0.6)',
                  transform: 'translateY(-1px)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              Suivant
            </Button>
          ) : null}
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ModalAbonnement;