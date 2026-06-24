import { useState, useEffect } from "react";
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
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Shield } from "lucide-react";

// Fonction pour générer un email aléatoire basé sur nom et prénom
const generateRandomEmail = (nom, prenom) => {
  if (!nom || !prenom) return "";

  // Nettoyer les noms (supprimer les accents et caractères spéciaux)
  const cleanNom = nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Supprimer les accents
    .replace(/[^a-z0-9]/g, ""); // Supprimer tout ce qui n'est pas alphanumérique

  const cleanPrenom = prenom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

  // Générer un nombre aléatoire de 4 chiffres
  const randomNumber = Math.floor(1000 + Math.random() * 9000);

  // Retourner l'email formaté
  return `${cleanPrenom}${cleanNom}${randomNumber}@gmail.com`;
};

const AddAdherent = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phone2, setPhone2] = useState("");
  const [password, setPassword] = useState("");
  const [assurance, setAssurance] = useState("");
  const [dateValiditeAssurance, setDateValiditeAssurance] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [phone2Error, setPhone2Error] = useState("");
  const [dateNaissanceError, setDateNaissanceError] = useState("");
  const [emailError, setEmailError] = useState("");

  // Nouveau state pour favori
  const [favorie, setFavorie] = useState(false);

  const [cours, setCours] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [selectedCours, setSelectedCours] = useState("");
  const [selectedGroupe, setSelectedGroupe] = useState("");
  const [loadingCours, setLoadingCours] = useState(false);
  const [loadingGroupes, setLoadingGroupes] = useState(false);

  // Nouveaux états pour le paiement d'assurance
  const [typePaiementAssurance, setTypePaiementAssurance] = useState("");
  const [banque, setBanque] = useState("");
  const [numeroCompte, setNumeroCompte] = useState("");
  const [detailsPaiement, setDetailsPaiement] = useState("");

  const navigate = useNavigate();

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
      if (!selectedCours) {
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

  // Validation de l'email
  useEffect(() => {
    const validateEmail = () => {
      if (!email.trim()) {
        setEmailError("L'email est obligatoire");
        return false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setEmailError("Format d'email invalide");
        return false;
      } else {
        setEmailError("");
        return true;
      }
    };

    validateEmail();
  }, [email]);

  // Fonction pour générer un email aléatoire
  const handleGenerateEmail = () => {
    if (!nom.trim() || !prenom.trim()) {
      alert("Veuillez d'abord saisir le nom et le prénom");
      return;
    }

    const generatedEmail = generateRandomEmail(nom, prenom);
    setEmail(generatedEmail);
  };

  // Générer automatiquement l'email quand le nom et prénom sont remplis
  useEffect(() => {
    if (nom.trim() && prenom.trim() && !email) {
      const generatedEmail = generateRandomEmail(nom, prenom);
      setEmail(generatedEmail);
    }
  }, [nom, prenom]);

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

  const handleAssuranceChange = (e) => {
    const value = e.target.value;
    const cleanedValue = value.replace(/[^\d.]/g, '');

    const parts = cleanedValue.split('.');
    if (parts.length > 2) {
      return;
    }

    setAssurance(cleanedValue);

    if (cleanedValue && !dateValiditeAssurance) {
      const today = new Date();
      const oneYearLater = new Date(today.setFullYear(today.getFullYear() + 1));
      const formattedDate = oneYearLater.toISOString().split('T')[0];
      setDateValiditeAssurance(formattedDate);
    }
  };

  const handleDateNaissanceChange = (e) => {
    const value = e.target.value;
    setDateNaissance(value);

    // Validation basique de la date de naissance
    if (value) {
      const birthDate = new Date(value);
      const today = new Date();
      const minDate = new Date();
      minDate.setFullYear(today.getFullYear() - 100); // 100 ans maximum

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

  const handleCoursChange = (value) => {
    setSelectedCours(value);
    setSelectedGroupe("");
  };

  // Fonction pour gérer le changement de type de paiement
  const handleTypePaiementChange = (value) => {
    setTypePaiementAssurance(value);
    // Réinitialiser les champs liés si le type de paiement change
    if (value !== 'virement' && value !== 'cheque') {
      setBanque("");
      setNumeroCompte("");
    }
  };

  // Fonction pour inscrire l'utilisateur
  const registerUser = async () => {
    try {
      // Récupérer le token du localStorage


      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }

      const response = await axios.post(`${API_BASE_URL}/users/register`, {
        email: email.trim(),
        password: password.trim(),
        role: "client",
        nom: nom.trim(),
        prenom: prenom.trim(),
        phone: phone.trim()
      }, {
        headers: {
          'Authorization': `Bearer ${token}` // ← AJOUT DU TOKEN ICI
        }
      });
      return response.data;
    } catch (error) {
      console.error("Erreur lors de l'inscription:", error);
      throw error;
    }
  };

  const handleAdd = async () => {
    // Validation des champs obligatoires
    if (!nom || !prenom || !email || !phone || !password) {
      alert("Les champs Nom, Prénom, Email, Téléphone et Mot de passe sont requis.");
      return;
    }

    if (phone.length !== 8) {
      setPhoneError("Le numéro de téléphone doit contenir exactement 8 chiffres");
      return;
    }

    if (phone2 && phone2.length !== 8) {
      setPhone2Error("Le deuxième numéro de téléphone doit contenir exactement 8 chiffres");
      return;
    }

    if (dateNaissanceError) {
      alert("Veuillez corriger la date de naissance");
      return;
    }

    if (emailError) {
      alert("Veuillez corriger l'email");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      // Étape 1: Inscrire l'utilisateur
      setMessage("Création du compte utilisateur...");
      const userData = await registerUser();

      // Récupérer l'ID de l'utilisateur créé
      const userId = userData.userId || userData.id || userData.user?.id;

      if (!userId) {
        throw new Error("Impossible de récupérer l'ID de l'utilisateur créé");
      }

      // Nettoyer les données - s'assurer que ce sont des strings simples
      const cleanBanque = typeof banque === 'string' ? banque.trim() : '';
      const cleanNumeroCompte = typeof numeroCompte === 'string' ? numeroCompte.trim() : '';
      const cleanDetailsPaiement = typeof detailsPaiement === 'string' ? detailsPaiement.trim() : '';

      // Données complètes AVEC TOUS les champs de paiement ET l'ID utilisateur
      const adherentData = {
        nom: nom.trim(),
        prenom: prenom.trim(),
        phone: phone.trim(),
        password: password.trim(),
        role: "participant",
        user_id: userId, // Ajout de l'ID utilisateur
        // Email optionnel (déjà dans le compte utilisateur)
        ...(email && email.trim() !== '' && { email: email.trim() }),
        // Deuxième téléphone optionnel
        ...(phone2 && phone2.trim() !== '' && { phone2: phone2.trim() }),
        // Date de naissance optionnelle
        ...(dateNaissance && { date_naissance: dateNaissance }),
        // Assurance optionnelle
        ...(assurance && { assurance: parseFloat(assurance) }),
        ...(assurance && dateValiditeAssurance && { date_validite_assurance: dateValiditeAssurance }),
        // Cours et groupes
        ...(selectedCours && selectedCours !== "no-course" && { ecole_id: selectedCours }),
        ...(selectedGroupe && selectedGroupe !== "no-group" && { groupe_id: selectedGroupe }),
        // TOUS LES CHAMPS DE PAIEMENT (nettoyés)
        ...(typePaiementAssurance && { type_paiement_assurance: typePaiementAssurance }),
        ...(cleanBanque !== '' && { banque: cleanBanque }),
        ...(cleanNumeroCompte !== '' && { numero_compte: cleanNumeroCompte }),
        ...(cleanDetailsPaiement !== '' && { details_paiement: cleanDetailsPaiement }),
        // Ajout du champ favori (1 pour true, 0 pour false)
        favorie: favorie ? 1 : 0
      };

      // Étape 2: Créer l'adhérent avec l'ID utilisateur
      setMessage("Création de l'adhérent...");
      const response = await axios.post(`${API_BASE_URL}/adherents`, adherentData,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      setMessage("Adhérent ajouté avec succès ! Compte utilisateur créé.");
      setTimeout(() => {
        navigate(`/utilisateurs/adherents`);
      }, 1500);
    } catch (error) {
      console.error("Erreur détaillée:", error);

      let errorMessage = "Erreur lors de l'ajout";

      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;

        if (status === 409 || (data?.message && data.message.toLowerCase().includes("existe"))) {
          errorMessage = "Cet email est déjà utilisé. Essayez un autre email ou connectez-vous.";

          // Regénérer un nouvel email et demander si on veut réessayer
          const newEmail = generateRandomEmail(nom, prenom);
          const shouldRetry = window.confirm(
            `${errorMessage}\n\nVoulez-vous réessayer avec un nouvel email généré automatiquement?\n\nNouvel email proposé: ${newEmail}`
          );

          if (shouldRetry) {
            setEmail(newEmail);
            // Délai pour permettre la mise à jour de l'email
            setTimeout(() => {
              handleAdd();
            }, 100);
            return;
          }
        } else {
          errorMessage = "Erreur: " + (data?.message || error.response.statusText || errorMessage);
        }
      } else {
        errorMessage = "Erreur de connexion au serveur";
      }

      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/utilisateurs/adherents");
  };

  // Calcul de la date maximale (aujourd'hui) et minimale (il y a 100 ans)
  const today = new Date().toISOString().split('T')[0];
  const minDate = new Date();
  minDate.setFullYear(minDate.getFullYear() - 100);
  const minDateString = minDate.toISOString().split('T')[0];

  return (
    <Card className="max-w-2xl mx-auto mt-8">
      <CardHeader className="bg-blue-50">
        <CardTitle className="text-center">Ajouter un Adhérent</CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {message && (
            <div className={`text-center p-2 rounded-md ${message.includes("Erreur")
              ? "bg-red-100 text-red-700"
              : message.includes("succès")
                ? "bg-green-100 text-green-700"
                : "bg-blue-100 text-blue-700"
              }`}>
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="nom">Nom *</Label>
              <Input
                id="nom"
                placeholder="Nom"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                className="w-full"
              />
            </div>

            <div>
              <Label htmlFor="prenom">Prénom *</Label>
              <Input
                id="prenom"
                placeholder="Prénom"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          {/* Champ date de naissance */}
          <div>
            <Label htmlFor="date_naissance">Date de naissance (optionnel)</Label>
            <Input
              id="date_naissance"
              type="date"
              value={dateNaissance}
              onChange={handleDateNaissanceChange}
              className={`w-full ${dateNaissanceError ? "border-red-500" : ""}`}
              max={today}
              min={minDateString}
            />
            {dateNaissanceError && (
              <div className="text-red-500 text-sm mt-1 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {dateNaissanceError}
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1">
              Date de naissance de l'adhérent
            </div>
          </div>

          {/* Champ email OBLIGATOIRE avec génération automatique */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <Label htmlFor="email">Email *</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateEmail}
                disabled={!nom.trim() || !prenom.trim()}
                className="text-xs h-7"
              >
                Régénérer l'email
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                id="email"
                placeholder="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`flex-1 ${emailError ? "border-red-500" : ""}`}
              />
            </div>
            {emailError && (
              <div className="text-red-500 text-sm mt-1 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {emailError}
              </div>
            )}
            <div className="text-xs text-gray-500 mt-1">
              Un compte utilisateur sera créé avec cet email • Généré automatiquement
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Premier téléphone obligatoire */}
            <div>
              <Label htmlFor="phone">Téléphone * (8 chiffres)</Label>
              <Input
                id="phone"
                placeholder="Téléphone"
                value={phone}
                onChange={(e) => handlePhoneChange(e, false)}
                className={`w-full ${phoneError ? "border-red-500" : ""}`}
                maxLength={8}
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

            {/* Deuxième téléphone optionnel */}
            <div>
              <Label htmlFor="phone2">Deuxième téléphone (optionnel - 8 chiffres)</Label>
              <Input
                id="phone2"
                placeholder="Deuxième téléphone"
                value={phone2}
                onChange={(e) => handlePhoneChange(e, true)}
                className={`w-full ${phone2Error ? "border-red-500" : ""}`}
                maxLength={8}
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

          <div>
            <Label htmlFor="password">Mot de passe *</Label>
            <Input
              id="password"
              placeholder="Mot de passe"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full"
            />
            <div className="text-xs text-gray-500 mt-1">
              Minimum 6 caractères
            </div>
          </div>

          {/* Section Assurance */}
          {/* Section Assurance */}
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-blue-600" />
              Informations d'Assurance
            </h3>
            <div className="bg-blue-50 p-4 rounded-md border border-blue-100 flex justify-between items-center">
               <div>
                  <p className="text-sm font-medium text-blue-800">Assurances</p>
                  <p className="text-xs text-blue-600">Vous pourrez ajouter les assurances de l'adhérent après la création de son profil dans l'interface de modification.</p>
               </div>
            </div>
          </div>

          {/* Cours et groupes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cours">Cours (optionnel)</Label>
              <Select
                value={selectedCours}
                onValueChange={handleCoursChange}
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
            </div>

            {selectedCours && selectedCours !== "no-course" && (
              <div className="space-y-2">
                <Label htmlFor="groupe">Groupe (optionnel)</Label>
                <Select
                  value={selectedGroupe}
                  onValueChange={setSelectedGroupe}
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
                {groupes.length === 0 && !loadingGroupes && (
                  <div className="text-xs text-gray-500">
                    Aucun groupe disponible pour ce cours
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 my-4">
            <input
              type="checkbox"
              id="favorie"
              checked={favorie}
              onChange={(e) => setFavorie(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <Label htmlFor="favorie" className="cursor-pointer">Marquer comme favori</Label>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              onClick={handleAdd}
              disabled={loading || phoneError || phone2Error || dateNaissanceError || emailError || !email}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Création en cours...
                </>
              ) : "Ajouter l'adhérent"}
            </Button>
            <Button
              onClick={handleCancel}
              variant="outline"
              type="button"
              className="border-gray-300 hover:bg-gray-100"
            >
              Annuler
            </Button>
          </div>

          <div className="text-xs text-gray-500 text-center mt-4">
            * Champs obligatoires
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AddAdherent;