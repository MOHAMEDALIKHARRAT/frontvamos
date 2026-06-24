// AddCoach.jsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import CameraCaptureModal from "@/components/CameraCaptureModal";
import { Camera } from "lucide-react";

const AddCoach = () => {
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [salary_type, setSalaryType] = useState("horaire");
  const [hourly_rate, setHourlyRate] = useState("");
  const [commission_rate, setCommissionRate] = useState("");
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem('authToken');

  // Fonction pour valider et formater le téléphone
  const handlePhoneChange = (e) => {
    const value = e.target.value;

    // N'autoriser que les chiffres
    const numericValue = value.replace(/\D/g, '');

    // Limiter à 8 chiffres maximum
    if (numericValue.length <= 8) {
      setPhone(numericValue);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = (photoDataUrl) => {
    setImage(photoDataUrl);
    setIsCameraOpen(false);
  };

  const handleAdd = async () => {
    // Validation
    if (
      !nom ||
      !prenom ||
      !email ||
      !phone ||
      !password ||
      (salary_type === "horaire" && !hourly_rate) ||
      (salary_type === "commission" && !commission_rate)
    ) {
      alert("Tous les champs sont requis.");
      return;
    }

    // Validation spécifique pour le téléphone (exactement 8 chiffres)
    if (phone.length !== 8) {
      alert("Le numéro de téléphone doit contenir exactement 8 chiffres.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Les mots de passe ne correspondent pas.");
      return;
    }

    if (password.length < 6) {
      alert("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    const newCoach = {
      nom,
      prenom,
      email,
      phone,
      password,
      salary_type,
      hourly_rate,
      commission_rate,
      image
    };

    setLoading(true);

    try {
      // 1. Créer le coach
      const coachResponse = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/coaches`,
        newCoach, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
      );

      setMessage("Coach ajouté avec succès !");

      // 2. Créer l'utilisateur dans la table users
      try {
        const userData = {
          email,
          password,
          role: 'coach'
        };

        await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/users/register`,
          userData, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
        );

      } catch (userError) {
        console.warn("Note: L'utilisateur n'a pas été créé dans la table users:", userError.message);
        // Ne pas bloquer si la création d'utilisateur échoue
      }

      setTimeout(() => {
        navigate("/utilisateurs/coachs");
      }, 1500);
    } catch (error) {
      console.error("Erreur lors de l'ajout du coach:", error);
      if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage("Erreur lors de l'ajout du coach.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate("/utilisateurs/coachs");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle style={{ color: "#000" }}>Ajouter un Coach</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {message && (
            <div className={`text-center ${message.includes('succès') ? 'text-green-500' : 'text-red-500'}`}>
              {message}
            </div>
          )}

          <div className="flex items-center space-x-4 mb-4">
            <div className="shrink-0">
              {image ? (
                <img
                  className="h-16 w-16 object-cover rounded-full border-2 border-gray-200"
                  src={image}
                  alt="Aperçu"
                />
              ) : (
                <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <label className="block w-full">
              <span className="sr-only">Choisir une photo de profil</span>
              <Input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="cursor-pointer"
              />
              <span className="text-xs text-gray-500 mt-1 block">Photo de profil (optionnel)</span>
            </label>
          </div>

          <div className="flex gap-4">
            <Button
              type="button"
              variant="secondary"
              className="w-full sm:w-auto flex gap-2 items-center"
              onClick={(e) => {
                e.preventDefault();
                setIsCameraOpen(true);
              }}
            >
              <Camera className="h-4 w-4" />
              Prendre une photo
            </Button>
          </div>

          <CameraCaptureModal
            isOpen={isCameraOpen}
            onClose={() => setIsCameraOpen(false)}
            onCapture={handleCameraCapture}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              placeholder="Nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
            <Input
              placeholder="Prénom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
            <Input
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              placeholder="Téléphone (8 chiffres)"
              value={phone}
              onChange={handlePhoneChange}
              maxLength={8}
              inputMode="numeric"
              pattern="[0-9]{8}"
              title="Veuillez entrer exactement 8 chiffres"
              required
            />

            <Input
              placeholder="Mot de passe (min. 6 caractères)"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              placeholder="Confirmer le mot de passe"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <div className="space-y-2">
              <label className="font-medium">Type de rémunération</label>
              <select
                value={salary_type}
                onChange={(e) => setSalaryType(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
              >
                <option value="horaire">À l'heure</option>
                <option value="commission">À la commission</option>
              </select>
            </div>

            {salary_type === "horaire" ? (
              <Input
                placeholder="Taux horaire (DT)"
                type="number"
                value={hourly_rate}
                onChange={(e) => setHourlyRate(e.target.value)}
                step="0.01"
                min="0"
                required={salary_type === "horaire"}
              />
            ) : (
              <Input
                placeholder="Pourcentage de commission (%)"
                type="number"
                value={commission_rate}
                onChange={(e) => setCommissionRate(e.target.value)}
                step="0.01"
                min="0"
                max="100"
                required={salary_type === "commission"}
              />
            )}

            <div className="flex justify-between space-x-4">
              <Button onClick={handleAdd} disabled={loading} className="flex-1">
                {loading ? "Ajout en cours..." : "Ajouter le coach"}
              </Button>
              <Button onClick={handleCancel} variant="outline" className="flex-1">
                Annuler
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AddCoach;