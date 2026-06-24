import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { User, Camera, X, Star, Printer, Download, QrCode, Eye, EyeOff } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import InscriptionFiche from '../users/Adherent/InscriptionFiche';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import './Cordonner.css';
import AssuranceInfoBlock from '../users/Adherent/AssuranceInfoBlock';



const Cordonner = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const isAutorised = localStorage.getItem('userRole') === 'admin' || localStorage.getItem('userRole') === 'recepcioniste';
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    telephone2: '',
    dateNaissance: '',
    adresse: '',
    assurance: '',
    date_validite_assurance: '',
    ecole_id: '',
    groupe_id: '',
    image: 'https://i.ibb.co/j8Vbvkb/anonime.jpg',
    favorie: false,
    password: '',
  });

  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const [formData, setFormData] = useState({ ...profile, password: '', confirmPassword: '' });
  const [imagePreview, setImagePreview] = useState(profile.image);
  const [phoneError, setPhoneError] = useState("");
  const [phone2Error, setPhone2Error] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState("");

  // États pour la caméra
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState(null);

  // États pour la visibilité du mot de passe
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // États pour les cours et groupes
  const [cours, setCours] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [loadingCours, setLoadingCours] = useState(false);
  const [loadingGroupes, setLoadingGroupes] = useState(false);

  // Fonction pour obtenir la date d'aujourd'hui au format YYYY-MM-DD
  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  // Fonction pour calculer la date de validité (1 an - 1 jour)
  const calculateDateValidite = () => {
    const today = new Date();
    const oneYearMinusOneDay = new Date(today);
    oneYearMinusOneDay.setFullYear(today.getFullYear() + 1);
    oneYearMinusOneDay.setDate(oneYearMinusOneDay.getDate() - 1);
    return oneYearMinusOneDay.toISOString().split('T')[0];
  };

  // Fonction pour formater la date pour l'affichage
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";

    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    } catch (error) {
      console.error("Erreur de formatage de date:", error);
    }

    return "";
  };

  // Fonction pour formater la date pour l'API
  const formatDateForAPI = (dateString) => {
    if (!dateString) return null;

    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    } catch (error) {
      console.error("Erreur de formatage de date pour l'API:", error);
    }

    return null;
  };

  // Fonction pour formater la date d'affichage (JJ/MM/AAAA)
  const formatDisplayDate = (dateString) => {
    if (!dateString) return 'Non renseignée';

    try {
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('fr-FR');
      }
    } catch (error) {
      console.error("Erreur de formatage de date d'affichage:", error);
    }

    return 'Non renseignée';
  };

  // Fonctions pour la caméra
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });

      setStream(mediaStream);
      setIsCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error('Erreur caméra:', err);
      setCameraError('Impossible d\'accéder à la caméra. Vérifiez les permissions.');
    }
  }, []);

  const takePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (!context) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoDataUrl = canvas.toDataURL('image/png');

      // Mettre à jour l'image du profil
      setFormData(prev => ({ ...prev, image: photoDataUrl }));
      setImagePreview(photoDataUrl);

      // Fermer la caméra
      stopCamera();
      setShowCameraModal(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setIsCameraActive(false);
    }
  }, [stream]);

  const openCamera = () => {
    setShowCameraModal(true);
    startCamera();
  };

  const closeCamera = () => {
    stopCamera();
    setShowCameraModal(false);
    setCameraError(null);
  };

  // Fonction pour compresser l'image
  const compressImage = (base64String, maxWidth = 800, quality = 0.7) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64String;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Redimensionner si trop large
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convertir en JPEG avec qualité réduite
        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };

      img.onerror = () => {
        // Si la compression échoue, retourner l'original
        resolve(base64String);
      };
    });
  };

  // Charger la liste des cours
  useEffect(() => {
    const fetchCours = async () => {
      setLoadingCours(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/ecole`
          , {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        setCours(response.data || []);
      } catch (error) {
        console.error("Erreur lors du chargement des cours:", error);
        setMessage("Erreur lors du chargement des cours");
      } finally {
        setLoadingCours(false);
      }
    };

    fetchCours();
  }, []);

  // Charger les groupes quand un cours est sélectionné
  useEffect(() => {
    const fetchGroupes = async () => {
      if (!formData.ecole_id || formData.ecole_id === "no-course") {
        setGroupes([]);
        return;
      }

      setLoadingGroupes(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${formData.ecole_id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setGroupes(response.data.data || []);
      } catch (error) {
        console.error("Erreur lors du chargement des groupes:", error);
        setGroupes([]);
      } finally {
        setLoadingGroupes(false);
      }
    };

    if (isEditing) {
      fetchGroupes();
    }
  }, [formData.ecole_id, isEditing]);

  // Charger les données de l'adhérent - CORRIGÉ avec date de naissance
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`${API_BASE_URL}/adherents/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const userData = response.data;


        // UTILISER L'IMAGE DE LA BASE DE DONNÉES si elle existe
        const profileImage = userData.image || 'https://i.ibb.co/j8Vbvkb/anonime.jpg';

        const profileData = {
          nom: userData.nom || '',
          prenom: userData.prenom || '',
          email: userData.email || '',
          telephone: userData.phone || '',
          telephone2: userData.phone2 || '',
          dateNaissance: formatDateForInput(userData.date_naissance) || '', // Récupération date_naissance
          adresse: userData.adresse || '',
          assurance: userData.assurance?.toString() || '',
          date_validite_assurance: formatDateForInput(userData.date_validite_assurance) || '',
          ecole_id: userData.ecole_id?.toString() || '',
          groupe_id: userData.groupe_id?.toString() || '',
          image: profileImage,
          favorie: userData.favorie === 1 || userData.favorie === true,
          password: userData.password || '',
          confirmPassword: userData.password || '',
        };


        setProfile(profileData);
        setFormData(profileData);
        setImagePreview(profileImage);

      } catch (error) {
        console.error('Error fetching profile:', error);
        setMessage("Erreur lors du chargement du profil");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      // Réinitialiser le groupe si le cours change
      ...(name === 'ecole_id' && { groupe_id: '' })
    }));
  };

  const handlePhoneChange = (e, isSecondPhone = false) => {
    const value = e.target.value;

    // N'autoriser que les chiffres et limiter à 8 caractères
    const cleanedValue = value.replace(/\D/g, '').slice(0, 8);

    if (isSecondPhone) {
      setFormData((prev) => ({ ...prev, telephone2: cleanedValue }));

      // Valider le deuxième numéro de téléphone en temps réel seulement s'il est renseigné
      if (cleanedValue && cleanedValue.length < 8) {
        setPhone2Error("8 chiffres requis");
      } else {
        setPhone2Error("");
      }
    } else {
      setFormData((prev) => ({ ...prev, telephone: cleanedValue }));

      // Valider le numéro de téléphone en temps réel
      if (cleanedValue.length < 8) {
        setPhoneError("8 chiffres requis");
      } else {
        setPhoneError("");
      }
    }
  };

  const handleAssuranceChange = (e) => {
    const value = e.target.value;

    // N'autoriser que les chiffres et le point décimal
    const cleanedValue = value.replace(/[^\d.]/g, '');

    // S'assurer qu'il n'y a qu'un seul point décimal
    const parts = cleanedValue.split('.');
    if (parts.length > 2) {
      return; // Plus d'un point décimal, ne pas mettre à jour
    }

    const newFormData = {
      ...formData,
      assurance: cleanedValue
    };

    // Si une valeur d'assurance est saisie et qu'aucune date de validité n'est définie, calculer automatiquement
    if (cleanedValue && !formData.date_validite_assurance) {
      newFormData.date_validite_assurance = calculateDateValidite();
    }

    // Si l'assurance est supprimée, supprimer aussi la date de validité
    if (!cleanedValue) {
      newFormData.date_validite_assurance = "";
    }

    setFormData(newFormData);
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };

      // Valider la correspondance des mots de passe en temps réel
      if (name === 'password' || name === 'confirmPassword') {
        if (newData.password && newData.confirmPassword && newData.password !== newData.confirmPassword) {
          setPasswordError("Les mots de passe ne correspondent pas");
        } else if (newData.password && newData.password.length < 6) {
          setPasswordError("Le mot de passe doit contenir au moins 6 caractères");
        } else {
          setPasswordError("");
        }
      }

      return newData;
    });
  };

  const validateForm = () => {
    const { nom, prenom, telephone, telephone2, email, assurance, date_validite_assurance, password, confirmPassword } = formData;

    // Vérification des champs obligatoires
    if (!nom.trim() || !prenom.trim() || !telephone) {
      setMessage("Les champs Nom, Prénom et Téléphone sont obligatoires.");
      return false;
    }

    if (telephone.length !== 8) {
      setPhoneError("Le numéro de téléphone doit contenir exactement 8 chiffres");
      return false;
    }

    // Validation du deuxième téléphone s'il est renseigné
    if (telephone2 && telephone2.length !== 8) {
      setPhone2Error("Le deuxième numéro de téléphone doit contenir exactement 8 chiffres");
      return false;
    }

    // Validation de l'email seulement s'il est renseigné
    if (email && email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setMessage("Veuillez entrer une adresse email valide.");
        return false;
      }
    }

    // Validation de l'assurance
    if (assurance && isNaN(parseFloat(assurance))) {
      setMessage("Le montant de l'assurance doit être un nombre valide.");
      return false;
    }

    // Validation de la date de validité si l'assurance est renseignée
    if (assurance && !date_validite_assurance) {
      setMessage("Veuillez spécifier une date de validité pour l'assurance.");
      return false;
    }

    // Validation du mot de passe
    if (password || confirmPassword) {
      if (password !== confirmPassword) {
        setPasswordError("Les mots de passe ne correspondent pas.");
        return false;
      }
      if (password.length < 6) {
        setPasswordError("Le mot de passe doit contenir au moins 6 caractères.");
        return false;
      }
    }

    return true;
  };

  // Fonction pour sauvegarder - CORRIGÉE avec date de naissance
  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      let imageToSend = formData.image;

      // Compresser l'image seulement si c'est une nouvelle image (pas l'image par défaut)
      if (formData.image && formData.image !== 'https://i.ibb.co/j8Vbvkb/anonime.jpg' && formData.image.startsWith('data:image')) {
        try {
          imageToSend = await compressImage(formData.image, 800, 0.7);
        } catch (compressError) {
          console.warn('Échec de la compression, utilisation de l\'image originale');
          imageToSend = formData.image;
        }
      }

      // Préparer les données pour l'API
      const updatedData = {
        nom: formData.nom.trim(),
        prenom: formData.prenom.trim(),
        phone: formData.telephone,
        // Email optionnel
        email: formData.email && formData.email.trim() !== "" ? formData.email.trim() : null,
        // Deuxième téléphone optionnel
        ...(formData.telephone2 && formData.telephone2.trim() !== "" && { phone2: formData.telephone2 }),
        // Date de naissance optionnelle
        ...(formData.dateNaissance && { date_naissance: formatDateForAPI(formData.dateNaissance) }),
        // Assurance optionnelle
        ...(formData.assurance && { assurance: parseFloat(formData.assurance) }),
        ...(formData.assurance && formData.date_validite_assurance && {
          date_validite_assurance: formatDateForAPI(formData.date_validite_assurance)
        }),
        // Si assurance est supprimée, envoyer null
        ...(!formData.assurance && {
          assurance: null,
          date_validite_assurance: null
        }),
        // Cours et groupe optionnels
        ...(formData.ecole_id && formData.ecole_id !== "no-course" && { cour_id: formData.ecole_id }),
        ...(formData.groupe_id && formData.groupe_id !== "no-group" && { groupe_id: formData.groupe_id }),
        // Autres champs
        adresse: formData.adresse,
        // Image (si différente de l'image par défaut)
        ...(imageToSend && imageToSend !== 'https://i.ibb.co/j8Vbvkb/anonime.jpg' && { image: imageToSend }),
        // Favori
        favorie: formData.favorie ? 1 : 0,
        // Mot de passe (seulement s'il est modifié)
        ...(formData.password && { password: formData.password })
      };




      // Envoyer la mise à jour
      await axios.put(`${API_BASE_URL}/adherents/${id}`, updatedData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Recharger les données depuis le serveur pour s'assurer d'avoir les dernières données
      const refreshedResponse = await axios.get(`${API_BASE_URL}/adherents/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const refreshedData = refreshedResponse.data;

      const refreshedProfile = {
        nom: refreshedData.nom || '',
        prenom: refreshedData.prenom || '',
        email: refreshedData.email || '',
        telephone: refreshedData.phone || '',
        telephone2: refreshedData.phone2 || '',
        dateNaissance: formatDateForInput(refreshedData.date_naissance) || '', // Récupération date_naissance
        adresse: refreshedData.adresse || '',
        assurance: refreshedData.assurance?.toString() || '',
        date_validite_assurance: formatDateForInput(refreshedData.date_validite_assurance) || '',
        ecole_id: refreshedData.ecole_id?.toString() || '',
        groupe_id: refreshedData.groupe_id?.toString() || '',
        image: refreshedData.image || 'https://i.ibb.co/j8Vbvkb/anonime.jpg',
        favorie: refreshedData.favorie === 1 || refreshedData.favorie === true,
        password: refreshedData.password || '',
        confirmPassword: refreshedData.password || '',
      };

      setProfile(refreshedProfile);
      setFormData(refreshedProfile);
      setImagePreview(refreshedProfile.image);
      setIsEditing(false);
      setMessage("Profil mis à jour avec succès !");

      // Effacer le message après 3 secondes
      setTimeout(() => setMessage(""), 3000);

    } catch (error) {
      console.error('Error updating profile:', error);
      if (error.response?.status === 413) {
        setMessage("L'image est trop volumineuse. Veuillez utiliser une image plus petite.");
      } else {
        setMessage("Erreur lors de la mise à jour du profil");
      }
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setImagePreview(profile.image);
    setPhoneError("");
    setPhone2Error("");
    setPasswordError("");
    setMessage("");
    setIsEditing(false);
  };

  // Vérifier si le formulaire est valide pour désactiver le bouton
  const isFormValid = () => {
    const { nom, prenom, telephone, telephone2 } = formData;

    return !phoneError &&
      !phone2Error &&
      !passwordError &&
      telephone.length === 8 &&
      nom.trim() !== "" &&
      prenom.trim() !== "";
  };

  // Trouver le nom du cours et du groupe pour l'affichage
  const getCoursName = () => {
    if (!profile.ecole_id) return 'Non renseigné';
    const coursItem = cours.find(c => c.id.toString() === profile.ecole_id);
    return coursItem ? coursItem.nom : 'Non renseigné';
  };

  const getGroupeName = () => {
    if (!profile.groupe_id) return 'Non renseigné';
    const groupeItem = groupes.find(g => g.id.toString() === profile.groupe_id);
    return groupeItem ? groupeItem.nom : 'Non renseigné';
  };

  const handlePrint = () => {
    // Créer une fenêtre d'impression dédiée
    const printWindow = window.open('', '_blank');

    // Créer le contenu HTML pour l'impression
    const printContent = document.createElement('div');
    printContent.style.cssText = `
      position: fixed;
      left: -10000px;
      top: 0;
    `;
    document.body.appendChild(printContent);

    // Ajouter la fiche au contenu
    const ficheContainer = document.createElement('div');
    ficheContainer.id = 'print-container';
    printContent.appendChild(ficheContainer);

    // Rendre la fiche dans le conteneur
    const printRoot = document.createElement('div');
    printRoot.innerHTML = `
      <div id="print-root"></div>
    `;
    ficheContainer.appendChild(printRoot);

    // Ajouter le composant InscriptionFiche via un rendu temporaire
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          @media print {
            @page {
              size: A4;
              margin: 0 !important;
            }
            body {
              margin: 15mm !important;
              padding: 0 !important;
            }
          }
          body {
            margin: 0;
            padding: 0;
            background: white;
            color: black;
            font-family: Arial, sans-serif;
          }
        </style>
      </head>
      <body>
        <div id="content"></div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(tempDiv.innerHTML);
    printWindow.document.title = " ";
    printWindow.document.close();

    // Ajouter le contenu de la fiche
    const contentDiv = printWindow.document.getElementById('content');
    const previewContent = document.getElementById(`preview-${id}`);
    if (previewContent) {
      contentDiv.innerHTML = previewContent.innerHTML;
    }

    // Appliquer les styles d'impression
    const style = printWindow.document.createElement('style');
    style.textContent = `
      @media print {
        @page {
          size: A4;
          margin: 0 !important;
        }
        body {
          margin: 15mm !important;
          padding: 0 !important;
        }
      }
    `;
    printWindow.document.head.appendChild(style);

    // Attendre un peu puis imprimer
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      // Nettoyer après impression
      setTimeout(() => {
        printWindow.close();
        document.body.removeChild(printContent);
      }, 100);
    }, 500);

    setIsPrintDialogOpen(false);
  };

  const handleExportPDF = async () => {
    setIsGeneratingPDF(true);

    try {
      // Créer un élément temporaire pour le rendu
      const tempDiv = document.createElement('div');
      tempDiv.style.cssText = `
        position: fixed;
        left: -10000px;
        top: 0;
        width: 210mm;
        background: white;
      `;
      document.body.appendChild(tempDiv);

      // Ajouter la fiche au conteneur temporaire
      const previewContent = document.getElementById(`preview-${id}`);
      if (previewContent) {
        tempDiv.innerHTML = previewContent.innerHTML;
      }

      // Attendre un peu pour le rendu
      await new Promise(resolve => setTimeout(resolve, 100));

      // Utiliser html2canvas pour capturer le contenu
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: 210 * 3.78,
        height: tempDiv.scrollHeight
      });

      // Nettoyer l'élément temporaire
      document.body.removeChild(tempDiv);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      // Télécharger le PDF
      pdf.save(`fiche-${profile.nom}-${profile.prenom}.pdf`);

      setIsPrintDialogOpen(false);
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
      alert("Erreur lors de la génération du PDF. Veuillez réessayer.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (isLoading) {
    return <div className="profile-container">Chargement du profil...</div>;
  }

  return (
    <div className="profile-container">
      <h1 className="profile-title">
        <User className="profile-icon" />
        Profil Utilisateur
      </h1>

      {message && (
        <div className={`message ${message.includes("Erreur") ? "error" : "success"}`}>
          {message}
        </div>
      )}

      <div className="profile-image-section">
        <div className="profile-image-container">
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="Profile"
              className="profile-image"
              onError={(e) => {
                console.error('Erreur de chargement de l\'image:', imagePreview);
                e.target.src = 'https://i.ibb.co/j8Vbvkb/anonime.jpg';
              }}
            />
          ) : (
            <div className="profile-image-placeholder">
              <User className="profile-icon" />
            </div>
          )}
        </div>
        {isEditing && (
          <div className="image-controls">
            <Button
              type="button"
              onClick={openCamera}
              className="camera-button"
            >
              <Camera className="w-4 h-4 mr-2" />
              Prendre photo
            </Button>
          </div>
        )}
      </div>

      {/* Modal de la caméra */}
      {showCameraModal && (
        <div className="camera-modal">
          <div className="camera-modal-content">
            <div className="camera-modal-header">
              <h3>Prendre une photo</h3>
              <Button
                onClick={closeCamera}
                variant="ghost"
                size="sm"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="camera-preview">
              {cameraError ? (
                <div className="camera-error">
                  {cameraError}
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="camera-video"
                />
              )}

              <canvas
                ref={canvasRef}
                style={{ display: 'none' }}
              />
            </div>

            {!cameraError && isCameraActive && (
              <div className="camera-controls">
                <Button
                  onClick={takePhoto}
                  className="take-photo-btn"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Prendre la photo
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="profile-fields">
        <div className="profile-field">
          <Label htmlFor="email">Email</Label>
          {isEditing ? (
            <Input
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Email optionnel"
            />
          ) : (
            <p>{profile.email || 'Non renseigné'}</p>
          )}
        </div>

        <div className="profile-field">
          <Label htmlFor="nom" className="required">Nom</Label>
          {isEditing ? (
            <Input
              id="nom"
              name="nom"
              value={formData.nom}
              onChange={handleInputChange}
              required
            />
          ) : (
            <p>{profile.nom}</p>
          )}
        </div>

        <div className="profile-field">
          <Label htmlFor="prenom" className="required">Prénom</Label>
          {isEditing ? (
            <Input
              id="prenom"
              name="prenom"
              value={formData.prenom}
              onChange={handleInputChange}
              required
            />
          ) : (
            <p>{profile.prenom}</p>
          )}
        </div>

        {/* Champ Date de Naissance */}
        <div className="profile-field">
          <Label htmlFor="dateNaissance">Date de naissance</Label>
          {isEditing ? (
            <Input
              id="dateNaissance"
              name="dateNaissance"
              type="date"
              value={formData.dateNaissance}
              onChange={handleInputChange}
              max={getTodayDate()}
            />
          ) : (
            <p>{formatDisplayDate(profile.dateNaissance)}</p>
          )}
        </div>

        <div className="profile-field">
          <Label htmlFor="adresse">Adresse</Label>
          {isEditing ? (
            <Input
              id="adresse"
              name="adresse"
              value={formData.adresse}
              onChange={handleInputChange}
            />
          ) : (
            <p>{profile.adresse || 'Non renseignée'}</p>
          )}
        </div>

        {/* Premier téléphone obligatoire */}
        <div className="profile-field">
          <Label htmlFor="telephone" className="required">Téléphone</Label>
          {isEditing ? (
            <div className="phone-field">
              <Input
                id="telephone"
                name="telephone"
                value={formData.telephone}
                onChange={(e) => handlePhoneChange(e, false)}
                className={phoneError ? "error" : ""}
                maxLength={8}
                placeholder="8 chiffres"
              />
              {phoneError && <div className="error-text">{phoneError}</div>}
              <div className="char-count">{formData.telephone.length}/8 chiffres</div>
            </div>
          ) : (
            <p>{profile.telephone || 'Non renseigné'}</p>
          )}
        </div>

        {/* Deuxième téléphone optionnel */}
        <div className="profile-field">
          <Label htmlFor="telephone2">Deuxième téléphone (optionnel)</Label>
          {isEditing ? (
            <div className="phone-field">
              <Input
                id="telephone2"
                name="telephone2"
                value={formData.telephone2}
                onChange={(e) => handlePhoneChange(e, true)}
                className={phone2Error ? "error" : ""}
                maxLength={8}
                placeholder="8 chiffres (optionnel)"
              />
              {phone2Error && <div className="error-text">{phone2Error}</div>}
              <div className="char-count">{formData.telephone2.length}/8 chiffres</div>
            </div>
          ) : (
            <p>{profile.telephone2 || 'Non renseigné'}</p>
          )}
        </div>

        {/* Sélection du cours */}
        <div className="profile-field">
          <Label htmlFor="cours">Cours (optionnel)</Label>
          {isEditing ? (
            <Select
              value={formData.ecole_id}
              onValueChange={(value) => handleSelectChange('ecole_id', value)}
              disabled={loadingCours}
            >
              <SelectTrigger>
                <SelectValue placeholder={loadingCours ? "Chargement des cours..." : "Sélectionner un cours"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="no-course">Aucun cours</SelectItem>
                {cours.map((cour) => (
                  <SelectItem key={cour.id} value={cour.id.toString()}>
                    {cour.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <p>{getCoursName()}</p>
          )}
        </div>

        {/* Sélection du groupe (uniquement si un cours est sélectionné) */}
        {(isEditing ? formData.ecole_id && formData.ecole_id !== "no-course" : profile.ecole_id) && (
          <div className="profile-field">
            <Label htmlFor="groupe">Groupe (optionnel)</Label>
            {isEditing ? (
              <Select
                value={formData.groupe_id}
                onValueChange={(value) => handleSelectChange('groupe_id', value)}
                disabled={loadingGroupes}
              >
                <SelectTrigger>
                  <SelectValue placeholder={
                    loadingGroupes ? "Chargement des groupes..." :
                      groupes.length === 0 ? "Aucun groupe disponible" : "Sélectionner un groupe"
                  } />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="no-group">Aucun groupe</SelectItem>
                  {groupes.map((groupe) => (
                    <SelectItem key={groupe.id} value={groupe.id.toString()}>
                      {groupe.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <p>{getGroupeName()}</p>
            )}
          </div>
        )}

        {/* Champ Favori */}
        <div className="profile-field">
          <Label htmlFor="favorie">Favori</Label>
          {isEditing ? (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="favorie"
                checked={formData.favorie}
                onChange={(e) => setFormData(prev => ({ ...prev, favorie: e.target.checked }))}
                className="h-5 w-5 rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
              />
              <span className="text-sm text-gray-600">Marquer comme favori</span>
              {formData.favorie && <Star className="h-5 w-5" style={{ color: '#FFD700', fill: '#FFD700' }} />}
            </div>
          ) : (
            <p className="flex items-center gap-2">
              {profile.favorie ? (
                <><Star className="h-5 w-5" style={{ color: '#FFD700', fill: '#FFD700' }} /> Oui</>
              ) : (
                <><Star className="h-5 w-5" style={{ color: '#D3D3D3' }} /> Non</>
              )}
            </p>
          )}
        </div>

        {/* Champs mot de passe en mode édition */}
        {isEditing && (
          <>
            <div className="profile-field">
              <Label htmlFor="password">Nouveau mot de passe (optionnel)</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handlePasswordChange}
                  placeholder="Laissez vide pour ne pas changer"
                  className={(passwordError && formData.password ? "error" : "") + " pr-10"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="profile-field">
              <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={formData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirmer le nouveau mot de passe"
                  className={(passwordError && formData.confirmPassword ? "error" : "") + " pr-10"}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {passwordError && (formData.password || formData.confirmPassword) && (
                <div className="error-text">{passwordError}</div>
              )}
            </div>
          </>
        )}
      </div>

      <div className="profile-buttons">
        {isEditing ? (
          <>
            <Button
              onClick={handleSave}
              className="profile-button profile-button-save"
              disabled={!isFormValid()}
            >
              Sauvegarder
            </Button>
            <Button
              onClick={handleCancel}
              className="profile-button profile-button-cancel"
            >
              Annuler
            </Button>
          </>
        ) : (
          isAutorised && (
            <div className="flex gap-2">
              <Button
                onClick={() => setIsPrintDialogOpen(true)}
                className="profile-button"
                style={{ backgroundColor: '#fff', color: '#000', border: '1px solid #D9D932' }}
              >
                <Printer className="w-4 h-4 mr-2" />
                Imprimer
              </Button>
              <Button
                onClick={() => setIsEditing(true)}
                className="profile-button profile-button-save"
              >
                Modifier
              </Button>
            </div>
          )
        )}
      </div>

      <div className="required-note">
        * Champs obligatoires
      </div>

      <div className="mt-8">
        <AssuranceInfoBlock adherentId={id} />
      </div>

      {/* Modal compacte pour impression */}
      <Dialog open={isPrintDialogOpen} onOpenChange={setIsPrintDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Printer className="h-5 w-5" />
                Options d'impression
              </DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsPrintDialogOpen(false)}
                className="h-6 w-6"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="py-4">
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid #D9D932',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: profile?.image ? 'transparent' : '#f0f0f0',
                    flexShrink: 0
                  }}
                >
                  {profile?.image ? (
                    <img
                      src={profile.image}
                      alt={`${profile.nom} ${profile.prenom}`}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.src = 'https://i.ibb.co/j8Vbvkb/anonime.jpg';
                      }}
                    />
                  ) : (
                    <User className="h-5 w-5" style={{ color: '#D9D932' }} />
                  )}
                </div>
                <div>
                  <p className="font-semibold">{profile?.nom} {profile?.prenom}</p>
                  <p className="text-sm text-gray-600">{profile?.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {/* ID Badge removed at user request */}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-medium text-sm mb-2 text-gray-700">Aperçu rapide :</h3>
              <div className="text-xs text-gray-600 space-y-1">
                <div className="flex">
                  <span className="w-32 font-medium">Nom complet:</span>
                  <span>{profile?.nom} {profile?.prenom}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Téléphone:</span>
                  <span>{profile?.telephone || 'Non renseigné'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Date naissance:</span>
                  <span>{formatDisplayDate(profile?.dateNaissance)}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Assurance:</span>
                  <span>Multiple (voir popup)</span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-3">
                <QrCode className="h-5 w-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-800 font-medium mb-1">ℹ️ QR Code inclus</p>
                  <p className="text-xs text-yellow-700">
                    Un QR code sera généré sur la fiche. En le scannant, vous serez redirigé vers l'interface de vérification.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              onClick={() => setIsPrintDialogOpen(false)}
              style={{
                borderColor: '#D9D932',
                color: '#000'
              }}
              className="hover:bg-yellow-50 flex-1 sm:flex-none"
            >
              Annuler
            </Button>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button
                onClick={handleExportPDF}
                disabled={isGeneratingPDF}
                style={{
                  backgroundColor: '#000',
                  color: '#fff',
                  border: '1px solid #000'
                }}
                className="hover:bg-gray-800 flex-1 sm:flex-none min-w-[140px]"
              >
                {isGeneratingPDF ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Création PDF...</span>
                  </div>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger PDF
                  </>
                )}
              </Button>

              <Button
                onClick={handlePrint}
                style={{
                  backgroundColor: '#D9D932',
                  color: '#000',
                  border: '1px solid #D9D932'
                }}
                className="hover:bg-yellow-600 flex-1 sm:flex-none min-w-[140px]"
              >
                <Printer className="h-4 w-4 mr-2" />
                Imprimer
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Contenu caché pour l'aperçu et l'impression */}
      <div
        id={`preview-${id}`}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '0',
          width: '210mm',
          background: 'white'
        }}
      >
        <InscriptionFiche
          adherent={{
            ...profile,
            id: id,
            phone: profile.telephone,
            phone2: profile.telephone2,
            date_naissance: profile.dateNaissance,
            date_validite_assurance: profile.date_validite_assurance,
            password: profile.password
          }}
        />
      </div>
    </div>
  );
};

export default Cordonner;