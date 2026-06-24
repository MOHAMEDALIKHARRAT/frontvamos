import React, { useState, useEffect, useCallback } from 'react';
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
  Chip
} from '@mui/material';
import {
  Close as CloseIcon,
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  School,
  Groups
} from '@mui/icons-material';
import { useNavigate } from "react-router-dom";

// Import des composants
import SelectionAdherents from './modalAbonnement/SelectionAdherents';
import ChoixPack from './modalAbonnement/ChoixPack';
import SelectedAdherentsList from './modalAbonnement/SelectedAdherentsList';
import ConfigurationAbonnement from './modalAbonnement/ConfigurationAbonnement';
import PaiementAbonnement from './modalAbonnement/PaiementAbonnement';
import ConfirmationAbonnement from './modalAbonnement/ConfirmationAbonnement';
import ImprimerAbonnement from './modalAbonnement/ImprimerAbonnement';
import AjouterModaleAderent from "../../AjouterModaleAderent"

// Options de type de paiement
const paymentTypes = [
  { value: 'espece', label: 'Espèce', color: 'success', icon: '💵' },
  { value: 'cheque', label: 'Chèque', color: 'info', icon: '' },
  { value: 'virement', label: 'Virement', color: 'primary', icon: '📤' },
  { value: 'carte', label: 'TPE', color: 'secondary', icon: '💳' },
];

// Étapes du processus
const steps = ['Sélection', 'Configuration', 'Paiement', 'Confirmation', 'impression'];

const ModalAbonnement = ({
  open,
  onClose,
  cours,
  groupe,
  adherentIdFromUrl,
  onSuccess,
  API_BASE_URL
}) => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const token = localStorage.getItem('authToken');

  // ÉTATS POUR LES ADHÉRENTS
  const [adherents, setAdherents] = useState([]);
  const [loadingAdherents, setLoadingAdherents] = useState(false);
  const [errorLoadingAdherents, setErrorLoadingAdherents] = useState(null);

  // ÉTAT POUR LA MODALE AJOUTER ADHÉRENT
  const [modalAjouterAdherentOpen, setModalAjouterAdherentOpen] = useState(false);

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
    nom: '', // Nouveau champ pour le nom
    date_dechiance: '' // Nouveau champ pour la date d'échéance
  });

  const [groupesByCours, setGroupesByCours] = useState({});
  const [packCategories, setPackCategories] = useState([]);
  const [loadingPacks, setLoadingPacks] = useState(false);
  const [loadingGroupes, setLoadingGroupes] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [maxAdherents, setMaxAdherents] = useState(1);
  const [adherentSelections, setAdherentSelections] = useState({});
  const [nomEcole, setNomEcole] = useState('');
  const [success, setSuccess] = useState(false);
  const [smsStatus, setSmsStatus] = useState({
    sending: false,
    results: []
  });


  // FONCTION POUR RÉCUPÉRER LES ADHÉRENTS DU GROUPE
  const fetchAdherentsForGroup = useCallback(async () => {
    if (!groupe || !cours || cours.length === 0) {
      return;
    }

    setLoadingAdherents(true);
    setErrorLoadingAdherents(null);

    try {
      // REQUÊTE POUR RÉCUPÉRER LES ADHÉRENTS DU GROUPE
      const response = await axios.get(
        `${API_BASE_URL}/adherents/groupe/${groupe.id}/ecole/${cours[0].id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
      );

      const adherentsData = response.data || [];
      setAdherents(adherentsData);

    } catch (error) {
      setErrorLoadingAdherents("Erreur lors du chargement des adhérents");
      setAdherents([]);
    } finally {
      setLoadingAdherents(false);
    }
  }, [groupe, cours, API_BASE_URL]);

  // CHARGER LES ADHÉRENTS QUAND LA MODALE S'OUVRE
  useEffect(() => {
    if (open && groupe && cours && cours.length > 0) {
      fetchAdherentsForGroup();
    }
  }, [open, groupe, cours, fetchAdherentsForGroup]);

  // FONCTION POUR OUVRIRE LA MODALE AJOUTER ADHÉRENT
  const handleOpenModalAjouterAdherent = () => {
    setModalAjouterAdherentOpen(true);
  };

  // FONCTION POUR FERMER LA MODALE AJOUTER ADHÉRENT
  const handleCloseModalAjouterAdherent = () => {
    setModalAjouterAdherentOpen(false);
  };

  // CALLBACK QUAND UN ADHÉRENT EST AJOUTÉ AVEC SUCCÈS
  const handleAddAdherentSuccess = useCallback((newAdherent) => {

    // Ajouter le nouvel adhérent à la liste existante
    setAdherents(prevAdherents => {
      // Vérifier si l'adhérent existe déjà pour éviter les doublons
      const adherentExists = prevAdherents.some(adherent => adherent.id === newAdherent.id);
      if (adherentExists) {
        return prevAdherents;
      }
      return [...prevAdherents, newAdherent];
    });

    // Fermer la modale d'ajout d'adhérent
    handleCloseModalAjouterAdherent();

    // Afficher un message de succès
    setErrorLoadingAdherents(null);

  }, []);

  // Fonction pour envoyer les SMS après création d'abonnement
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
      }
        , {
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

  // AUTO-SELECTION: Initialiser automatiquement les sélections de cours et groupe
  useEffect(() => {
    if (open && cours && cours.length > 0 && groupe) {

      // Pour chaque adhérent sélectionné, pré-remplir avec le cours et groupe
      const newSelections = {};
      formData.adherent_ids.forEach(adherentId => {
        newSelections[adherentId] = {
          cours: [{
            cours_id: cours[0].id, // Prendre le premier cours (école)
            groupe_id: groupe.id   // Prendre le groupe sélectionné
          }]
        };
      });

      setAdherentSelections(newSelections);

      // Mettre à jour le nombre d'activités si un seul cours est sélectionné
      if (formData.nombre_activiter === '' || formData.nombre_activiter === '1') {
        setFormData(prev => ({
          ...prev,
          nombre_activiter: '1'
        }));
      }
    }
  }, [open, cours, groupe, formData.adherent_ids]);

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

  // Récupérer le nom de l'école
  useEffect(() => {
    const fetchNomEcole = async () => {
      if (!open || !cours || cours.length === 0) return;

      try {
        const response = await axios.get(`${API_BASE_URL}/ecole/${cours[0].id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        // Ajustez cette ligne selon la structure de votre réponse API
        setNomEcole(response.data.nom || response.data.data?.nom || cours[0].nom || '');
      } catch (err) {
        console.error("Error loading nom d'école:", err);
        // En cas d'erreur, utiliser le nom du cours comme fallback
        setNomEcole(cours[0].nom || '');
      }
    };

    if (open) {
      fetchNomEcole();
    }
  }, [open, API_BASE_URL, cours]);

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

        // Initialiser avec le nombre d'activités sélectionné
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

      // Diminuer la date de fin par un jour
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
    } else if (activeStep === 2) {
      // Validation des champs selon le type de paiement
      // switch (formData.type_paiement) {
      //   case 'cheque':
      //     if (!formData.nom || !formData.date_dechiance) {
      //       setError("Pour un chèque, le nom et la date d'échéance sont requis");
      //       return;
      //     }
      //     break;
      //   case 'carte':
      //     if (!formData.nom || !formData.numero_compte || !formData.banque) {
      //       setError("Pour le TPE, le nom, le numéro de compte et la banque sont requis");
      //       return;
      //     }
      //     break;
      //   case 'virement':
      //     if (!formData.nom || !formData.numero_compte || !formData.banque) {
      //       setError("Pour un virement, le nom, le numéro de compte et la banque sont requis");
      //       return;
      //     }
      //     break;
      //   default:
      //     // Espèce - pas de validation supplémentaire
      //     break;
      // }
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

    setFormData(prev => {
      const newFormData = {
        ...prev,
        [name]: value,
        ...(name === 'type_paiement' && {
          banque: '',
          numero_compte: '',
          avance_paiement: '',
          nom: '',
          date_dechiance: ''
        })
      };

      const selectedPack = packCategories.find(pack => pack.id === newFormData.pack_categorie_id);
      if (selectedPack) {
        const basePrice = parseFloat(selectedPack.prix_ttc || 0);

        if (name === 'remise') {
          const percent = parseFloat(value || 0);
          if (percent > 0 && basePrice > 0) {
            const finalPrice = basePrice - (basePrice * percent / 100);
            const amount = basePrice * percent / 100;
            newFormData.prix_ttc = Math.max(0, finalPrice).toFixed(2);
            newFormData.remise_montant = Math.max(0, amount).toFixed(2);
          } else {
            newFormData.prix_ttc = basePrice.toFixed(2);
            newFormData.remise_montant = '';
          }
        }

        if (name === 'remise_montant') {
          const amount = parseFloat(value || 0);
          if (amount > 0 && basePrice > 0) {
            const finalPrice = basePrice - amount;
            const percent = (amount / basePrice) * 100;
            newFormData.prix_ttc = Math.max(0, finalPrice).toFixed(2);
            newFormData.remise = Math.max(0, percent).toFixed(2);
          } else {
            newFormData.prix_ttc = basePrice.toFixed(2);
            newFormData.remise = '';
          }
        }
      }

      return newFormData;
    });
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
          // Initialiser avec le cours et groupe pré-sélectionnés
          const nombreActiviter = parseInt(formData.nombre_activiter) || 1;
          setAdherentSelections(prevSelections => ({
            ...prevSelections,
            [adherentId]: {
              cours: Array(nombreActiviter).fill().map(() => ({
                cours_id: cours && cours.length > 0 ? cours[0].id : '',
                groupe_id: groupe ? groupe.id : ''
              }))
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
        cours: [...prev[adherentId].cours, {
          cours_id: cours && cours.length > 0 ? cours[0].id : '',
          groupe_id: groupe ? groupe.id : ''
        }]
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
        const basePrice = parseFloat(selectedPack.prix_ttc || 0);
        const percent = parseFloat(selectedPack.remise || 0);
        const prixAvecRemise = basePrice - (basePrice * percent / 100);
        const montantRemise = basePrice * percent / 100;

        setFormData(prev => ({
          ...prev,
          pack_categorie_id: packId,
          durer_mois: selectedPack.durer_mois.toString(),
          nombre_activiter: selectedPack.nombre_activiter.toString(),
          nombre_de_personne: selectedPack.nombre_de_personne.toString(),
          remise: percent > 0 ? percent.toString() : '',
          remise_montant: montantRemise > 0 ? montantRemise.toFixed(2) : '',
          prix_ttc: prixAvecRemise.toFixed(2)
        }));

        setMaxAdherents(selectedPack.nombre_de_personne);

        // Réinitialiser les sélections de cours pour tous les adhérents
        setAdherentSelections(prevSelections => {
          const newSelections = { ...prevSelections };
          Object.keys(newSelections).forEach(adherentId => {
            newSelections[adherentId] = {
              cours: Array(selectedPack.nombre_activiter).fill().map(() => ({
                cours_id: cours && cours.length > 0 ? cours[0].id : '',
                groupe_id: groupe ? groupe.id : ''
              }))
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

      // Vérifier que chaque adhérent a sélectionné tous ses cours
      for (const adherentId of formData.adherent_ids) {
        const selection = adherentSelections[adherentId];
        const nombreActiviter = parseInt(formData.nombre_activiter);

        for (const coursSelection of selection.cours) {
          if (!coursSelection.cours_id) {
            const adherent = adherents.find(a => a.id === adherentId);
            throw new Error(`L'adhérent ${adherent.nom} ${adherent.prenom} a des cours non sélectionnés`);
          }
        }
      }

      // Adapter le format pour votre backend
      const payload = {
        adherent_ids: formData.adherent_ids,
        date_debut: formData.date_debut,
        date_fin: formData.date_fin,
        durer_mois: parseInt(formData.durer_mois),
        nombre_activiter: parseInt(formData.nombre_activiter),
        nombre_de_personne: parseInt(formData.nombre_de_personne),
        prix_ttc: parseFloat(formData.prix_ttc),
        remise: formData.remise ? parseFloat(formData.remise) : 0,
        type_paiement: formData.type_paiement,
        avance_paiement: formData.avance_paiement ? parseFloat(formData.avance_paiement) : 0,
        banque: formData.banque || null,
        numero_compte: formData.numero_compte || null,
        details_paiement: formData.details_paiement || null,
        pack_categorie_id: formData.pack_categorie_id || null,
        nom: formData.nom || null, // Nouveau champ nom
        date_dechiance: formData.date_dechiance || null, // Nouveau champ date_dechiance
        adherent_selections: {}
      };

      // MODIFICATION IMPORTANTE: Envoyer tous les cours sélectionnés pour chaque adhérent
      for (const adherentId of formData.adherent_ids) {
        const selection = adherentSelections[adherentId];

        // Créer un tableau pour stocker tous les cours avec leurs groupes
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
      const resteAPayer = parseFloat(formData.prix_ttc) - avancePaiement;

      const smsResults = await sendSubscriptionSMS(formData.adherent_ids, {
        date_debut: formData.date_debut,
        date_fin: formData.date_fin,
        prix_ttc: formData.prix_ttc,
        durer_mois: formData.durer_mois,
        avance_paiement: avancePaiement,
        reste_a_payer: resteAPayer,
        abonnement_id: Array.isArray(abonnementId) ? abonnementId[0] : abonnementId
      });

      // 3. Afficher les résultats des SMS
      const successfulSMS = smsResults.filter(result => result.success);
      const failedSMS = smsResults.filter(result => !result.success);


      // 4. Afficher un message de succès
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

      setMaxAdherents(1);
      setActiveStep(4);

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
    setNomEcole('');
    setActiveStep(0);
    setSuccess(false);
    setSmsStatus({ sending: false, results: [] });
    setAdherents([]); // Réinitialiser les adhérents
    setErrorLoadingAdherents(null);
    setModalAjouterAdherentOpen(false); // Fermer aussi la modale d'ajout d'adhérent
    onClose();
  };

  const selectedPack = formData.pack_categorie_id
    ? packCategories.find(pack => pack.id === formData.pack_categorie_id)
    : null;

  return (
    <>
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
            Nouvel Abonnement
          </Typography>

          {/* Affichage du cours et groupe sélectionnés automatiquement */}
          {(cours && cours.length > 0 || groupe) && (
            <Box sx={{ mt: 1, display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
              {cours && cours.length > 0 && (
                <Chip
                  icon={<School />}
                  label={`École: ${nomEcole || cours[0].nom}`}
                  color="primary"
                  variant="outlined"
                  size="small"
                />
              )}
              {groupe && (
                <Chip
                  icon={<Groups />}
                  label={`Groupe: ${groupe.nom}`}
                  color="secondary"
                  variant="outlined"
                  size="small"
                />
              )}
            </Box>
          )}

          <Stepper activeStep={activeStep} sx={{ mt: 2, px: 2 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </DialogTitle>

        <DialogContent sx={{ p: 3, mt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {errorLoadingAdherents && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {errorLoadingAdherents}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 2 }}>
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
            <Alert severity="info" sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <span>Envoi des SMS en cours...</span>
              </Box>
              {smsStatus.results.length > 0 && (
                <Box sx={{ mt: 1, fontSize: '0.9em' }}>
                  {smsStatus.results.filter(r => r.success).length} SMS envoyés sur {smsStatus.results.length}
                </Box>
              )}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit}>
            {/* ÉTAPE 1: SÉLECTION DES ADHÉRENTS ET COURS */}
            {activeStep === 0 && (
              <Fade in={activeStep === 0}>
                <Box>
                  <ChoixPack
                    packCategories={packCategories}
                    selectedPackId={formData.pack_categorie_id}
                    loadingPacks={loadingPacks}
                    onPackSelect={handlePackSelect}
                  />

                  {loadingAdherents ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                      <CircularProgress />
                      <Typography sx={{ ml: 2 }}>Chargement des adhérents...</Typography>
                    </Box>
                  ) : (
                    <SelectionAdherents
                      adherents={adherents}
                      selectedAdherentIds={formData.adherent_ids}
                      maxAdherents={maxAdherents}
                      nombreActiviter={parseInt(formData.nombre_activiter) || 1}
                      onAdherentSelect={handleAdherentSelect}
                      onOpenModalAjouterAdherent={handleOpenModalAjouterAdherent}
                      adherentIdFromUrl={adherentIdFromUrl} // ← AJOUTEZ CETTE LIGNE
                    >
                      <SelectedAdherentsList
                        adherentIds={formData.adherent_ids}
                        adherents={adherents}
                        adherentSelections={adherentSelections}
                        groupesByCours={groupesByCours}
                        cours={cours}
                        groupe={groupe}
                        nomEcole={nomEcole}
                        nombreActiviter={parseInt(formData.nombre_activiter) || 1}
                        onRemove={handleAdherentSelect}
                        onCoursChange={handleAdherentCoursChange}
                        onGroupeChange={handleAdherentGroupeChange}
                        onAddCours={handleAddCours}
                        onRemoveCours={handleRemoveCours}
                      />
                    </SelectionAdherents>
                  )}
                </Box>
              </Fade>
            )}

            {/* ÉTAPE 1: CONFIGURATION DE L'ABONNEMENT */}
            {activeStep === 1 && (
              <ConfigurationAbonnement
                formData={formData}
                onChange={handleChange}
                selectedPack={selectedPack}
              />
            )}

            {/* ÉTAPE 2: PAIEMENT */}
            {activeStep === 2 && (
              <PaiementAbonnement
                formData={formData}
                onChange={handleChange}
                paymentTypes={paymentTypes}
                adherentIds={formData.adherent_ids}
              />
            )}

            {/* ÉTAPE 3: CONFIRMATION */}
            {activeStep === 3 && (
              <ConfirmationAbonnement
                formData={formData}
                paymentTypes={paymentTypes}
                adherents={adherents}
                adherentSelections={adherentSelections}
                cours={cours}
              />
            )}

            {/* ÉTAPE 4: Imprimer */}
            {activeStep === 4 && (
              <ImprimerAbonnement
                formData={formData}
                paymentTypes={paymentTypes}
                adherents={adherents}
              />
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
            {activeStep === steps.length - 2 ? (
              <Button
                type="submit"
                variant="contained"
                disabled={submitting || success || loadingAdherents}
                onClick={handleSubmit}
                startIcon={submitting ? <CircularProgress size={20} /> : null}
              >
                {submitting ? 'Création...' : success ? 'Succès !' : 'Confirmer et créer'}
              </Button>
            ) : (
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={loadingAdherents}
                endIcon={<ArrowForwardIcon />}
              >
                Suivant
              </Button>
            )}
          </Box>
        </DialogActions>
      </Dialog>

      {/* MODALE AJOUTER ADHÉRENT */}
      <AjouterModaleAderent
        open={modalAjouterAdherentOpen}
        onClose={handleCloseModalAjouterAdherent}
        box={groupe ? {
          id: groupe.id,
          nom: groupe.nom,
          ecole_id: cours && cours.length > 0 ? cours[0].id : null,
          ecole_nom: nomEcole
        } : null}
        onSuccess={handleAddAdherentSuccess}
        id_groupe={groupe ? groupe.id : null}
        id_cour={cours && cours.length > 0 ? cours[0].id : null}
      />
    </>
  );
};

export default ModalAbonnement;