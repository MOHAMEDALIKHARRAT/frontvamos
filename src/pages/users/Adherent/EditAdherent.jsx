// src/pages/users/Adherent/EditAdherent.jsx
import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { User, Camera, X, Eye, EyeOff } from "lucide-react";
import AssuranceInfoBlock from "./AssuranceInfoBlock";




const EditAdherent = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const { id } = useParams();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [originalEmail, setOriginalEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phone2, setPhone2] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [assurance, setAssurance] = useState("");
  const [dateValiditeAssurance, setDateValiditeAssurance] = useState("");
  const [favorie, setFavorie] = useState(false);
  const [permissionReservation, setPermissionReservation] = useState(false);

  // États pour le mot de passe
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phone2Error, setPhone2Error] = useState("");
  const [dateNaissanceError, setDateNaissanceError] = useState("");
  const [message, setMessage] = useState("");

  const [cours, setCours] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [selectedCours, setSelectedCours] = useState("");
  const [selectedGroupe, setSelectedGroupe] = useState("");
  const [loadingCours, setLoadingCours] = useState(false);
  const [loadingGroupes, setLoadingGroupes] = useState(false);

  const [typePaiementAssurance, setTypePaiementAssurance] = useState("");
  const [banque, setBanque] = useState("");
  const [numeroCompte, setNumeroCompte] = useState("");
  const [detailsPaiement, setDetailsPaiement] = useState("");
  const [image, setImage] = useState('https://i.ibb.co/j8Vbvkb/anonime.jpg');
  const [imagePreview, setImagePreview] = useState('https://i.ibb.co/j8Vbvkb/anonime.jpg');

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

  const navigate = useNavigate();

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

      // Mettre à jour l'image
      setImage(photoDataUrl);
      setImagePreview(photoDataUrl);

      // Fermer la caméra
      stopCamera();
      setShowCameraModal(false);
    }
  }, [stream]);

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

        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };

      img.onerror = () => {
        resolve(base64String);
      };
    });
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const today = new Date().toISOString().split('T')[0];
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 100);
  const minDateString = minDate.toISOString().split('T')[0];

  useEffect(() => {
    const fetchCours = async () => {
      setLoadingCours(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/ecole`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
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

  useEffect(() => {
    const fetchGroupes = async () => {
      if (!selectedCours || selectedCours === "no-course") {
        setGroupes([]);
        setSelectedGroupe("");
        return;
      }

      setLoadingGroupes(true);
      try {
        const response = await axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${selectedCours}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setGroupes(response.data.data || []);
      } catch (error) {
        console.error("Erreur lors du chargement des groupes:", error);
        setMessage("Erreur lors du chargement des groupes");
        setGroupes([]);
      } finally {
        setLoadingGroupes(false);
      }
    };

    fetchGroupes();
  }, [selectedCours]);

  const handleTypePaiementChange = (value) => {
    setTypePaiementAssurance(value);
    if (value !== 'virement' && value !== 'cheque') {
      setBanque("");
      setNumeroCompte("");
    }
  };

  // Validation du mot de passe
  useEffect(() => {
    if (showPasswordFields) {
      if (password && confirmPassword && password !== confirmPassword) {
        setPasswordError("Les mots de passe ne correspondent pas");
      } else if (password && password.length < 6) {
        setPasswordError("Le mot de passe doit contenir au moins 6 caractères");
      } else {
        setPasswordError("");
      }
    }
  }, [password, confirmPassword, showPasswordFields]);

  // Charger les données de l'adhérent
  useEffect(() => {
    const fetchAdherent = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/adherents/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = response.data;

        setNom(data.nom || "");
        setPrenom(data.prenom || "");
        setEmail(data.email || "");
        setOriginalEmail(data.email || "");
        setPhone(data.phone || "");
        setPhone2(data.phone2 || "");
        setAssurance(data.assurance?.toString() || "");
        setFavorie(data.favorie === 1 || data.favorie === true);
        setPermissionReservation(data.permission_reservation === 1 || data.permission_reservation === true);

        const formattedDateNaissance = formatDateForInput(data.date_naissance);
        setDateNaissance(formattedDateNaissance || "");

        const formattedDate = formatDateForInput(data.date_validite_assurance);
        setDateValiditeAssurance(formattedDate || getTodayDate());

        if (data.ecole_id) {
          setSelectedCours(data.ecole_id.toString());
        }
        if (data.groupe_id) {
          setSelectedGroupe(data.groupe_id.toString());
        }

        setTypePaiementAssurance(data.type_paiement_assurance || "");
        setBanque(data.banque || "");
        setNumeroCompte(data.numero_compte || "");
        setDetailsPaiement(data.details_paiement || "");

        const profileImage = data.image || 'https://i.ibb.co/j8Vbvkb/anonime.jpg';
        setImage(profileImage);
        setImagePreview(profileImage);

        setPassword(data.password || "");
        setConfirmPassword(data.password || "");

      } catch (error) {
        console.error("Erreur lors de la récupération de l'adhérent:", error);
        setMessage("Une erreur est survenue lors de la récupération des données.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAdherent();
    }
  }, [id]);

  const handlePhoneChange = (e, isSecondPhone = false) => {
    const value = e.target.value;
    const cleanedValue = value.replace(/\D/g, '').slice(0, 8);

    if (isSecondPhone) {
      setPhone2(cleanedValue);

      if (cleanedValue && cleanedValue.length < 8) {
        setPhone2Error("8 chiffres requis");
      } else {
        setPhone2Error("");
      }
    } else {
      setPhone(cleanedValue);

      if (cleanedValue.length < 8) {
        setPhoneError("8 chiffres requis");
      } else {
        setPhoneError("");
      }
    }
  };

  const handleDateNaissanceChange = (e) => {
    const value = e.target.value;
    setDateNaissance(value);

    if (value) {
      const birthDate = new Date(value);
      const today = new Date();
      const minDate = new Date();
      minDate.setFullYear(today.getFullYear() - 100);

      if (birthDate > today) {
        setDateNaissanceError("La date de naissance ne peut pas être dans le futur");
      } else if (birthDate < minDate) {
        setDateNaissanceError("La date de naissance semble invalide");
      } else {
        setDateNaissanceError("");
      }
    } else {
      setDateNaissanceError("");
    }
  };

  const handleAssuranceChange = (e) => {
    const value = e.target.value;
    const cleanedValue = value.replace(/[^\d.]/g, '');

    const parts = cleanedValue.split('.');
    if (parts.length > 2) {
      return;
    }

    setAssurance(cleanedValue);

    if (cleanedValue && !dateValiditeAssurance) {
      setDateValiditeAssurance(getTodayDate());
    }

    if (!cleanedValue) {
      setDateValiditeAssurance("");
    }
  };

  const handleCoursChange = (value) => {
    setSelectedCours(value);
    setSelectedGroupe("");
  };

  const validateForm = () => {
    if (!nom.trim() || !prenom.trim() || !phone) {
      setMessage("Les champs Nom, Prénom et Téléphone sont obligatoires.");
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

    if (dateNaissanceError) {
      setMessage("Veuillez corriger la date de naissance");
      return false;
    }

    if (email.trim() !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setMessage("Veuillez entrer une adresse email valide.");
        return false;
      }
    }

    if (assurance && isNaN(parseFloat(assurance))) {
      setMessage("Le montant de l'assurance doit être un nombre valide.");
      return false;
    }

    if (assurance && !dateValiditeAssurance) {
      setMessage("Veuillez spécifier une date de validité pour l'assurance.");
      return false;
    }

    // Validation du mot de passe si les champs sont affichés
    if (showPasswordFields) {
      if (password && password.length < 6) {
        setPasswordError("Le mot de passe doit contenir au moins 6 caractères");
        return false;
      }
      if (password && confirmPassword && password !== confirmPassword) {
        setPasswordError("Les mots de passe ne correspondent pas");
        return false;
      }
    }

    return true;
  };

  const handleEdit = async () => {
    if (!validateForm()) {
      return;
    }

    const cleanBanque = typeof banque === 'string' ? banque.trim() : '';
    const cleanNumeroCompte = typeof numeroCompte === 'string' ? numeroCompte.trim() : '';
    const cleanDetailsPaiement = typeof detailsPaiement === 'string' ? detailsPaiement.trim() : '';

    setLoading(true);
    setMessage("");

    try {
      let imageToSend = image;

      // Compresser l'image seulement si c'est une nouvelle image
      if (image && image !== 'https://i.ibb.co/j8Vbvkb/anonime.jpg' && image.startsWith('data:image')) {
        try {
          imageToSend = await compressImage(image, 800, 0.7);
        } catch (compressError) {
          console.warn('Échec de la compression, utilisation de l\'image originale');
        }
      }

      // Préparer les données pour la table adherents
      const updatedAdherent = {
        nom: nom.trim(),
        prenom: prenom.trim(),
        phone,
        email: email.trim() !== "" ? email.trim() : null,
        ...(phone2 && phone2.trim() !== "" && { phone2: phone2 }),
        ...(dateNaissance && { date_naissance: formatDateForAPI(dateNaissance) }),
        ...(assurance && { assurance: parseFloat(assurance) }),
        ...(assurance && dateValiditeAssurance && {
          date_validite_assurance: formatDateForAPI(dateValiditeAssurance)
        }),
        ...(!assurance && {
          assurance: null,
          date_validite_assurance: null
        }),
        ...(selectedCours && selectedCours !== "no-course" && { cour_id: selectedCours }),
        ...(selectedGroupe && selectedGroupe !== "no-group" && { groupe_id: selectedGroupe }),
        ...(typePaiementAssurance && { type_paiement_assurance: typePaiementAssurance }),
        ...(cleanBanque !== '' && { banque: cleanBanque }),
        ...(cleanNumeroCompte !== '' && { numero_compte: cleanNumeroCompte }),
        ...(cleanDetailsPaiement !== '' && { details_paiement: cleanDetailsPaiement }),
        favorie: favorie ? 1 : 0,
        permission_reservation: permissionReservation ? 1 : 0,
        // Image
        ...(imageToSend && imageToSend !== 'https://i.ibb.co/j8Vbvkb/anonime.jpg' && { image: imageToSend }),
        // Ajouter le mot de passe seulement s'il a été modifié
        ...(showPasswordFields && password && { password: password.trim() })
      };

      // 1. Mettre à jour l'adhérent dans la table adherents
      await axios.put(`${API_BASE_URL}/adherents/${id}`, updatedAdherent, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      // 2. Mettre à jour l'utilisateur dans la table users
      const emailChanged = email.trim() !== "" && email.trim() !== originalEmail.trim();
      const passwordChanged = showPasswordFields && password;

      if (emailChanged || passwordChanged) {
        try {
          const userUpdateData = {};
          userUpdateData.email = originalEmail;
          if (emailChanged) userUpdateData.newEmail = email.trim();
          if (passwordChanged) userUpdateData.password = password.trim();

          await axios.put(
            `${API_BASE_URL}/users/update-user`,
            userUpdateData, {
            headers: { 'Authorization': `Bearer ${token}` }
          }
          );
        } catch (userError) {
          console.error("Erreur lors de la mise à jour de l'utilisateur adhérent:", userError);
          if (userError.response?.data?.message?.includes('déjà utilisé')) {
            setMessage("Cet email est déjà utilisé par un autre utilisateur.");
            setLoading(false);
            return;
          }
        }
      }

      setMessage("✅ Adhérent modifié avec succès !");
      setTimeout(() => navigate("/utilisateurs/adherents", { replace: true }), 1500);

    } catch (error) {
      console.error("Erreur lors de la modification de l'adhérent:", error);
      let errorMessage = "Erreur lors de la modification de l'adhérent.";
      if (error.response) {
        if (error.response.status === 409) errorMessage = "Un adhérent avec cet email ou téléphone existe déjà.";
        else if (error.response.data?.message) errorMessage = error.response.data.message;
      }
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/utilisateurs/adherents", { replace: true });
  };

  const isFormValid = () => {
    const basicValid = !loading &&
      !phoneError &&
      !phone2Error &&
      !dateNaissanceError &&
      phone.length === 8 &&
      nom.trim() !== "" &&
      prenom.trim() !== "";

    // Si les champs de mot de passe sont visibles, vérifier aussi les erreurs de mot de passe
    if (showPasswordFields) {
      return basicValid && !passwordError;
    }

    return basicValid;
  };

  return (
    <Card className="max-w-2xl mx-auto mt-8">
      <CardHeader className="bg-blue-50">
        <CardTitle className="text-center" style={{ color: "#000" }}>Modifier un adhérent</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {message && (
            <div className={`text-center p-2 rounded-md ${message.includes("Erreur") || message.includes("erreur")
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
              }`}>
              {message}
            </div>
          )}

          {/* Section Image Profil - Style Cordonner */}
          <div className="flex flex-col items-center mb-8">
            <div
              className="relative w-64 h-64 mb-5 group cursor-pointer"
              style={{
                perspective: '1000px'
              }}
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Aperçu"
                  className="w-full h-full rounded-full object-cover border-4 transition-all duration-300 group-hover:scale-105 shadow-lg"
                  style={{
                    borderColor: '#D9D932',
                    boxShadow: '0 4px 12px rgba(217, 217, 50, 0.3)'
                  }}
                  onError={(e) => {
                    e.target.src = 'https://i.ibb.co/j8Vbvkb/anonime.jpg';
                  }}
                />
              ) : (
                <div
                  className="w-full h-full rounded-full bg-gray-50 flex items-center justify-center border-4"
                  style={{ borderColor: '#D9D932' }}
                >
                  <User size={80} style={{ color: '#D9D932' }} />
                </div>
              )}
            </div>

            <Button
              type="button"
              onClick={openCamera}
              className="flex items-center gap-2 px-6 py-3 h-auto font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              style={{
                backgroundColor: '#D9D932',
                color: '#fff',
                borderColor: '#D9D932',
                borderRadius: '8px'
              }}
            >
              <Camera size={18} />
              Prendre photo
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nom" className="flex items-center">
                Nom <span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="nom"
                placeholder="Nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                className="w-full"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prenom" className="flex items-center">
                Prénom <span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="prenom"
                placeholder="Prénom"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                className="w-full"
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date_naissance">Date de naissance (optionnel)</Label>
            <Input
              id="date_naissance"
              type="date"
              value={dateNaissance}
              onChange={handleDateNaissanceChange}
              className={`w-full ${dateNaissanceError ? "border-red-500" : ""}`}
              max={today}
              min={minDateString}
              disabled={loading}
            />
            {dateNaissanceError && (
              <div className="text-red-500 text-sm mt-1 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {dateNaissanceError}
              </div>
            )}
            <div className="text-xs text-gray-500">
              Date de naissance de l'adhérent
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full"
              disabled={loading}
            />
            <div className="text-xs text-gray-500">
              Note: La modification de l'email mettra également à jour le compte de connexion
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center">
                Téléphone <span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="phone"
                placeholder="Téléphone (8 chiffres)"
                value={phone}
                onChange={(e) => handlePhoneChange(e, false)}
                className={`w-full ${phoneError ? "border-red-500" : ""}`}
                maxLength={8}
                disabled={loading}
              />
              {phoneError && (
                <div className="text-red-500 text-sm mt-1 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {phoneError}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {phone.length}/8 chiffres
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone2">Deuxième téléphone (optionnel)</Label>
              <Input
                id="phone2"
                placeholder="Deuxième téléphone (8 chiffres)"
                value={phone2}
                onChange={(e) => handlePhoneChange(e, true)}
                className={`w-full ${phone2Error ? "border-red-500" : ""}`}
                maxLength={8}
                disabled={loading}
              />
              {phone2Error && (
                <div className="text-red-500 text-sm mt-1 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {phone2Error}
                </div>
              )}
              <div className="text-xs text-gray-500 mt-1">
                {phone2.length}/8 chiffres
              </div>
            </div>
          </div>

          {/* Section Modification du mot de passe */}
          <div className="border-t pt-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Modification du mot de passe</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordFields(!showPasswordFields)}
                disabled={loading}
              >
                {showPasswordFields ? "Masquer" : "Modifier le mot de passe"}
              </Button>
            </div>

            {showPasswordFields && (
              <div className="space-y-4 bg-gray-50 p-4 rounded-md">
                <div className="space-y-2">
                  <Label htmlFor="password">Nouveau mot de passe (optionnel)</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      placeholder="Nouveau mot de passe"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pr-10"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  <div className="text-xs text-gray-500">
                    Laissez vide pour conserver le mot de passe actuel
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      placeholder="Confirmer le mot de passe"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pr-10"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {passwordError && (
                    <div className="text-red-500 text-sm mt-1 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {passwordError}
                    </div>
                  )}
                  <div className="text-xs text-gray-500">
                    Minimum 6 caractères
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section Assurance */}
          <AssuranceInfoBlock adherentId={id} />


          {/* Cours et groupes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cours">Cours (optionnel)</Label>
              <Select
                value={selectedCours}
                onValueChange={handleCoursChange}
                disabled={loadingCours || loading}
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
            </div>

            {selectedCours && selectedCours !== "no-course" && (
              <div className="space-y-2">
                <Label htmlFor="groupe">Groupe (optionnel)</Label>
                <Select
                  value={selectedGroupe}
                  onValueChange={setSelectedGroupe}
                  disabled={loadingGroupes || loading}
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
                {groupes.length === 0 && !loadingGroupes && (
                  <div className="text-xs text-gray-500">
                    Aucun groupe disponible pour ce cours
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 my-4 border-t pt-4">
            <input
              type="checkbox"
              id="favorie"
              checked={favorie}
              onChange={(e) => setFavorie(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={loading}
            />
            <Label htmlFor="favorie" className="cursor-pointer">Marquer comme favori</Label>
          </div>

          <div className="flex items-center space-x-2 my-4 border-t pt-4">
            <input
              type="checkbox"
              id="permission_reservation"
              checked={permissionReservation}
              onChange={(e) => setPermissionReservation(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={loading}
            />
            <Label htmlFor="permission_reservation" className="cursor-pointer">Permission de reservation</Label>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              onClick={handleEdit}
              disabled={!isFormValid()}
              className="bg-blue-600 hover:bg-blue-700"
              style={{ backgroundColor: '#D9D932' }}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Mise à jour...
                </>
              ) : "Sauvegarder"}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              type="button"
              className="border-gray-300 hover:bg-gray-100"
              disabled={loading}
            >
              Annuler
            </Button>
          </div>

          <div className="text-xs text-gray-500 text-center mt-4">
            * Champs obligatoires
          </div>
        </div>

        {/* Modal Caméra */}
        {showCameraModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
              <div className="bg-black text-white px-6 py-4 flex justify-between items-center">
                <h3 className="text-lg font-bold">Prendre une photo</h3>
                <button onClick={closeCamera} className="hover:text-yellow-400 transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="relative aspect-video bg-black flex items-center justify-center">
                {cameraError ? (
                  <div className="text-red-500 text-center p-8">{cameraError}</div>
                ) : (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                )}
                <canvas ref={canvasRef} className="hidden" />
              </div>

              {!cameraError && isCameraActive && (
                <div className="p-6 flex justify-center">
                  <Button
                    onClick={takePhoto}
                    className="flex items-center gap-2 px-8 py-6 rounded-full text-lg shadow-lg hover:scale-105 transition-transform"
                    style={{ backgroundColor: '#D9D932', color: '#000' }}
                  >
                    <Camera size={24} />
                    Capturer
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EditAdherent;