import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
    Typography,
    Alert,
    CircularProgress,
    IconButton,
    FormControlLabel,
    Checkbox
} from '@mui/material';
import { Close } from '@mui/icons-material';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const token = localStorage.getItem('authToken');

const AjouterModaleAdherent = ({ 
    open, 
    onClose, 
    box, 
    onSuccess,
    id_groupe,
    id_cour
}) => {
    const [formData, setFormData] = useState({
        nom: "",
        prenom: "",
        email: "",
        phone: "",
        phone2: "",
        password: "",
        assurance: "",
        date_validite_assurance: "",
        hasAssurance: false
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [phoneError, setPhoneError] = useState("");
    const [phone2Error, setPhone2Error] = useState("");
    const [assuranceError, setAssuranceError] = useState("");

    // Fonction pour obtenir la date d'aujourd'hui au format YYYY-MM-DD
    const getTodayDate = () => {
        return new Date().toISOString().split('T')[0];
    };

    // Fonction pour obtenir la date dans 1 an - 1 jour au format YYYY-MM-DD
    const getOneYearMinusOneDayDate = () => {
        const today = new Date();
        const oneYearMinusOneDay = new Date(today);
        oneYearMinusOneDay.setFullYear(today.getFullYear() + 1);
        oneYearMinusOneDay.setDate(oneYearMinusOneDay.getDate() - 1);
        return oneYearMinusOneDay.toISOString().split('T')[0];
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleHasAssuranceChange = (event) => {
        const isChecked = event.target.checked;
        const newFormData = {
            ...formData,
            hasAssurance: isChecked,
            assurance: isChecked ? formData.assurance : "",
            date_validite_assurance: isChecked ? getOneYearMinusOneDayDate() : ""
        };
        
        setFormData(newFormData);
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
        
        setFormData(prev => ({
            ...prev,
            assurance: cleanedValue
        }));
    };

    const handlePhoneChange = (value, isSecondPhone = false) => {
        const cleanedValue = value.replace(/\D/g, '').slice(0, 8);
        
        if (isSecondPhone) {
            setFormData(prev => ({
                ...prev,
                phone2: cleanedValue
            }));
            
            // Valider le deuxième numéro de téléphone en temps réel seulement s'il est renseigné
            if (cleanedValue && cleanedValue.length < 8) {
                setPhone2Error("8 chiffres requis");
            } else {
                setPhone2Error("");
            }
        } else {
            setFormData(prev => ({
                ...prev,
                phone: cleanedValue
            }));
            
            // Valider le numéro de téléphone en temps réel
            if (cleanedValue.length < 8) {
                setPhoneError("8 chiffres requis");
            } else {
                setPhoneError("");
            }
        }
    };

    const validateForm = () => {
        const { nom, prenom, email, phone, phone2, password, hasAssurance, assurance, date_validite_assurance } = formData;
        
        // Validation des champs obligatoires : nom, prénom, téléphone, mot de passe
        if (!nom || !prenom || !phone || !password) {
            setMessage("Les champs Nom, Prénom, Téléphone et Mot de passe sont obligatoires.");
            return false;
        }
        
        // Validation du numéro de téléphone principal
        if (phone.length !== 8) {
            setPhoneError("Le numéro de téléphone doit contenir exactement 8 chiffres");
            return false;
        }

        // Validation du deuxième numéro de téléphone s'il est renseigné
        if (phone2 && phone2.length !== 8) {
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

        // Validation du mot de passe
        if (password.length < 6) {
            setMessage("Le mot de passe doit contenir au moins 6 caractères.");
            return false;
        }

        // Validation de l'assurance si cochée
        if (hasAssurance) {
            if (!assurance) {
                setMessage("Veuillez spécifier le montant de l'assurance.");
                return false;
            }
            if (!date_validite_assurance) {
                setMessage("Veuillez spécifier la date de validité de l'assurance.");
                return false;
            }
            if (assuranceError) {
                setMessage("Veuillez corriger les erreurs dans le montant de l'assurance.");
                return false;
            }
            
            // Validation que la date d'assurance n'est pas dans le passé
            const today = getTodayDate();
            if (date_validite_assurance < today) {
                setMessage("La date de validité de l'assurance ne peut pas être dans le passé.");
                return false;
            }
        }

        return true;
    };

    const handleAddAdherent = async () => {
        if (!validateForm()) {
            return;
        }

        const { nom, prenom, email, phone, phone2, password, hasAssurance, assurance, date_validite_assurance } = formData;
        
        const groupeId = id_groupe || box?.id;
        const ecoleId = id_cour || box?.ecole_id;

        if (!groupeId || !ecoleId) {
            setMessage("Erreur: ID du groupe ou de l'école manquant.");
            return;
        }

        // Préparer les données pour l'API
        const newAdherent = {
            nom,
            prenom,
            phone,
            password,
            role: "participant",
            groupe_id: groupeId,
            cours_id: ecoleId,
            // Email optionnel
            ...(email && email.trim() !== "" && { email: email.trim() }),
            // Deuxième téléphone optionnel
            ...(phone2 && phone2.trim() !== "" && { phone2: phone2.trim() }),
            assurance: hasAssurance && assurance ? parseFloat(assurance) : null,
            date_validite_assurance: hasAssurance && date_validite_assurance ? date_validite_assurance : null
        };

        setLoading(true);
        setMessage("");

        try {
            // 1. Créer l'adhérent dans la table adherents
            const response = await axios.post(`${API_BASE_URL}/adherents`, newAdherent, {
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                // 2. Si l'adhérent a un email, créer aussi un utilisateur dans la table users
                if (email && email.trim() !== "") {
                    try {
                        const userData = {
                            email: email.trim(),
                            password: password,
                            role: 'client' // Le rôle pour les adhérents est 'client' dans la table users
                        };
                        
                        await axios.post(`${API_BASE_URL}/users/register`, userData , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
                        
                    } catch (userError) {
                        console.warn("Note: L'utilisateur n'a pas été créé dans la table users:", userError.message);
                        // Ne pas bloquer si la création d'utilisateur échoue, l'adhérent a déjà été créé
                    }
                }
                
                setMessage("✅ Adhérent créé avec succès !");
                
                // Réinitialiser le formulaire
                setFormData({
                    nom: "",
                    prenom: "",
                    email: "",
                    phone: "",
                    phone2: "",
                    password: "",
                    assurance: "",
                    date_validite_assurance: "",
                    hasAssurance: false
                });

                // Appeler le callback de succès
                if (onSuccess) {
                    onSuccess(response.data);
                }
                
                // Fermer la modale après un délai
                setTimeout(() => {
                    handleClose();
                    window.location.reload();
                }, 1500);
                
            } else {
                setMessage(response.data.message || "Erreur lors de la création de l'adhérent.");
            }
            
        } catch (error) {
            console.error("Erreur lors de la création de l'adhérent:", error);
            
            let errorMessage = "Erreur lors de la création de l'adhérent.";
            
            if (error.response) {
                if (error.response.status === 400) {
                    errorMessage = error.response.data.message || "Cet email est déjà utilisé.";
                } else if (error.response.status === 409) {
                    errorMessage = "Cet email ou téléphone est déjà utilisé.";
                } else if (error.response.status === 500) {
                    errorMessage = "Erreur serveur. Veuillez réessayer.";
                } else if (error.response.data?.message) {
                    errorMessage = error.response.data.message;
                }
            } else if (error.request) {
                errorMessage = "Impossible de contacter le serveur. Vérifiez votre connexion.";
            }
            
            setMessage(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setFormData({
            nom: "",
            prenom: "",
            email: "",
            phone: "",
            phone2: "",
            password: "",
            assurance: "",
            date_validite_assurance: "",
            hasAssurance: false
        });
        setMessage("");
        setPhoneError("");
        setPhone2Error("");
        setAssuranceError("");
        onClose();
    };

    const isFormValid = () => {
        const { nom, prenom, email, phone, phone2, password, hasAssurance, assurance, date_validite_assurance } = formData;
        
        const baseValid = !loading && 
               !phoneError && 
               !phone2Error &&
               !assuranceError &&
               phone.length === 8 && 
               nom.trim() !== "" && 
               prenom.trim() !== "" && 
               password.length >= 6;
        
        // Validation de l'email seulement s'il est renseigné
        if (email && email.trim() !== "") {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return false;
            }
        }

        // Validation du deuxième téléphone s'il est renseigné
        if (phone2 && phone2.length !== 8) {
            return false;
        }

        // Si assurance est cochée, les deux champs doivent être remplis
        if (hasAssurance) {
            return baseValid && assurance !== "" && date_validite_assurance !== "";
        }
        
        return baseValid;
    };

    return (
        <Dialog 
            open={open} 
            onClose={!loading ? handleClose : undefined}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle sx={{ 
                bgcolor: 'primary.main', 
                color: 'white',
                fontWeight: 600,
                py: 2
            }}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Typography variant="h6">
                        Créer un Adhérent
                    </Typography>
                    <IconButton 
                        onClick={handleClose} 
                        size="small"
                        disabled={loading}
                        sx={{ color: 'white' }}
                    >
                        <Close />
                    </IconButton>
                </Box>
                {box && (
                    <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
                        Groupe: <strong>{box.nom}</strong>  
                        {box.ecole_nom && ` - ${box.ecole_nom}`}
                    </Typography>
                )}
            </DialogTitle>
            
            <DialogContent>
                <Box sx={{ pt: 2 }}>
                    {message && (
                        <Alert 
                            severity={message.includes("Erreur") || message.includes("erreur") ? "error" : "success"}
                            sx={{ mb: 2 }}
                        >
                            {message}
                        </Alert>
                    )}

                    <TextField
                        label="Nom *"
                        value={formData.nom}
                        onChange={(e) => handleInputChange('nom', e.target.value)}
                        fullWidth
                        margin="normal"
                        variant="outlined"
                        disabled={loading}
                    />
                    
                    <TextField
                        label="Prénom *"
                        value={formData.prenom}
                        onChange={(e) => handleInputChange('prenom', e.target.value)}
                        fullWidth
                        margin="normal"
                        variant="outlined"
                        disabled={loading}
                    />
                    
                    <TextField
                        label="Email (optionnel)"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        fullWidth
                        margin="normal"
                        variant="outlined"
                        disabled={loading}
                        helperText="Un compte de connexion sera créé si un email est fourni"
                    />
                    
                    {/* Premier téléphone obligatoire */}
                    <TextField
                        label="Téléphone * (8 chiffres)"
                        value={formData.phone}
                        onChange={(e) => handlePhoneChange(e.target.value, false)}
                        fullWidth
                        margin="normal"
                        variant="outlined"
                        error={!!phoneError}
                        helperText={phoneError || `${formData.phone.length}/8 chiffres`}
                        inputProps={{ 
                            maxLength: 8,
                            inputMode: 'numeric',
                            pattern: '[0-9]*'
                        }}
                        disabled={loading}
                    />
                    
                    {/* Deuxième téléphone optionnel */}
                    <TextField
                        label="Deuxième téléphone (optionnel)"
                        value={formData.phone2}
                        onChange={(e) => handlePhoneChange(e.target.value, true)}
                        fullWidth
                        margin="normal"
                        variant="outlined"
                        error={!!phone2Error}
                        helperText={phone2Error || `${formData.phone2.length}/8 chiffres`}
                        inputProps={{ 
                            maxLength: 8,
                            inputMode: 'numeric',
                            pattern: '[0-9]*'
                        }}
                        disabled={loading}
                    />
                    
                    <TextField
                        label="Mot de passe * (min. 6 caractères)"
                        type="password"
                        value={formData.password}
                        onChange={(e) => handleInputChange('password', e.target.value)}
                        fullWidth
                        margin="normal"
                        variant="outlined"
                        disabled={loading}
                        helperText="Minimum 6 caractères"
                    />

                    {/* Section Assurance */}
                    <Box sx={{ mt: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                        <Typography variant="h6" gutterBottom>
                            Informations d'Assurance
                        </Typography>
                        
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={formData.hasAssurance}
                                    onChange={handleHasAssuranceChange}
                                    disabled={loading}
                                    color="primary"
                                />
                            }
                            label="L'adhérent a une assurance"
                        />

                        {formData.hasAssurance && (
                            <Box sx={{ mt: 2 }}>
                                <TextField
                                    label="Montant de l'assurance *"
                                    value={formData.assurance}
                                    onChange={(e) => handleAssuranceMontantChange(e.target.value)}
                                    fullWidth
                                    margin="normal"
                                    variant="outlined"
                                    disabled={loading}
                                    error={!!assuranceError}
                                    helperText={assuranceError || "Montant en devise locale"}
                                    InputProps={{
                                        endAdornment: <Typography variant="body2" color="text.secondary">DT</Typography>
                                    }}
                                    placeholder="0.00"
                                />
                                
                                <TextField
                                    label="Date de validité de l'assurance *"
                                    type="date"
                                    value={formData.date_validite_assurance}
                                    onChange={(e) => handleInputChange('date_validite_assurance', e.target.value)}
                                    fullWidth
                                    margin="normal"
                                    variant="outlined"
                                    disabled={loading}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                    inputProps={{
                                        min: getTodayDate()
                                    }}
                                    helperText={`Date jusqu'à laquelle l'assurance est valide (définie automatiquement à 1 an - 1 jour)`}
                                />
                            </Box>
                        )}
                    </Box>

                    <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                        * Champs obligatoires
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                        ℹ️ Si un email est fourni, un compte de connexion sera créé automatiquement
                    </Typography>
                </Box>
            </DialogContent>
            
            <DialogActions sx={{ p: 3, gap: 1 }}>
                <Button 
                    onClick={handleClose} 
                    variant="outlined"
                    disabled={loading}
                >
                    Annuler
                </Button>
                <Button 
                    onClick={handleAddAdherent} 
                    variant="contained"
                    disabled={!isFormValid()}
                    startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                    {loading ? "Création en cours..." : "Créer l'adhérent"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AjouterModaleAdherent;