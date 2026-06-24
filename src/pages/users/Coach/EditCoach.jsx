// EditCoach.jsx - Version complète
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FormControl, Select, MenuItem } from '@mui/material';
import CameraCaptureModal from '@/components/CameraCaptureModal';
import { Camera } from "lucide-react";

const EditCoach = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('authToken');

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    salary_type: '',
    hourly_rate: '',
    commission_rate: '',
    image: '',
  });

  const [originalEmail, setOriginalEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  useEffect(() => {
    const fetchCoach = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/coaches/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const { password, ...coachData } = response.data;
        setFormData({
          ...coachData,
          password: '',
          confirmPassword: '',
          image: coachData.image || ''
        });
        setOriginalEmail(coachData.email);
      } catch (error) {
        console.error("Erreur lors de la récupération du coach:", error);
        setMessage("Erreur lors de la récupération des données du coach.");
      }
    };

    fetchCoach();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    // N'autoriser que les chiffres
    const numericValue = value.replace(/\D/g, '');
    // Limiter à 8 chiffres maximum
    if (numericValue.length <= 8) {
      setFormData(prev => ({
        ...prev,
        phone: numericValue
      }));
      
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          image: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = (photoDataUrl) => {
    setFormData(prev => ({
      ...prev,
      image: photoDataUrl
    }));
    setIsCameraOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Validation des champs obligatoires
    if (!formData.nom || !formData.prenom || !formData.email || !formData.phone || !formData.salary_type) {
      setMessage("Tous les champs obligatoires doivent être remplis.");
      setLoading(false);
      return;
    }

    // Validation téléphone (8 chiffres exactement)
    if (formData.phone.length !== 8) {
      setMessage("Le numéro de téléphone doit contenir exactement 8 chiffres.");
      setLoading(false);
      return;
    }

    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage("Veuillez entrer une adresse email valide.");
      setLoading(false);
      return;
    }

    // Validation mot de passe si fourni
    if (formData.password) {
      if (formData.password.length < 6) {
        setMessage("Le mot de passe doit contenir au moins 6 caractères.");
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setMessage("Les mots de passe ne correspondent pas.");
        setLoading(false);
        return;
      }
    }

    // Validation taux horaire ou commission selon le type
    if (formData.salary_type === 'horaire') {
      if (!formData.hourly_rate || parseFloat(formData.hourly_rate) <= 0) {
        setMessage("Veuillez entrer un taux horaire valide (supérieur à 0).");
        setLoading(false);
        return;
      }
    } else if (formData.salary_type === 'commission') {
      if (!formData.commission_rate || parseFloat(formData.commission_rate) <= 0) {
        setMessage("Veuillez entrer un taux de commission valide (supérieur à 0).");
        setLoading(false);
        return;
      }
    }

    try {
      // 1. Préparer les données pour le coach
      const dataToSend = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        phone: formData.phone,
        salary_type: formData.salary_type,
        hourly_rate: formData.hourly_rate,
        commission_rate: formData.commission_rate,
        image: formData.image,
      };

      // Ajouter le mot de passe seulement si fourni
      if (formData.password) {
        dataToSend.password = formData.password;
      }

      // 2. Mettre à jour le coach
      await axios.put(`${import.meta.env.VITE_API_BASE_URL}/coaches/${id}`, dataToSend, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // 3. Mettre à jour l'utilisateur dans la table users si l'email ou le mot de passe a changé
      if (formData.email !== originalEmail || formData.password) {
        try {
          const userUpdateData = {
            email: originalEmail,
            newEmail: formData.email,
          };

          // Ajouter le mot de passe si fourni
          if (formData.password) {
            userUpdateData.password = formData.password;
          }

          // Appeler l'API pour mettre à jour l'utilisateur
          await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/users/update-user`,
            userUpdateData, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
          );


        } catch (userError) {
          console.error("Erreur lors de la mise à jour de l'utilisateur:", userError);

          // Si l'erreur est spécifique à l'email déjà utilisé
          if (userError.response?.data?.message?.includes('déjà utilisé') ||
            userError.response?.data?.error?.includes('already')) {
            setMessage("Cet email est déjà utilisé par un autre utilisateur.");
            setLoading(false);
            return;
          }

          // Pour les autres erreurs, on peut continuer mais afficher un avertissement
          console.warn("Note: L'utilisateur n'a pas été mis à jour dans la table users:",
            userError.response?.data?.message || userError.message);
        }
      }

      setMessage("✅ Coach mis à jour avec succès !");

      setTimeout(() => {
        navigate('/utilisateurs/coachs');
      }, 1500);
    } catch (error) {
      console.error("Erreur lors de la mise à jour du coach:", error);

      if (error.response?.data?.message) {
        setMessage(`❌ ${error.response.data.message}`);
      } else if (error.response?.data?.error) {
        setMessage(`❌ ${error.response.data.error}`);
      } else {
        setMessage("❌ Erreur lors de la mise à jour du coach.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/utilisateurs/coachs');
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardTitle className="text-2xl font-bold text-gray-800 flex items-center gap-2" style={{ color: "#000" }}>
          <span className="text-blue-600">✏️</span>
          Modifier le Coach
        </CardTitle>
        <p className="text-gray-600 text-sm mt-1">
          Modifiez les informations du coach. Les changements seront appliqués à la fois dans la table coaches et users.
        </p>
      </CardHeader>

      <CardContent className="pt-6">
        {message && (
          <div className={`mb-6 p-4 rounded-lg text-center font-medium ${message.includes('✅') || message.includes('succès')
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-center space-x-4 mb-4">
            <div className="shrink-0">
              {formData.image ? (
                <img
                  className="h-16 w-16 object-cover rounded-full border-2 border-gray-200"
                  src={formData.image}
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

          <div className="flex gap-4 mb-6">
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
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Nom *</label>
              <Input
                placeholder="Nom"
                name="nom"
                value={formData.nom}
                onChange={handleChange}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Prénom *</label>
              <Input
                placeholder="Prénom"
                name="prenom"
                value={formData.prenom}
                onChange={handleChange}
                required
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Email *</label>
            <Input
              placeholder="email@exemple.com"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Téléphone * <span className="text-gray-500 text-xs">(8 chiffres)</span>
            </label>
            <Input
              placeholder="12345678"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handlePhoneChange}
              maxLength={8}
              inputMode="numeric"
              pattern="[0-9]{8}"
              required
              className="w-full"
            />
            {formData.phone && formData.phone.length !== 8 && (
              <p className="text-amber-600 text-xs">
                Le numéro doit contenir exactement 8 chiffres ({formData.phone.length}/8)
              </p>
            )}
          </div>

          <div className="space-y-2 border border-gray-200 p-4 rounded-lg bg-gray-50">
            <h3 className="font-medium text-gray-800 flex items-center gap-2" style={{ color: "#000" }}>
              <span className="text-blue-500">🔒</span>
              Changer le mot de passe (optionnel)
            </h3>
            <div className="space-y-3">
              <Input
                placeholder="Nouveau mot de passe (min. 6 caractères)"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full"
              />
              {formData.password && (
                <>
                  <Input
                    placeholder="Confirmer le nouveau mot de passe"
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="w-full"
                  />
                  {formData.password !== formData.confirmPassword && formData.confirmPassword && (
                    <p className="text-red-500 text-xs">⚠️ Les mots de passe ne correspondent pas</p>
                  )}
                </>
              )}
            </div>
            <p className="text-gray-500 text-xs mt-2">
              Laisser vide si vous ne souhaitez pas changer le mot de passe.
              Si modifié, le nouveau mot de passe sera appliqué aux deux tables (coaches et users).
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Type de rémunération *</label>
            <FormControl fullWidth>
              <Select
                name="salary_type"
                value={formData.salary_type}
                onChange={handleChange}
                required
                className="w-full"
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Sélectionnez un type de rémunération
                </MenuItem>
                <MenuItem value="horaire">À l'heure</MenuItem>
                <MenuItem value="commission">À la commission</MenuItem>
              </Select>
            </FormControl>
          </div>

          {formData.salary_type === 'horaire' && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Taux horaire (DT) *</label>
              <div className="relative">
                <Input
                  placeholder="Ex: 25.00"
                  type="number"
                  name="hourly_rate"
                  value={formData.hourly_rate}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  required
                  className="w-full pl-12"
                />
                <span className="absolute left-3 top-2.5 text-gray-500">DT</span>
              </div>
            </div>
          )}

          {formData.salary_type === 'commission' && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Taux de commission (%) *</label>
              <div className="relative">
                <Input
                  placeholder="Ex: 15.00"
                  type="number"
                  name="commission_rate"
                  value={formData.commission_rate}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  max="100"
                  required
                  className="w-full pl-12"
                />
                <span className="absolute left-3 top-2.5 text-gray-500">%</span>
              </div>
            </div>
          )}

          <div className="flex justify-between space-x-4 pt-4 border-t border-gray-100">
            <Button
              type="button"
              onClick={handleCancel}
              variant="outline"
              className="flex-1 hover:bg-gray-50"
            >
              <span className="mr-2">↩️</span>
              Annuler
            </Button>

            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            >
              {loading ? (
                <>
                  <span className="animate-spin mr-2">⟳</span>
                  Mise à jour en cours...
                </>
              ) : (
                <>
                  <span className="mr-2">💾</span>
                  Mettre à jour le coach
                </>
              )}
            </Button>
          </div>

          <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg border border-blue-100">
            <p className="font-medium text-blue-800 mb-1">ℹ️ Note importante :</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>La modification de l'email mettra à jour <strong>les deux tables</strong> (coaches et users)</li>
              <li>Le changement de mot de passe affectera également les deux tables</li>
              <li>L'email doit rester unique dans le système</li>
              <li>Le téléphone doit contenir exactement 8 chiffres</li>
            </ul>
          </div>
        </form>
      </CardContent>
    </Card >
  );
};

export default EditCoach;