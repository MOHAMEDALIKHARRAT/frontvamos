import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Groups,
  ChevronLeft,
  ChevronRight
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
import CreationAdherent from './modalAbonnement/CreationAdherent';

// Options de type de paiement
const paymentTypes = [
  { value: 'espece', label: 'Espèce', color: 'success', icon: '💵' },
  { value: 'cheque', label: 'Chèque', color: 'info', icon: '' },
  { value: 'virement', label: 'Virement', color: 'primary', icon: '📤' },
  { value: 'carte', label: 'TPE', color: 'secondary', icon: '💳' },
];

// Étapes du processus
const steps = ['Pack', 'Adhérent', 'Sélection', 'Configuration', 'Paiement', 'Confirmation', 'Impression'];

// Fonction pour obtenir le token frais
const getFreshToken = () => {
  const token = localStorage.getItem('authToken');
  if (!token) {
    throw new Error('Token non trouvé. Veuillez vous reconnecter.');
  }
  return token.trim();
};

const getCurrentDateTimeLocal = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const ModalAbonnement = ({
  open,
  onClose,
  cours,
  groupe,
  adherentIdFromUrl,
  onSuccess,
  API_BASE_URL
}) => {
  const token = localStorage.getItem('authToken');
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [newAdherentCreated, setNewAdherentCreated] = useState(false);

  // État pour la navigation des étapes sur mobile
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollContainerRef = useRef(null);

  // ÉTATS POUR LE FORMULAIRE DE CRÉATION D'ADHÉRENT
  const [adherentFormData, setAdherentFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    phone: "",
    phone2: "",
    password: "",
    assurance: "20",
    date_validite_assurance: (() => {
      const today = new Date();
      const oneYearMinusOneDay = new Date(today);
      oneYearMinusOneDay.setFullYear(today.getFullYear() + 1);
      oneYearMinusOneDay.setDate(oneYearMinusOneDay.getDate() - 1);
      return oneYearMinusOneDay.toISOString().split('T')[0];
    })(),
    date_encasement: getCurrentDateTimeLocal(),
    hasAssurance: true,
    date_naissance: "",
    ecole_id: "",
    groupe_id: ""
  });

  // NOUVEAUX ÉTATS POUR LE PAIEMENT D'ASSURANCE
  const [typePaiementAssurance, setTypePaiementAssurance] = useState("espece");
  const [banqueAssurance, setBanqueAssurance] = useState("");
  const [numeroCompteAssurance, setNumeroCompteAssurance] = useState("");
  const [detailsPaiementAssurance, setDetailsPaiementAssurance] = useState("");

  const [adherentLoading, setAdherentLoading] = useState(false);
  const [adherentMessage, setAdherentMessage] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [phone2Error, setPhone2Error] = useState("");
  const [assuranceError, setAssuranceError] = useState("");

  // ÉTATS POUR LES ADHÉRENTS
  const [adherents, setAdherents] = useState([]);
  const [loadingAdherents, setLoadingAdherents] = useState(false);
  const [errorLoadingAdherents, setErrorLoadingAdherents] = useState(null);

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
    date_dechiance: '',
    remarque: ''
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

  // NOUVEL ÉTAT: Suivi des adhérents à créer
  const [adherentsToCreate, setAdherentsToCreate] = useState([]);
  const [currentAdherentIndex, setCurrentAdherentIndex] = useState(0);

  // Fonction pour créer une instance axios avec token frais
  const createAxiosInstance = () => {
    const instance = axios.create();

    // Intercepteur pour ajouter le token à chaque requête
    instance.interceptors.request.use(
      (config) => {
        try {
          const token = getFreshToken();
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          // Si erreur de token, rediriger vers login
          localStorage.removeItem('authToken');
          window.location.href = '/login';
          return Promise.reject(error);
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur pour gérer les erreurs de token
    instance.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        if (error.response?.status === 401) {
          // Token expiré
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        } else if (error.response?.status === 400 &&
          error.response?.data?.code === 'MALFORMED_TOKEN') {
          // Token mal formaté
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return instance;
  };

  // Suivre la largeur de la fenêtre
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Vérifier la position du scroll pour les boutons de navigation
  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  // Fonction pour scroller les étapes
  const scrollSteps = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = windowWidth < 600 ? 100 : 150;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Mettre à jour les boutons de scroll
  useEffect(() => {
    checkScrollButtons();
    window.addEventListener('resize', checkScrollButtons);
    return () => window.removeEventListener('resize', checkScrollButtons);
  }, [windowWidth, activeStep]);

  // FONCTIONS POUR LA CRÉATION D'ADHÉRENT
  const handleAdherentInputChange = (field, value) => {
    setAdherentFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Fonction pour gérer le changement de type de paiement d'assurance
  const handleTypePaiementAssuranceChange = (value) => {
    setTypePaiementAssurance(value);
    // Réinitialiser les champs liés si le type de paiement change
    if (value !== 'virement' && value !== 'cheque') {
      setBanqueAssurance("");
      setNumeroCompteAssurance("");
    }
  };

  // Fonction pour réinitialiser les champs de paiement d'assurance
  const resetAssurancePaiementFields = () => {
    setTypePaiementAssurance("espece");
    setBanqueAssurance("");
    setNumeroCompteAssurance("");
    setDetailsPaiementAssurance("");
  };

  const getOneYearMinusOneDayDate = () => {
    const today = new Date();
    const oneYearMinusOneDay = new Date(today);
    oneYearMinusOneDay.setFullYear(today.getFullYear() + 1);
    oneYearMinusOneDay.setDate(oneYearMinusOneDay.getDate() - 1);
    return oneYearMinusOneDay.toISOString().split('T')[0];
  };

  const handleHasAssuranceChange = (event) => {
    const isChecked = event.target.checked;
    const newFormData = {
      ...adherentFormData,
      hasAssurance: isChecked,
      assurance: isChecked ? adherentFormData.assurance : "",
      date_validite_assurance: isChecked ? getOneYearMinusOneDayDate() : ""
    };

    setAdherentFormData(newFormData);
    setAssuranceError("");
  };

  const handleAssuranceMontantChange = (value) => {
    const cleanedValue = value.replace(/[^\d.]/g, '');

    if (cleanedValue && !/^\d*\.?\d*$/.test(cleanedValue)) {
      setAssuranceError("Format de montant invalide");
    } else if (cleanedValue && parseFloat(cleanedValue) < 0) {
      setAssuranceError("Le montant ne peut pas être négatif");
    } else {
      setAssuranceError("");
    }

    setAdherentFormData(prev => ({
      ...prev,
      assurance: cleanedValue
    }));
  };

  const handlePhoneChange = (value, isSecondPhone = false) => {
    const cleanedValue = value.replace(/\D/g, '').slice(0, 8);

    if (isSecondPhone) {
      setAdherentFormData(prev => ({
        ...prev,
        phone2: cleanedValue
      }));

      if (cleanedValue && cleanedValue.length < 8) {
        setPhone2Error("8 chiffres requis");
      } else {
        setPhone2Error("");
      }
    } else {
      setAdherentFormData(prev => ({
        ...prev,
        phone: cleanedValue
      }));

      if (cleanedValue.length < 8) {
        setPhoneError("8 chiffres requis");
      } else {
        setPhoneError("");
      }
    }
  };

  const validateAdherentForm = () => {
    const { nom, prenom, email, phone, phone2, password, hasAssurance, assurance, date_validite_assurance, ecole_id, groupe_id } = adherentFormData;

    if (!nom || !prenom || !phone || !password || !ecole_id || !groupe_id) {
      setAdherentMessage("Les champs Nom, Prénom, Téléphone, Mot de passe, École et Groupe sont obligatoires.");
      return false;
    }

    if (phone.length !== 8) {
      setPhoneError("Le numéro de téléphone doit contenir exactement 8 chiffres");
      return false;
    }

    if (phone2 && phone2.length !== 8) {
      setPhone2Error("Le deuxième numéro de téléphone doit contenir exactement 8 chiffres");
      return false;
    }

    if (email && email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setAdherentMessage("Veuillez entrer une adresse email valide.");
        return false;
      }
    }

    if (password.length < 6) {
      setAdherentMessage("Le mot de passe doit contenir au moins 6 caractères.");
      return false;
    }

    if (hasAssurance) {
      if (!assurance) {
        setAdherentMessage("Veuillez spécifier le montant de l'assurance.");
        return false;
      }
      if (!date_validite_assurance) {
        setAdherentMessage("Veuillez spécifier la date de validité de l'assurance.");
        return false;
      }
      if (assuranceError) {
        setAdherentMessage("Veuillez corriger les erreurs dans le montant de l'assurance.");
        return false;
      }

      const today = new Date().toISOString().split('T')[0];
      if (date_validite_assurance < today) {
        setAdherentMessage("La date de validité de l'assurance ne peut pas être dans le passé.");
        return false;
      }
    }

    return true;
  };

  const isAdherentFormValid = () => {
    const { nom, prenom, email, phone, phone2, password, hasAssurance, assurance, date_validite_assurance, ecole_id, groupe_id } = adherentFormData;

    // Validation de base
    const baseValid = !adherentLoading &&
      !phoneError &&
      !phone2Error &&
      !assuranceError &&
      phone.length === 8 &&
      nom.trim() !== "" &&
      prenom.trim() !== "" &&
      password.length >= 6 &&
      ecole_id &&
      groupe_id;

    if (!baseValid) return false;

    // Validation email si fourni
    if (email && email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return false;
      }
    }

    // Validation du deuxième téléphone si fourni
    if (phone2 && phone2.length !== 8) {
      return false;
    }

    // Validation assurance si cochée
    if (hasAssurance) {
      if (!assurance || assurance.trim() === "") {
        return false;
      }
      if (!date_validite_assurance || date_validite_assurance.trim() === "") {
        return false;
      }
      // Vérifier que le montant est un nombre valide
      const assuranceValue = parseFloat(assurance);
      if (isNaN(assuranceValue) || assuranceValue < 0) {
        return false;
      }
    }

    return true;
  };

  // Fonction pour réinitialiser complètement le formulaire
  const resetAdherentForm = () => {
    setAdherentFormData({
      nom: "",
      prenom: "",
      email: "",
      phone: "",
      phone2: "",
      password: "",
      assurance: "20",
      date_validite_assurance: getOneYearMinusOneDayDate(),
      date_encasement: getCurrentDateTimeLocal(),
      hasAssurance: true,
      date_naissance: "",
      ecole_id: "",
      groupe_id: ""
    });
    resetAssurancePaiementFields();
    setPhoneError("");
    setPhone2Error("");
    setAssuranceError("");
    setAdherentMessage("");
  };

  const handleCreateAdherent = async () => {
    if (!validateAdherentForm()) {
      return;
    }

    const { nom, prenom, email, phone, phone2, password, hasAssurance, assurance, date_validite_assurance, date_encasement, date_naissance, ecole_id, groupe_id } = adherentFormData;

    // Nettoyer les données de paiement
    const cleanBanqueAssurance = typeof banqueAssurance === 'string' ? banqueAssurance.trim() : '';
    const cleanNumeroCompteAssurance = typeof numeroCompteAssurance === 'string' ? numeroCompteAssurance.trim() : '';
    const cleanDetailsPaiementAssurance = typeof detailsPaiementAssurance === 'string' ? detailsPaiementAssurance.trim() : '';

    const newAdherent = {
      nom,
      prenom,
      phone,
      password,
      role: "participant",
      email: email ? email : null,
      phone2: phone2 ? phone2 : null,
      date_naissance: date_naissance ? date_naissance : null,
      cours_id: ecole_id,
      groupe_id: groupe_id,
      assurance: hasAssurance && assurance ? parseFloat(assurance) : null,
      date_validite_assurance: hasAssurance && date_validite_assurance ? date_validite_assurance : null,
      date_encasement: hasAssurance && date_encasement ? date_encasement : null,
      type_paiement_assurance: typePaiementAssurance ? typePaiementAssurance : null,
      banque: cleanBanqueAssurance !== '' ? cleanBanqueAssurance : null,
      numero_compte: cleanNumeroCompteAssurance !== '' ? cleanNumeroCompteAssurance : null,
      details_paiement: cleanDetailsPaiementAssurance !== '' ? cleanDetailsPaiementAssurance : null
    };

    setAdherentLoading(true);
    setAdherentMessage("");

    try {
      const axiosInstance = createAxiosInstance();

      // ÉTAPE 1: Créer l'utilisateur dans /users/register
      let userCreated = false;
      try {
        const loginResponse = await axiosInstance.post(`${API_BASE_URL}/users/register`, {
          email: adherentFormData.email,
          password: adherentFormData.password,
          role: "client"
        });

        if (loginResponse.status === 200 || loginResponse.status === 201) {
          userCreated = true;
        }
      } catch (userError) {
        console.error("Erreur lors de la création de l'utilisateur:", userError);
        // On continue quand même avec la création de l'adhérent
      }

      // ÉTAPE 2: Créer l'adhérent dans /adherents
      const response = await axiosInstance.post(`${API_BASE_URL}/adherents`, newAdherent);

      if (response.status === 201) {
        let successMessage = "Adhérent créé avec succès !";
        if (userCreated) {
          successMessage += " Compte utilisateur également créé.";
        }

        setAdherentMessage(successMessage);

        // Ajouter le nouvel adhérent à la liste existante
        setAdherents(prevAdherents => {
          const adherentExists = prevAdherents.some(adherent => adherent.id === response.data.id);
          if (adherentExists) {
            return prevAdherents;
          }
          return [...prevAdherents, response.data];
        });

        // Sélectionner automatiquement le nouvel adhérent
        setFormData(prev => ({
          ...prev,
          adherent_ids: [...prev.adherent_ids, response.data.id]
        }));

        // Marquer qu'un nouvel adhérent a été créé
        setNewAdherentCreated(true);

        // Gérer la création multiple d'adhérents
        if (adherentsToCreate.length > 0 && currentAdherentIndex < adherentsToCreate.length - 1) {
          // Passer à l'adhérent suivant
          setCurrentAdherentIndex(prev => prev + 1);
          resetAdherentForm();
          setAdherentMessage(`${successMessage} Créez maintenant l'adhérent ${currentAdherentIndex + 2}/${adherentsToCreate.length}`);
        } else {
          // Tous les adhérents sont créés, passer à l'étape suivante
          setActiveStep(2);
          resetAdherentForm();
          setAdherentMessage("");
        }

      } else {
        setAdherentMessage(response.data.message || "Erreur lors de la création de l'adhérent.");
      }

    } catch (error) {
      console.error("Erreur lors de la création de l'adhérent:", error);

      let errorMessage = "Erreur lors de la création de l'adhérent.";

      if (error.response) {
        if (error.response.status === 400) {
          errorMessage = error.response.data.message || "Cet email est déjà utilisé.";
        } else if (error.response.status === 500) {
          errorMessage = "Erreur serveur. Veuillez réessayer.";
        } else if (error.response.data?.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.request) {
        errorMessage = "Impossible de contacter le serveur. Vérifiez votre connexion.";
      } else if (error.message.includes('Token')) {
        errorMessage = "Problème d'authentification. Veuillez vous reconnecter.";
      }

      setAdherentMessage(errorMessage);
    } finally {
      setAdherentLoading(false);
    }
  };

  // FONCTION POUR CALCULER LE PRIX AVEC REMISE
  const calculerPrixAvecRemise = (prixInitial, remisePourcentage) => {
    if (!prixInitial || parseFloat(prixInitial) <= 0) return '0.00';
    if (!remisePourcentage || parseFloat(remisePourcentage) <= 0) return parseFloat(prixInitial).toFixed(2);

    const prix = parseFloat(prixInitial);
    const remise = parseFloat(remisePourcentage);
    const prixRemise = prix - (prix * remise / 100);

    return Math.max(0, prixRemise).toFixed(2);
  };

  // FONCTION: Gérer la sélection du pack
  const handlePackSelect = (packId) => {
    if (packId) {
      const selectedPack = packCategories.find(pack => pack.id === packId);
      if (selectedPack) {
        // Calculer le prix avec remise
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
          nombre_seances: selectedPack.nombre_seances,
          remise: percent > 0 ? percent.toString() : '',
          remise_montant: montantRemise > 0 ? montantRemise.toFixed(2) : '',
          prix_ttc: prixAvecRemise.toFixed(2),
          remarque: ''
        }));

        setMaxAdherents(selectedPack.nombre_de_personne);

        // Préparer la création d'adhérents si nécessaire
        if (selectedPack.nombre_de_personne > 1) {
          setAdherentsToCreate(Array(selectedPack.nombre_de_personne).fill().map((_, index) => ({
            id: index,
            required: true
          })));
        } else {
          setAdherentsToCreate([]);
        }

        // Réinitialiser les sélections d'adhérents
        setAdherentSelections({});
        setFormData(prev => ({
          ...prev,
          adherent_ids: []
        }));
      }
    } else {
      // Aucun pack sélectionné
      setFormData(prev => ({
        ...prev,
        pack_categorie_id: '',
        nombre_de_personne: '1',
        durer_mois: prev.durer_mois || '',
        nombre_activiter: prev.nombre_activiter || '',
        remise: prev.remise || '',
        remise_montant: prev.remise_montant || '',
        prix_ttc: prev.prix_ttc || '',
        remarque: prev.remarque || ''
      }));
      setMaxAdherents(1);
      setAdherentsToCreate([]);
    }
  };

  // FONCTION POUR RÉCUPÉRER LES ADHÉRENTS
  const fetchAdherents = useCallback(async () => {
    setLoadingAdherents(true);
    setErrorLoadingAdherents(null);

    try {
      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance.get(`${API_BASE_URL}/adherents`);
      const adherentsData = response.data || [];
      setAdherents(adherentsData);

    } catch (error) {
      console.error('❌ Erreur lors du chargement des adhérents:', error);

      if (error.response?.status === 401) {
        setErrorLoadingAdherents("Session expirée. Veuillez vous reconnecter.");
      } else if (error.response?.status === 400 && error.response?.data?.code === 'MALFORMED_TOKEN') {
        setErrorLoadingAdherents("Token invalide. Veuillez vous reconnecter.");
      } else {
        setErrorLoadingAdherents("Erreur lors du chargement des adhérents");
      }
      setAdherents([]);
    } finally {
      setLoadingAdherents(false);
    }
  }, [API_BASE_URL]);

  // CHARGER LES ADHÉRENTS QUAND LA MODALE S'OUVRE
  useEffect(() => {
    if (open) {
      fetchAdherents();
    }
  }, [open, fetchAdherents]);

  // Fonction pour envoyer les SMS après création d'abonnement
  const sendSubscriptionSMS = async (adherentIds, abonnementDetails) => {
    setSmsStatus({ sending: true, results: [] });

    try {
      const axiosInstance = createAxiosInstance();

      const adherentsData = adherentIds.map(adherentId => {
        const adherent = adherents.find(a => a.id.toString() === adherentId.toString());
        return {
          nom: adherent.nom,
          prenom: adherent.prenom,
          phone: adherent.phone,
          phone2: adherent.phone2
        };
      });

      const response = await axiosInstance.post(`${API_BASE_URL}/sms/send-subscription-sms`, {
        adherents: adherentsData,
        abonnementDetails: abonnementDetails
      }
        , {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      const results = response.data.results || [];

      setSmsStatus({ sending: false, results });
      return results;

    } catch (error) {
      console.error('❌ Erreur lors de l\'envoi des SMS via backend:', error);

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

  // INITIALISATION DES SÉLECTIONS
  useEffect(() => {
    if (open && formData.adherent_ids.length > 0 && adherents.length > 0) {
      const loadAdherentCoursInfo = async () => {
        const axiosInstance = createAxiosInstance();
        setAdherentSelections(prevSelections => {
          const newSelections = { ...prevSelections };
          let hasChanged = false;

          formData.adherent_ids.forEach(adherentId => {
            const adherent = adherents.find(a => a.id.toString() === adherentId.toString());
            if (!adherent) return;

            const currentSelection = newSelections[adherentId];
            const nombreActiviter = parseInt(formData.nombre_activiter) || 1;

            // Initialiser si aucune sélection n'existe OU si elle est vide alors qu'on a des données adhérent
            const isEmpty = !currentSelection ||
              (currentSelection.cours && currentSelection.cours.length > 0 && !currentSelection.cours[0].ecole_id);

            if (isEmpty) {
              newSelections[adherentId] = {
                cours: Array(nombreActiviter).fill().map((_, idx) => {
                  const ecoleId = idx === 0 && adherent.ecole_id ? Number(adherent.ecole_id) : '';
                  const groupeId = idx === 0 && adherent.groupe_id ? Number(adherent.groupe_id) : '';

                  return {
                    ecole_id: ecoleId,
                    ecole_nom: '',
                    cours_id: groupeId,
                    cours_nom: '',
                    groupe_id: groupeId
                  };
                })
              };
              hasChanged = true;
            }
          });

          return hasChanged ? newSelections : prevSelections;
        });

        // Charger les infos de cours pour chaque adhérent
        try {
          for (const adherentId of formData.adherent_ids) {
            try {
              const response = await axiosInstance.get(`${API_BASE_URL}/adherents/${adherentId}/cours-info`);
              const { ecole_id, groupe_id } = response.data;

              if (ecole_id && groupe_id) {
                setAdherentSelections(prevSelections => {
                  const newSelections = { ...prevSelections };
                  const nombreActiviter = parseInt(formData.nombre_activiter) || 1;

                  newSelections[adherentId] = {
                    cours: Array(nombreActiviter).fill().map((_, idx) => {
                      if (idx === 0) {
                        // Première activité avec les vraies données
                        return {
                          ecole_id: ecole_id,
                          ecole_nom: '',
                          cours_id: groupe_id,
                          cours_nom: '',
                          groupe_id: groupe_id
                        };
                      } else {
                        // Autres activités vides
                        return {
                          ecole_id: '',
                          ecole_nom: '',
                          cours_id: '',
                          cours_nom: '',
                          groupe_id: ''
                        };
                      }
                    })
                  };

                  return newSelections;
                });
              }
            } catch (error) {
              console.error(`Erreur lors du chargement des infos de cours pour adherent ${adherentId}:`, error);
            }
          }
        } catch (error) {
          console.error('Erreur lors du chargement des infos de cours:', error);
        }
      };

      loadAdherentCoursInfo();
    }
  }, [open, formData.adherent_ids, formData.nombre_activiter, adherents, API_BASE_URL]);

  // Charger les packs catégories
  useEffect(() => {
    const fetchPackCategories = async () => {
      setLoadingPacks(true);
      try {
        const axiosInstance = createAxiosInstance();
        const response = await axiosInstance.get(`${API_BASE_URL}/pack_categories`);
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
        const adherent = adherents.find(a => a.id.toString() === adherentIdFromUrl);
        setAdherentSelections(prevSelections => ({
          ...prevSelections,
          [adherentIdFromUrl]: {
            cours: Array(nombreActiviter).fill().map((_, idx) => ({
              ecole_id: idx === 0 ? adherent?.ecole_id || '' : '',
              ecole_nom: '',
              cours_id: idx === 0 ? adherent?.groupe_id || '' : '',
              cours_nom: '',
              groupe_id: idx === 0 ? adherent?.groupe_id || '' : ''
            }))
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
          date_dechiance: '',
          remarque: ''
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

  const handleNext = () => {
    if (activeStep === 0) {
      // Étape choix du pack - Vérifier qu'un pack est sélectionné
      if (!formData.pack_categorie_id) {
        setError("Veuillez sélectionner un pack");
        return;
      }
    } else if (activeStep === 1) {
      // Étape création d'adhérents - Vérifier que tous les adhérents requis sont créés
      const selectedPack = packCategories.find(pack => pack.id === formData.pack_categorie_id);
      if (selectedPack && selectedPack.nombre_de_personne > formData.adherent_ids.length) {
        // Si des adhérents manquent, afficher un avertissement mais permettre de continuer
        const confirmSkip = window.confirm(
          `Le pack sélectionné nécessite ${selectedPack.nombre_de_personne} adhérent(s). ` +
          `Vous n'avez créé que ${formData.adherent_ids.length} adhérent(s). ` +
          `Voulez-vous quand même continuer ?`
        );
        if (!confirmSkip) {
          return;
        }
      }
    } else if (activeStep === 2) {
      if (formData.adherent_ids.length === 0) {
        setError("Veuillez sélectionner au moins un adhérent");
        return;
      }

      // Vérifier que toutes les sélections sont complètes
      for (const adherentId of formData.adherent_ids) {
        const selection = adherentSelections[adherentId];
        for (const coursSelection of selection.cours) {
          if (!coursSelection.ecole_id || !coursSelection.cours_id) {
            const adherent = adherents.find(a => a.id === adherentId);
            setError(`L'adhérent ${adherent.nom} ${adherent.prenom} a des écoles ou cours non sélectionnés`);
            return;
          }
        }
      }
    } else if (activeStep === 3) {
      if (!formData.date_debut || !formData.durer_mois || !formData.nombre_activiter ||
        !formData.nombre_de_personne || !formData.prix_ttc) {
        setError("Veuillez remplir tous les champs obligatoires");
        return;
      }
    }

    setError(null);
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setError(null);
    setActiveStep((prevStep) => prevStep - 1);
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
              cours: Array(nombreActiviter).fill().map(() => ({
                ecole_id: '',
                ecole_nom: '',
                cours_id: '',
                cours_nom: '',
                groupe_id: ''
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

  const handleAdherentCoursChange = (adherentId, coursIndex, coursId, newSelection = null) => {
    if (newSelection) {
      setAdherentSelections(prev => ({
        ...prev,
        [adherentId]: newSelection
      }));
    } else {
      setAdherentSelections(prev => ({
        ...prev,
        [adherentId]: {
          ...prev[adherentId],
          cours: prev[adherentId].cours.map((cours, index) =>
            index === coursIndex ? { ...cours, cours_id: coursId } : cours
          )
        }
      }));
    }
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

  const handleAddCours = (adherentId, newSelection = null) => {
    if (newSelection) {
      setAdherentSelections(prev => ({
        ...prev,
        [adherentId]: newSelection
      }));
    } else {
      setAdherentSelections(prev => ({
        ...prev,
        [adherentId]: {
          ...prev[adherentId],
          cours: [...prev[adherentId].cours, {
            ecole_id: '',
            ecole_nom: '',
            cours_id: '',
            cours_nom: '',
            groupe_id: ''
          }]
        }
      }));
    }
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

      // Validation des sélections d'écoles et cours
      for (const adherentId of formData.adherent_ids) {
        const selection = adherentSelections[adherentId];
        for (const coursSelection of selection.cours) {
          if (!coursSelection.ecole_id || !coursSelection.cours_id) {
            const adherent = adherents.find(a => a.id === adherentId);
            throw new Error(`L'adhérent ${adherent.nom} ${adherent.prenom} a des écoles ou cours non sélectionnés`);
          }
        }
      }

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
        nom: formData.nom || null,
        date_dechiance: formData.date_dechiance || null,
        remarque: formData.remarque || null,
        adherent_selections: {}
      };

      for (const adherentId of formData.adherent_ids) {
        const selection = adherentSelections[adherentId];

        payload.adherent_selections[adherentId] = {
          ecoles: selection.cours.map(cours => ({
            ecole_id: cours.ecole_id,
            groupe_id: cours.cours_id
          }))
        };
      }

      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance.post(`${API_BASE_URL}/abnmts`, payload);

      // Récupérer l'ID de l'abonnement créé
      const abonnementId = response.data?.data?.id;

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

      const successfulSMS = smsResults.filter(result => result.success);
      const failedSMS = smsResults.filter(result => !result.success);

      let successMessage = "Abonnement créé avec succès !";
      if (successfulSMS.length > 0) {
        successMessage += ` ${successfulSMS.length} SMS envoyés.`;
      }
      if (failedSMS.length > 0) {
        successMessage += ` ${failedSMS.length} SMS en échec.`;
      }

      setSuccess(successMessage);

      setMaxAdherents(1);
      setActiveStep(6);

    } catch (err) {
      // Gestion spécifique des erreurs d'authentification
      if (err.response?.status === 401) {
        setError("Session expirée. Veuillez vous reconnecter.");
      } else if (err.response?.status === 400 && err.response?.data?.code === 'MALFORMED_TOKEN') {
        setError("Token invalide. Veuillez vous reconnecter.");
      } else {
        setError(err.response?.data?.message || err.message || "Erreur lors de la création de l'abonnement");
      }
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
    setAdherents([]);
    setErrorLoadingAdherents(null);
    setNewAdherentCreated(false);
    resetAdherentForm();
    setAdherentsToCreate([]);
    setCurrentAdherentIndex(0);

    // Réinitialiser le formData complet
    setFormData({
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
      nombre_seances: 5,
      pack_categorie_id: '',
      nom: '',
      date_dechiance: '',
      remarque: ''
    });

    onClose();
  };

  const selectedPack = formData.pack_categorie_id
    ? packCategories.find(pack => pack.id === formData.pack_categorie_id)
    : null;

  // Vérifier si on est sur mobile (écran < 800px)
  const isMobile = windowWidth < 800;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: { xs: 2, sm: 3 },
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
          width: { xs: '95vw', sm: '90vw', md: '800px', lg: '1000px' },
          maxWidth: { xs: '95vw', sm: '90vw', md: '800px', lg: '1000px' },
          mx: { xs: 'auto', sm: 'initial' },
          my: { xs: 'auto', sm: 'initial' },
          maxHeight: { xs: '90vh', sm: '85vh' },
          border: '2px solid #d4af37',
          backgroundColor: '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{
        textAlign: 'center',
        background: '#d4af37',
        color: '#000000',
        py: { xs: 1.5, sm: 2 },
        position: 'relative',
        borderBottom: '2px solid #000000'
      }}>
        <IconButton
          aria-label="close"
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: '#000000',
            backgroundColor: '#ffffffff',
            border: '1px solid #000000',
            width: { xs: 28, sm: 32 },
            height: { xs: 28, sm: 32 },
            '&:hover': {
              backgroundColor: '#000000',
              color: '#ffffff'
            }
          }}
        >
          <CloseIcon />
        </IconButton>
        <Typography variant="h5" component="h2" sx={{
          fontWeight: 700,
          fontSize: { xs: '1.25rem', sm: '1.5rem' }
        }}>
          Nouvel Abonnement
        </Typography>

        {/* Stepper avec scroll sur mobile */}
        <Box sx={{
          mt: 2,
          position: 'relative',
          width: '100%'
        }}>
          {/* Bouton de navigation gauche (sur mobile) */}
          {isMobile && canScrollLeft && (
            <IconButton
              onClick={() => scrollSteps('left')}
              sx={{
                position: 'absolute',
                left: -10,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                backgroundColor: '#000000',
                color: '#d4af37',
                border: '1px solid #d4af37',
                width: 24,
                height: 24,
                '&:hover': {
                  backgroundColor: '#d4af37',
                  color: '#000000'
                }
              }}
            >
              <ChevronLeft fontSize="small" />
            </IconButton>
          )}

          {/* Container scrollable pour les étapes */}
          <Box
            ref={scrollContainerRef}
            onScroll={checkScrollButtons}
            sx={{
              overflowX: isMobile ? 'auto' : 'visible',
              overflowY: 'hidden',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              '&::-webkit-scrollbar': {
                display: 'none'
              },
              position: 'relative',
              padding: isMobile ? '0 16px' : 0
            }}
          >
            <Stepper
              activeStep={activeStep}
              sx={{
                minWidth: isMobile ? '600px' : 'auto',
                padding: isMobile ? '0 8px' : '0 16px',
                '& .MuiStepLabel-root .MuiStepLabel-label': {
                  fontSize: isMobile ? '0.65rem' : '0.8rem',
                  whiteSpace: 'nowrap'
                },
                '& .MuiStepConnector-root': {
                  display: isMobile && windowWidth < 600 ? 'none' : 'block'
                }
              }}
            >
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel>
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      color: activeStep === index ? '#000000' : 'inherit'
                    }}>
                      {isMobile && windowWidth < 600 && (
                        <Box sx={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: activeStep === index ? '#000000' : '#666666',
                          mr: 0.5
                        }} />
                      )}
                      {isMobile && windowWidth < 500 ?
                        `${index + 1}. ${label.substring(0, 3)}` :
                        label
                      }
                    </Box>
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {/* Bouton de navigation droite (sur mobile) */}
          {isMobile && canScrollRight && (
            <IconButton
              onClick={() => scrollSteps('right')}
              sx={{
                position: 'absolute',
                right: -10,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
                backgroundColor: '#000000',
                color: '#d4af37',
                border: '1px solid #d4af37',
                width: 24,
                height: 24,
                '&:hover': {
                  backgroundColor: '#d4af37',
                  color: '#000000'
                }
              }}
            >
              <ChevronRight fontSize="small" />
            </IconButton>
          )}

          {/* Indicateur de l'étape actuelle sur mobile très petit */}
          {isMobile && windowWidth < 500 && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                textAlign: 'center',
                mt: 1,
                color: '#000000',
                fontWeight: 'bold',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '2px 8px',
                borderRadius: '4px'
              }}
            >
              Étape {activeStep + 1}/{steps.length}: {steps[activeStep]}
            </Typography>
          )}
        </Box>
      </DialogTitle>

      <DialogContent sx={{
        p: { xs: 2, sm: 3 },
        mt: 2,
        backgroundColor: '#ffffff'
      }}>
        {error && (
          <Alert severity="error" sx={{
            mb: 2,
            '& .MuiAlert-icon': { color: '#000000' },
            backgroundColor: '#fff3cd',
            border: '1px solid #d4af37',
            color: '#000000'
          }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {errorLoadingAdherents && (
          <Alert severity="warning" sx={{
            mb: 2,
            '& .MuiAlert-icon': { color: '#000000' },
            backgroundColor: '#fff3cd',
            border: '1px solid #d4af37',
            color: '#000000'
          }}>
            {errorLoadingAdherents}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{
            mb: 2,
            '& .MuiAlert-icon': { color: '#000000' },
            backgroundColor: '#d1ecf1',
            border: '1px solid #d4af37',
            color: '#000000'
          }}>
            {success}
            {smsStatus.results.length > 0 && (
              <Box sx={{ mt: 1, fontSize: { xs: '0.8em', sm: '0.9em' } }}>
                <strong style={{ color: '#000000' }}>Détails SMS:</strong>
                <ul style={{ margin: '4px 0', paddingLeft: '20px', color: '#000000' }}>
                  {smsStatus.results.map((result, index) => (
                    <li key={index} style={{ color: result.success ? '#155724' : '#721c24' }}>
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
          <Alert severity="info" sx={{
            mb: 2,
            '& .MuiAlert-icon': { color: '#000000' },
            backgroundColor: '#e2e3e5',
            border: '1px solid #d4af37',
            color: '#000000'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} sx={{ color: '#000000' }} />
              <span style={{ color: '#000000' }}>Envoi des SMS en cours...</span>
            </Box>
            {smsStatus.results.length > 0 && (
              <Box sx={{ mt: 1, fontSize: { xs: '0.8em', sm: '0.9em' } }}>
                <span style={{ color: '#000000' }}>
                  {smsStatus.results.filter(r => r.success).length} SMS envoyés sur {smsStatus.results.length}
                </span>
              </Box>
            )}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {/* ÉTAPE 0: CHOIX DU PACK */}
          {activeStep === 0 && (
            <Fade in={activeStep === 0}>
              <Box>
                <ChoixPack
                  packCategories={packCategories}
                  selectedPackId={formData.pack_categorie_id}
                  loadingPacks={loadingPacks}
                  onPackSelect={handlePackSelect}
                />

                {selectedPack && (
                  <Alert severity="info" sx={{
                    mt: 2,
                    '& .MuiAlert-icon': { color: '#000000' },
                    backgroundColor: '#e2e3e5',
                    border: '1px solid #d4af37',
                    color: '#000000'
                  }}>
                    <Typography variant="body2" sx={{ color: '#000000' }}>
                      Ce pack nécessite la création de <strong style={{ color: '#d4af37' }}>{selectedPack.nombre_de_personne} adhérent(s)</strong>.
                      {selectedPack.nombre_de_personne > 1 &&
                        " Vous devrez créer tous les adhérents requis à l'étape suivante."
                      }
                    </Typography>
                  </Alert>
                )}
              </Box>
            </Fade>
          )}

          {/* ÉTAPE 1: CRÉATION D'ADHÉRENT(S) */}
          {activeStep === 1 && (
            <Fade in={activeStep === 1}>
              <Box>
                {/* Message d'information */}
                {selectedPack && (
                  <Alert severity="info" sx={{
                    mb: 2,
                    '& .MuiAlert-icon': { color: '#000000' },
                    backgroundColor: '#e2e3e5',
                    border: '1px solid #d4af37',
                    color: '#000000'
                  }}>
                    <Typography variant="body2" sx={{ color: '#000000' }}>
                      <strong>Information :</strong> Vous pouvez créer les adhérents requis ou passer directement à l'étape suivante
                      pour sélectionner des adhérents existants.
                      {selectedPack.nombre_de_personne > 1 && (
                        <><br />Le pack sélectionné nécessite <strong style={{ color: '#d4af37' }}>{selectedPack.nombre_de_personne} adhérent(s)</strong>.</>
                      )}
                    </Typography>
                  </Alert>
                )}

                <CreationAdherent
                  adherentFormData={adherentFormData}
                  adherentLoading={adherentLoading}
                  adherentMessage={adherentMessage}
                  phoneError={phoneError}
                  phone2Error={phone2Error}
                  assuranceError={assuranceError}
                  onInputChange={handleAdherentInputChange}
                  onPhoneChange={handlePhoneChange}
                  onHasAssuranceChange={handleHasAssuranceChange}
                  onAssuranceMontantChange={handleAssuranceMontantChange}
                  isFormValid={isAdherentFormValid}
                  currentAdherentIndex={currentAdherentIndex}
                  totalAdherents={adherentsToCreate.length}
                  onSkipAdherent={adherentsToCreate.length > 0 ? () => {
                    // Passer à l'adhérent suivant ou à l'étape suivante
                    if (currentAdherentIndex < adherentsToCreate.length - 1) {
                      setCurrentAdherentIndex(prev => prev + 1);
                      resetAdherentForm();
                      setAdherentMessage(`Adhérent ${currentAdherentIndex + 1} ignoré. Créez maintenant l'adhérent ${currentAdherentIndex + 2}/${adherentsToCreate.length} ou passez à l'étape suivante.`);
                    } else {
                      setActiveStep(2);
                      resetAdherentForm();
                      setAdherentMessage("");
                    }
                  } : undefined}
                  id_groupe={groupe}
                  id_cour={cours}
                  typePaiementAssurance={typePaiementAssurance}
                  banqueAssurance={banqueAssurance}
                  numeroCompteAssurance={numeroCompteAssurance}
                  detailsPaiementAssurance={detailsPaiementAssurance}
                  onTypePaiementAssuranceChange={handleTypePaiementAssuranceChange}
                  onBanqueAssuranceChange={setBanqueAssurance}
                  onNumeroCompteAssuranceChange={setNumeroCompteAssurance}
                  onDetailsPaiementAssuranceChange={setDetailsPaiementAssurance}
                />

                {selectedPack && adherentsToCreate.length > 0 && (
                  <Box sx={{
                    mt: 3,
                    p: 2,
                    backgroundColor: '#f8f9fa',
                    border: '1px solid #d4af37',
                    borderRadius: 1
                  }}>
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#842f2fff', fontWeight: 'bold' }}>
                      Progression de création des adhérents
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#000000' }}>
                      Adhérents créés : {formData.adherent_ids.length} / {adherentsToCreate.length}
                    </Typography>
                    <Box sx={{
                      width: '100%',
                      backgroundColor: '#e9ecef',
                      borderRadius: 1,
                      mt: 1,
                      border: '1px solid #d4af37'
                    }}>
                      <Box
                        sx={{
                          height: 8,
                          backgroundColor: formData.adherent_ids.length >= adherentsToCreate.length ? '#28a745' : '#d4af37',
                          borderRadius: 1,
                          width: `${(formData.adherent_ids.length / adherentsToCreate.length) * 100}%`,
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </Box>
                    {formData.adherent_ids.length < adherentsToCreate.length && (
                      <Typography variant="caption" sx={{
                        mt: 1,
                        display: 'block',
                        color: '#d4af37',
                        fontWeight: 'bold'
                      }}>
                        ⚠️ Vous n'avez pas créé tous les adhérents requis. Vous pouvez continuer quand même.
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            </Fade>
          )}

          {/* ÉTAPE 2: SÉLECTION DES ADHÉRENTS ET COURS */}
          {activeStep === 2 && (
            <Fade in={activeStep === 2}>
              <Box>
                {loadingAdherents ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress sx={{ color: '#d4af37' }} />
                    <Typography sx={{ ml: 2, color: '#000000' }}>Chargement des adhérents...</Typography>
                  </Box>
                ) : (
                  <SelectionAdherents
                    adherents={adherents}
                    selectedAdherentIds={formData.adherent_ids}
                    maxAdherents={maxAdherents}
                    nombreActiviter={parseInt(formData.nombre_activiter) || 1}
                    onAdherentSelect={handleAdherentSelect}
                    adherentIdFromUrl={adherentIdFromUrl}
                  >
                    <SelectedAdherentsList
                      adherentIds={formData.adherent_ids}
                      adherents={adherents}
                      adherentSelections={adherentSelections}
                      onRemove={handleAdherentSelect}
                      onCoursChange={handleAdherentCoursChange}
                      onGroupeChange={handleAdherentGroupeChange}
                      onAddCours={handleAddCours}
                      onRemoveCours={handleRemoveCours}
                      nombreActiviter={parseInt(formData.nombre_activiter) || 1}
                    />
                  </SelectionAdherents>
                )}
              </Box>
            </Fade>
          )}

          {/* ÉTAPE 3: CONFIGURATION DE L'ABONNEMENT */}
          {activeStep === 3 && (
            <ConfigurationAbonnement
              formData={formData}
              onChange={handleChange}
              selectedPack={selectedPack}
            />
          )}

          {/* ÉTAPE 4: PAIEMENT */}
          {activeStep === 4 && (
            <PaiementAbonnement
              formData={formData}
              onChange={handleChange}
              paymentTypes={paymentTypes}
              adherentIds={formData.adherent_ids}
            />
          )}

          {/* ÉTAPE 5: CONFIRMATION */}
          {activeStep === 5 && (
            <ConfirmationAbonnement
              formData={formData}
              paymentTypes={paymentTypes}
              adherents={adherents}
              adherentSelections={adherentSelections}
            />
          )}

          {/* ÉTAPE 6: IMPRESSION */}
          {activeStep === 6 && (
            <ImprimerAbonnement
              formData={formData}
              paymentTypes={paymentTypes}
              adherents={adherents}
            />
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{
        p: { xs: 2, sm: 3 },
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
        borderTop: '1px solid #d4af37'
      }}>
        <Button
          onClick={handleBack}
          disabled={activeStep === 0 || submitting}
          startIcon={<ArrowBackIcon />}
          sx={{
            color: '#000000',
            border: '1px solid #d4af37',
            px: 2,
            '&:hover': {
              backgroundColor: '#d4af37',
              color: '#000000'
            },
            '&.Mui-disabled': {
              borderColor: '#cccccc',
              color: '#cccccc'
            }
          }}
        >
          Retour
        </Button>

        <Box>
          {activeStep === steps.length - 2 ? (
            <Button
              type="submit"
              variant="contained"
              disabled={submitting || success || loadingAdherents}
              onClick={handleSubmit}
              startIcon={submitting ? <CircularProgress size={20} sx={{ color: '#000000' }} /> : null}
              sx={{
                backgroundColor: '#d4af37',
                color: '#000000',
                border: '2px solid #000000',
                fontWeight: 'bold',
                px: 3,
                '&:hover': {
                  backgroundColor: '#000000',
                  color: '#ffffff',
                  borderColor: '#d4af37'
                },
                '&.Mui-disabled': {
                  backgroundColor: '#cccccc',
                  color: '#666666',
                  borderColor: '#cccccc'
                }
              }}
            >
              {submitting ? 'Création...' : success ? 'Succès !' : 'Confirmer et créer'}
            </Button>
          ) : activeStep === 1 ? (
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                onClick={handleNext}
                sx={{
                  color: '#000000',
                  border: '1px solid #d4af37',
                  '&:hover': {
                    backgroundColor: '#d4af37',
                    color: '#000000',
                    borderColor: '#000000'
                  }
                }}
              >
                {adherentsToCreate.length > 0 ? 'Passer à la sélection' : 'Passer'}
              </Button>
              <Button
                variant="contained"
                onClick={handleCreateAdherent}
                disabled={!isAdherentFormValid() || adherentLoading}
                startIcon={adherentLoading ? <CircularProgress size={20} sx={{ color: '#000000' }} /> : null}
                sx={{
                  backgroundColor: '#d4af37',
                  color: '#000000',
                  border: '2px solid #000000',
                  fontWeight: 'bold',
                  '&:hover': {
                    backgroundColor: '#000000',
                    color: '#ffffff',
                    borderColor: '#d4af37'
                  },
                  '&.Mui-disabled': {
                    backgroundColor: '#cccccc',
                    color: '#666666',
                    borderColor: '#cccccc'
                  }
                }}
              >
                {adherentLoading ? 'Création...' :
                  adherentsToCreate.length > 0 ?
                    `Créer adhérent ${currentAdherentIndex + 1}/${adherentsToCreate.length}` :
                    'Créer'}
              </Button>
            </Box>
          ) : (
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={loadingAdherents}
              endIcon={<ArrowForwardIcon />}
              sx={{
                backgroundColor: '#d4af37',
                color: '#000000',
                border: '2px solid #000000',
                fontWeight: 'bold',
                px: 3,
                '&:hover': {
                  backgroundColor: '#000000',
                  color: '#ffffff',
                  borderColor: '#d4af37'
                },
                '&.Mui-disabled': {
                  backgroundColor: '#cccccc',
                  color: '#666666',
                  borderColor: '#cccccc'
                }
              }}
            >
              Suivant
            </Button>
          )}
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default ModalAbonnement;