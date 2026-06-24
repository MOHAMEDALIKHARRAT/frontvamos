import { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  Button,
  Modal,
  TextField,
  CircularProgress,
  Alert,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Paper,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Fade,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";
import {
  Dangerous as DangerousIcon,
  Close as CloseIcon,
  Print as PrintIcon,
  Add as AddIcon,
  Payment as PaymentIcon,
  Edit as EditIcon,
  Delete as DeleteIcon
} from "@mui/icons-material";



const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 450,
  bgcolor: '#ffffff', // Blanc
  boxShadow: 24,
  p: 3,
  borderRadius: 2,
  outline: 'none',
  maxHeight: '90vh',
  overflowY: 'auto',
  borderTop: '5px solid #d4af37' // Bordure dorée en haut
};

const paymentModalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: '#ffffff', // Blanc
  boxShadow: 24,
  p: 3,
  borderRadius: 2,
  outline: 'none',
  borderTop: '5px solid #d4af37' // Bordure dorée en haut
};

// Fonction pour formater la date au format YYYY-MM-DD
const formatDateForInput = (dateString) => {
  if (!dateString) return "";

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Erreur de formatage de date:', error);
    return "";
  }
};

// Liste des banques tunisiennes courantes
const banquesTunisiennes = [
  "BIAT",
  "STB",
  "BH",
  "BNA",
  "ATB",
  "BT",
  "UBCI",
  "UIB",
  "BTE",
  "Amen Bank",
  "Arab Tunisian Bank",
  "Al Baraka Bank",
  "Zitouna Bank",
  "QNB Tunisia",
  "Banque de Tunisie"
];

// Fonctions de validation pour les numéros
const validateNumeroCompte = (numero, typePaiement) => {
  if (typePaiement === 'cheque') {
    // Validation numéro de chèque : exactement 7 chiffres
    const chequeRegex = /^\d{7}$/;
    return chequeRegex.test(numero) ? '' : 'Le numéro de chèque doit contenir exactement 7 chiffres';
  } else if (typePaiement === 'virement') {
    // Validation numéro de compte : exactement 13 chiffres
    const compteRegex = /^\d{13}$/;
    return compteRegex.test(numero) ? '' : 'Le numéro de compte doit contenir exactement 13 chiffres';
  }
  return '';
};

const validateBanque = (banque, typePaiement) => {
  if (typePaiement !== 'espece' && typePaiement !== 'carte' && !banque) {
    return 'Veuillez sélectionner une banque';
  }
  return '';
};

// Composant Modal pour l'édition des versements
function EditPaymentModal({
  open,
  onClose,
  payment,
  onPaymentUpdated,
  restAPayer
}) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [paymentData, setPaymentData] = useState({
    montant_verse: '',
    type_paiement_verse: 'espece',
    banque: '',
    numero_compte: '',
    details_versement: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    numero_compte: '',
    banque: ''
  });

  // Pré-remplir les données avec le versement existant
  useEffect(() => {
    if (payment) {
      setPaymentData({
        montant_verse: payment.montant_verse || '',
        type_paiement_verse: payment.type_paiement_verse || 'espece',
        banque: payment.banque || '',
        numero_compte: payment.numero_compte || '',
        details_versement: payment.details_versement || ''
      });
    }
  }, [payment]);

  const handleMontantChange = (e) => {
    const value = e.target.value;
    if (value === '') {
      setPaymentData({ ...paymentData, montant_verse: '' });
      return;
    }

    const cleanedValue = value.replace(/[^0-9.]/g, '');
    const montant = parseFloat(cleanedValue) || 0;

    setPaymentData({ ...paymentData, montant_verse: montant });
  };

  const handleSubmit = async () => {
    if (!paymentData.montant_verse || paymentData.montant_verse <= 0) {
      setError("Le montant doit être supérieur à 0");
      return;
    }

    // Nouvelles validations pour les numéros
    const newErrors = {
      numero_compte: '',
      banque: ''
    };

    // Validation du numéro de compte/chèque si nécessaire
    if (paymentData.type_paiement_verse !== 'espece' && paymentData.type_paiement_verse !== 'carte') {
      newErrors.numero_compte = validateNumeroCompte(
        paymentData.numero_compte,
        paymentData.type_paiement_verse
      );
      newErrors.banque = validateBanque(paymentData.banque, paymentData.type_paiement_verse);
    }

    setValidationErrors(newErrors);

    // Si il y a des erreurs, on arrête
    if (newErrors.numero_compte || newErrors.banque) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reservation/versements/${payment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(paymentData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la modification du versement');
      }

      const result = await response.json();
      onPaymentUpdated(result.versement);
      onClose();

      setError('');
      setValidationErrors({
        numero_compte: '',
        banque: ''
      });
    } catch (err) {
      setError(err.message);
      console.error('Erreur détaillée:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={paymentModalStyle}>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          borderBottom: '2px solid #d4af37',
          pb: 1
        }}>
          <Typography variant="h6" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
            Modifier le versement
          </Typography>
          <IconButton onClick={onClose} sx={{ color: '#000000' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            label="Montant du versement"
            value={paymentData.montant_verse}
            onChange={handleMontantChange}
            placeholder="Montant en DT"
            size="small"
            fullWidth
            type="number"
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#d4af37',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#d4af37',
                },
              }
            }}
            InputProps={{
              endAdornment: <Typography variant="body2">DT</Typography>
            }}
          />

          <FormControl fullWidth size="small">
            <InputLabel sx={{
              '&.Mui-focused': { color: '#d4af37' }
            }}>Type de paiement</InputLabel>
            <Select
              value={paymentData.type_paiement_verse}
              label="Type de paiement"
              onChange={(e) => {
                const newType = e.target.value;
                setPaymentData({
                  ...paymentData,
                  type_paiement_verse: newType,
                  // Réinitialiser les champs si on change de type
                  banque: newType === 'espece' || newType === 'carte' ? '' : paymentData.banque,
                  numero_compte: newType === 'espece' || newType === 'carte' ? '' : paymentData.numero_compte
                });
                // Réinitialiser les erreurs
                setValidationErrors({
                  numero_compte: '',
                  banque: ''
                });
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#d4af37',
                  },
                }
              }}
            >
              <MenuItem value="espece">Espèce</MenuItem>
              <MenuItem value="cheque">Chèque</MenuItem>
              <MenuItem value="virement">Virement</MenuItem>
              <MenuItem value="carte">Carte</MenuItem>
            </Select>
          </FormControl>

          {paymentData.type_paiement_verse !== 'espece' && paymentData.type_paiement_verse !== 'carte' && (
            <Fade in={true}>
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                p: 2,
                border: '1px solid',
                borderColor: '#d4af37',
                borderRadius: 1,
                bgcolor: 'rgba(212, 175, 55, 0.05)'
              }}>
                <Typography variant="subtitle2" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                  Informations de paiement - {
                    paymentData.type_paiement_verse === 'cheque'
                      ? 'Chèque (7 chiffres)'
                      : 'Virement (13 chiffres)'
                  }
                </Typography>

                <TextField
                  label={
                    paymentData.type_paiement_verse === 'cheque'
                      ? "Numéro de chèque"
                      : "Numéro de compte"
                  }
                  value={paymentData.numero_compte}
                  onChange={(e) => {
                    // N'autoriser que les chiffres
                    const onlyNumbers = e.target.value.replace(/\D/g, '');
                    // Limiter la longueur selon le type
                    let maxLength = 13; // par défaut pour virement
                    if (paymentData.type_paiement_verse === 'cheque') {
                      maxLength = 7;
                    }
                    const limitedValue = onlyNumbers.slice(0, maxLength);

                    setPaymentData({ ...paymentData, numero_compte: limitedValue });

                    // Validation en temps réel
                    const error = validateNumeroCompte(limitedValue, paymentData.type_paiement_verse);
                    setValidationErrors(prev => ({ ...prev, numero_compte: error }));
                  }}
                  placeholder={
                    paymentData.type_paiement_verse === 'cheque'
                      ? "7 chiffres"
                      : "13 chiffres"
                  }
                  size="small"
                  fullWidth
                  error={!!validationErrors.numero_compte}
                  helperText={validationErrors.numero_compte ||
                    (paymentData.type_paiement_verse === 'cheque'
                      ? `${paymentData.numero_compte.length}/7 chiffres`
                      : `${paymentData.numero_compte.length}/13 chiffres`)
                  }
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#d4af37',
                      },
                    }
                  }}
                />

                <FormControl fullWidth size="small" error={!!validationErrors.banque}>
                  <InputLabel sx={{
                    '&.Mui-focused': { color: '#d4af37' }
                  }}>Banque</InputLabel>
                  <Select
                    value={paymentData.banque}
                    label="Banque"
                    onChange={(e) => {
                      setPaymentData({ ...paymentData, banque: e.target.value });
                      const error = validateBanque(e.target.value, paymentData.type_paiement_verse);
                      setValidationErrors(prev => ({ ...prev, banque: error }));
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                          borderColor: '#d4af37',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#d4af37',
                        },
                      }
                    }}
                  >
                    <MenuItem value="">
                      <em>Sélectionner une banque</em>
                    </MenuItem>
                    {banquesTunisiennes.map((banque) => (
                      <MenuItem key={banque} value={banque}>
                        {banque}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.banque && (
                    <Typography variant="caption" color="error">
                      {validationErrors.banque}
                    </Typography>
                  )}
                </FormControl>
              </Box>
            </Fade>
          )}

          {paymentData.type_paiement_verse === 'carte' && (
            <Fade in={true}>
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                p: 2,
                border: '1px solid',
                borderColor: '#d4af37',
                borderRadius: 1,
                bgcolor: 'rgba(212, 175, 55, 0.05)'
              }}>
                <Typography variant="subtitle2" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                  Paiement par carte
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Aucune information supplémentaire requise pour le paiement par carte.
                </Typography>
              </Box>
            </Fade>
          )}

          <TextField
            label="Détails du versement"
            value={paymentData.details_versement}
            onChange={(e) => setPaymentData({ ...paymentData, details_versement: e.target.value })}
            placeholder="Informations supplémentaires"
            size="small"
            fullWidth
            multiline
            rows={2}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#d4af37',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#d4af37',
                },
              }
            }}
          />

          {error && <Alert severity="error">{error}</Alert>}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
            <Button
              onClick={onClose}
              disabled={loading}
              sx={{
                color: '#000000',
                borderColor: '#000000',
                '&:hover': {
                  borderColor: '#d4af37',
                  color: '#d4af37',
                  backgroundColor: 'rgba(212, 175, 55, 0.1)'
                }
              }}
            >
              Annuler
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={<EditIcon />}
              sx={{
                backgroundColor: '#d4af37',
                color: '#000000',
                fontWeight: 'bold',
                '&:hover': {
                  backgroundColor: '#b8941f',
                },
                '&:disabled': {
                  backgroundColor: '#e0e0e0',
                  color: '#666666'
                }
              }}
            >
              {loading ? <CircularProgress size={20} /> : "Modifier le versement"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}

// Composant Modal pour les nouveaux versements
function PaymentModal({
  open,
  onClose,
  reservationId,
  onPaymentAdded,
  restAPayer,
  currentAvance,
  isNewReservation = false,
  onSaveAndAddPayment,
  reservationData
}) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [paymentData, setPaymentData] = useState({
    montant_verse: '',
    type_paiement_verse: 'espece',
    banque: '',
    numero_compte: '',
    details_versement: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({
    numero_compte: '',
    banque: ''
  });

  // Pré-remplir les données de paiement avec celles de la réservation pour les nouvelles réservations
  useEffect(() => {
    if (isNewReservation && reservationData) {
      setPaymentData(prev => ({
        ...prev,
        type_paiement_verse: reservationData.type_paiement === 'TPE' ? 'carte' :
          (reservationData.type_paiement || 'espece'),
        banque: reservationData.banque || '',
        numero_compte: reservationData.numero_compte || ''
      }));
    }
  }, [isNewReservation, reservationData]);

  const handleMontantChange = (e) => {
    const value = e.target.value;
    if (value === '') {
      setPaymentData({ ...paymentData, montant_verse: '' });
      return;
    }

    const cleanedValue = value.replace(/[^0-9.]/g, '');
    const montant = parseFloat(cleanedValue) || 0;

    setPaymentData({ ...paymentData, montant_verse: montant });
  };

  const handleSubmit = async () => {
    if (!paymentData.montant_verse || paymentData.montant_verse <= 0) {
      setError("Le montant doit être supérieur à 0");
      return;
    }

    if (paymentData.montant_verse > restAPayer) {
      setError(`Le montant ne peut pas dépasser le reste à payer (${restAPayer} DT)`);
      return;
    }

    // Nouvelles validations pour les numéros
    const newErrors = {
      numero_compte: '',
      banque: ''
    };

    // Validation du numéro de compte/chèque si nécessaire
    if (paymentData.type_paiement_verse !== 'espece' && paymentData.type_paiement_verse !== 'carte') {
      newErrors.numero_compte = validateNumeroCompte(
        paymentData.numero_compte,
        paymentData.type_paiement_verse
      );
      newErrors.banque = validateBanque(paymentData.banque, paymentData.type_paiement_verse);
    }

    setValidationErrors(newErrors);

    // Si il y a des erreurs, on arrête
    if (newErrors.numero_compte || newErrors.banque) {
      return;
    }

    setLoading(true);
    try {
      let finalReservationId = reservationId;

      // Pour les nouvelles réservations, sauvegarder d'abord ET récupérer l'ID
      if (isNewReservation && onSaveAndAddPayment) {
        const savedReservation = await onSaveAndAddPayment();
        if (!savedReservation || !savedReservation.id) {
          throw new Error('Erreur lors de la création de la réservation');
        }
        finalReservationId = savedReservation.id;
      }

      // Vérifier qu'on a bien un ID de réservation
      if (!finalReservationId) {
        throw new Error('ID de réservation manquant');
      }

      // Utiliser la nouvelle route du backend
      const response = await fetch(`${API_BASE_URL}/reservation/versements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...paymentData,
          reservation_id: finalReservationId
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'ajout du versement');
      }

      const result = await response.json();
      onPaymentAdded(result.versement, paymentData.montant_verse);
      onClose();

      // Réinitialiser le formulaire
      setPaymentData({
        montant_verse: '',
        type_paiement_verse: 'espece',
        banque: '',
        numero_compte: '',
        details_versement: ''
      });
      setError('');
      setValidationErrors({
        numero_compte: '',
        banque: ''
      });
    } catch (err) {
      setError(err.message);
      console.error('Erreur détaillée:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={paymentModalStyle}>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          borderBottom: '2px solid #d4af37',
          pb: 1
        }}>
          <Typography variant="h6" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
            {isNewReservation ? "Premier versement" : "Nouveau versement"}
          </Typography>
          <IconButton onClick={onClose} sx={{ color: '#000000' }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {isNewReservation && (
            <Alert severity="info" sx={{
              mb: 1,
              backgroundColor: 'rgba(212, 175, 55, 0.1)',
              color: '#000000',
              borderColor: '#d4af37'
            }}>
              La réservation sera créée avec ce premier versement
            </Alert>
          )}

          <TextField
            label="Montant du versement"
            value={paymentData.montant_verse}
            onChange={handleMontantChange}
            placeholder="Montant en DT"
            size="small"
            fullWidth
            type="number"
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#d4af37',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#d4af37',
                },
              }
            }}
            InputProps={{
              endAdornment: <Typography variant="body2">DT</Typography>
            }}
          />

          <Typography variant="body2" color="text.secondary">
            Reste à payer: <strong style={{ color: '#d4af37' }}>{restAPayer} DT</strong>
          </Typography>

          <FormControl fullWidth size="small">
            <InputLabel sx={{
              '&.Mui-focused': { color: '#d4af37' }
            }}>Type de paiement</InputLabel>
            <Select
              value={paymentData.type_paiement_verse}
              label="Type de paiement"
              onChange={(e) => {
                const newType = e.target.value;
                setPaymentData({
                  ...paymentData,
                  type_paiement_verse: newType,
                  // Réinitialiser les champs si on change de type
                  banque: newType === 'espece' || newType === 'carte' ? '' : paymentData.banque,
                  numero_compte: newType === 'espece' || newType === 'carte' ? '' : paymentData.numero_compte
                });
                // Réinitialiser les erreurs
                setValidationErrors({
                  numero_compte: '',
                  banque: ''
                });
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#d4af37',
                  },
                }
              }}
            >
              <MenuItem value="espece">Espèce</MenuItem>
              <MenuItem value="cheque">Chèque</MenuItem>
              <MenuItem value="virement">Virement</MenuItem>
              <MenuItem value="carte">Carte</MenuItem>
            </Select>
          </FormControl>

          {paymentData.type_paiement_verse !== 'espece' && paymentData.type_paiement_verse !== 'carte' && (
            <Fade in={true}>
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                p: 2,
                border: '1px solid',
                borderColor: '#d4af37',
                borderRadius: 1,
                bgcolor: 'rgba(212, 175, 55, 0.05)'
              }}>
                <Typography variant="subtitle2" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                  Informations de paiement - {
                    paymentData.type_paiement_verse === 'cheque'
                      ? 'Chèque (7 chiffres)'
                      : 'Virement (13 chiffres)'
                  }
                </Typography>

                <TextField
                  label={
                    paymentData.type_paiement_verse === 'cheque'
                      ? "Numéro de chèque"
                      : "Numéro de compte"
                  }
                  value={paymentData.numero_compte}
                  onChange={(e) => {
                    // N'autoriser que les chiffres
                    const onlyNumbers = e.target.value.replace(/\D/g, '');
                    // Limiter la longueur selon le type
                    let maxLength = 13; // par défaut pour virement
                    if (paymentData.type_paiement_verse === 'cheque') {
                      maxLength = 7;
                    }
                    const limitedValue = onlyNumbers.slice(0, maxLength);

                    setPaymentData({ ...paymentData, numero_compte: limitedValue });

                    // Validation en temps réel
                    const error = validateNumeroCompte(limitedValue, paymentData.type_paiement_verse);
                    setValidationErrors(prev => ({ ...prev, numero_compte: error }));
                  }}
                  placeholder={
                    paymentData.type_paiement_verse === 'cheque'
                      ? "7 chiffres"
                      : "13 chiffres"
                  }
                  size="small"
                  fullWidth
                  error={!!validationErrors.numero_compte}
                  helperText={validationErrors.numero_compte ||
                    (paymentData.type_paiement_verse === 'cheque'
                      ? `${paymentData.numero_compte.length}/7 chiffres`
                      : `${paymentData.numero_compte.length}/13 chiffres`)
                  }
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#d4af37',
                      },
                    }
                  }}
                />

                <FormControl fullWidth size="small" error={!!validationErrors.banque}>
                  <InputLabel sx={{
                    '&.Mui-focused': { color: '#d4af37' }
                  }}>Banque</InputLabel>
                  <Select
                    value={paymentData.banque}
                    label="Banque"
                    onChange={(e) => {
                      setPaymentData({ ...paymentData, banque: e.target.value });
                      const error = validateBanque(e.target.value, paymentData.type_paiement_verse);
                      setValidationErrors(prev => ({ ...prev, banque: error }));
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                          borderColor: '#d4af37',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#d4af37',
                        },
                      }
                    }}
                  >
                    <MenuItem value="">
                      <em>Sélectionner une banque</em>
                    </MenuItem>
                    {banquesTunisiennes.map((banque) => (
                      <MenuItem key={banque} value={banque}>
                        {banque}
                      </MenuItem>
                    ))}
                  </Select>
                  {validationErrors.banque && (
                    <Typography variant="caption" color="error">
                      {validationErrors.banque}
                    </Typography>
                  )}
                </FormControl>
              </Box>
            </Fade>
          )}

          {paymentData.type_paiement_verse === 'carte' && (
            <Fade in={true}>
              <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                p: 2,
                border: '1px solid',
                borderColor: '#d4af37',
                borderRadius: 1,
                bgcolor: 'rgba(212, 175, 55, 0.05)'
              }}>
                <Typography variant="subtitle2" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                  Paiement par carte
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Aucune information supplémentaire requise pour le paiement par carte.
                </Typography>
              </Box>
            </Fade>
          )}

          <TextField
            label="Détails du versement"
            value={paymentData.details_versement}
            onChange={(e) => setPaymentData({ ...paymentData, details_versement: e.target.value })}
            placeholder="Informations supplémentaires"
            size="small"
            fullWidth
            multiline
            rows={2}
            sx={{
              '& .MuiOutlinedInput-root': {
                '&:hover fieldset': {
                  borderColor: '#d4af37',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#d4af37',
                },
              }
            }}
          />

          {error && <Alert severity="error">{error}</Alert>}

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
            <Button
              onClick={onClose}
              disabled={loading}
              sx={{
                color: '#000000',
                borderColor: '#000000',
                '&:hover': {
                  borderColor: '#d4af37',
                  color: '#d4af37',
                  backgroundColor: 'rgba(212, 175, 55, 0.1)'
                }
              }}
            >
              Annuler
            </Button>
            <Button
              variant="contained"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={<PaymentIcon />}
              sx={{
                backgroundColor: '#d4af37',
                color: '#000000',
                fontWeight: 'bold',
                '&:hover': {
                  backgroundColor: '#b8941f',
                },
                '&:disabled': {
                  backgroundColor: '#e0e0e0',
                  color: '#666666'
                }
              }}
            >
              {loading ? <CircularProgress size={20} /> :
                isNewReservation ? "Créer avec versement" : "Ajouter le versement"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}

export default function ReservationModal({
  open,
  onClose,
  currentReservation,
  setCurrentReservation,
  reservations,
  id,
  prixInitial,
  restAPayer,
  onSave,
  onModification,
  onCancel,
  error,
  setError
}) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [isSaving, setIsSaving] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [prixTotalError, setPrixTotalError] = useState("");
  const [clientSuggestions, setClientSuggestions] = useState([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [editPaymentModalOpen, setEditPaymentModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState(null);
  const suggestionRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target)) {
        setClientSuggestions([]);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);  // Dans votre composant ReservationModal, ajoutez ce useEffect
  useEffect(() => {
    if (open && currentReservation) {
      // Fonction pour convertir la date
      const convertirDateDeReservation = () => {
        try {
          // Extraire la date du champ "jour" (format: "mercredi 14/01/2026")
          const dateMatch = currentReservation.jour.match(/\d{2}\/\d{2}\/\d{4}/);

          // Extraire l'heure de fin du créneau (format: "11h00-12h30")
          const heureFinMatch = currentReservation.creneau.match(/-(\d{2})h(\d{2})/);

          if (dateMatch && heureFinMatch) {
            const [jour, mois, annee] = dateMatch[0].split('/');
            const heures = heureFinMatch[1];
            const minutes = heureFinMatch[2];

            return `${annee}-${mois}-${jour}T${heures}:${minutes}:00`;
          }
        } catch (error) {
          console.error('Erreur lors de la conversion de la date:', error);
        }

        // Fallback: date actuelle au format ISO
        return new Date().toISOString().split('.')[0];
      };

      // Si dateDeReservation n'existe pas, l'ajouter
      if (!currentReservation.dateDeReservation) {
        const nouvelleDate = convertirDateDeReservation();

        setCurrentReservation(prev => ({
          ...prev,
          dateDeReservation: nouvelleDate
        }));
      }
    }
  }, [open, currentReservation, setCurrentReservation]);

  // Types de paiement disponibles pour la réservation principale
  const typesPaiement = [
    { value: 'espece', label: 'Espèce' },
    { value: 'cheque', label: 'Chèque' },
    { value: 'TPE', label: 'TPE' },
    { value: 'virement', label: 'Virement' }
  ];

  // Phone number validation
  const validatePhone = (phoneNumber) => {
    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    if (cleanedPhone.length !== 8) {
      return "Le numéro de téléphone doit contenir exactement 8 chiffres";
    }
    return "";
  };

  // Prix Total validation
  const validatePrixTotal = (prixTotal) => {
    if (prixTotal < 0) {
      return "Le prix total ne peut pas être négatif";
    }
    return "";
  };

  // Charger l'historique des versements avec la nouvelle route
  const fetchPaymentHistory = async (reservationId) => {
    if (!reservationId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reservation/versements/${reservationId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();

        // Normaliser le format de réponse : accepter un tableau direct ou { versements: [...] } ou { data: [...] }
        let payments = [];
        if (Array.isArray(data)) payments = data;
        else if (data && Array.isArray(data.versements)) payments = data.versements;
        else if (data && Array.isArray(data.data)) payments = data.data;

        setPaymentHistory(payments);

        // Mettre à jour l'avance avec la somme totale des versements
        const totalAvance = payments.reduce((sum, payment) => sum + (parseFloat(payment.montant_verse) || 0), 0);
        setCurrentReservation(prev => ({
          ...prev,
          avance: totalAvance
        }));
      } else {
        // vider si réponse non ok
        setPaymentHistory([]);
      }
    } catch (err) {
      console.error('Erreur lors du chargement de l\'historique des versements:', err);
      setPaymentHistory([]);
    }
  };

  // Recherche des clients
  const searchClients = async (searchText) => {
    if (searchText.length < 2) {
      setClientSuggestions([]);
      return;
    }

    setIsLoadingSuggestions(true);
    try {
      const response = await fetch(`${API_BASE_URL}/reservation/resByName?name=${encodeURIComponent(searchText)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setClientSuggestions(data);
      }
    } catch (err) {
      console.error('Erreur lors de la recherche des clients:', err);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  // Effet pour la recherche avec debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) {
        searchClients(searchTerm);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Charger l'historique quand la réservation change ou quand le modal s'ouvre
  useEffect(() => {
    const reservationId = currentReservation?.id || currentReservation?.reservation_id || currentReservation?.reservationId || currentReservation?.idReservation;
    if (open && reservationId) {
      fetchPaymentHistory(reservationId);
    } else if (!open) {
      // vider l'historique quand on ferme
      setPaymentHistory([]);
    }
  }, [open, currentReservation?.id, currentReservation?.reservation_id, currentReservation?.reservationId, currentReservation?.idReservation]);

  const handleClientSearch = (event) => {
    const value = event.target.value;
    setSearchTerm(value);

    setCurrentReservation({
      ...currentReservation,
      client: value
    });
  };

  const handleClientSelect = (reservation) => {
    setCurrentReservation({
      ...currentReservation,
      client: reservation.client,
      telephone: reservation.telephone || "",
      // remarque: reservation.remarque || "",
      // prixTotal: reservation.prixTotal || prixInitial,
      // type_paiement: reservation.type_paiement || "espece",
      // numero_compte: reservation.numero_compte || "",
      // date_dechiance: reservation.date_dechiance || "",
      // nom: reservation.nom || "",
      // banque: reservation.banque || ""
    });
    setClientSuggestions([]);
    setSearchTerm("");
  };

  const handlePhoneChange = (e) => {
    const value = e.target.value;
    const cleanedValue = value.replace(/\D/g, '').slice(0, 8);

    setCurrentReservation({
      ...currentReservation,
      telephone: cleanedValue
    });

    const error = validatePhone(cleanedValue);
    setPhoneError(error);
  };

  const handlePrixTotalChange = (e) => {
    const value = e.target.value;

    if (value === '') {
      setCurrentReservation({
        ...currentReservation,
        prixTotal: ''
      });
      return;
    }

    const cleanedValue = value.replace(/[^0-9.]/g, '');
    const prixTotal = parseFloat(cleanedValue) || 0;

    setCurrentReservation({
      ...currentReservation,
      prixTotal: prixTotal
    });

    const error = validatePrixTotal(prixTotal);
    setPrixTotalError(error);
  };

  const handleTypePaiementChange = (e) => {
    const typePaiement = e.target.value;
    setCurrentReservation({
      ...currentReservation,
      type_paiement: typePaiement,
      numero_compte: typePaiement === 'espece' ? '' : currentReservation.numero_compte,
      date_dechiance: typePaiement !== 'cheque' ? '' : currentReservation.date_dechiance,
      nom: typePaiement === 'espece' ? '' : currentReservation.nom,
      banque: typePaiement === 'espece' ? '' : currentReservation.banque
    });
  };

  // Fonction pour valider tous les champs
  const validateAllFields = () => {
    let errors = [];

    // Validation téléphone
    if (currentReservation.telephone && currentReservation.type !== "groupe") {
      const phoneValidationError = validatePhone(currentReservation.telephone);
      if (phoneValidationError) {
        setPhoneError(phoneValidationError);
        errors.push(phoneValidationError);
      }
    }

    // Validation prix total
    const prixTotal = typeof currentReservation.prixTotal === 'string' ? parseFloat(currentReservation.prixTotal) || prixInitial : currentReservation.prixTotal;
    const prixTotalError = validatePrixTotal(prixTotal);
    if (prixTotalError) {
      setPrixTotalError(prixTotalError);
      errors.push(prixTotalError);
    }

    return errors.length === 0;
  };

  const handleSave = async () => {
    if (!validateAllFields()) {
      return;
    }

    const prixTotal = typeof currentReservation.prixTotal === 'string' ? parseFloat(currentReservation.prixTotal) || prixInitial : currentReservation.prixTotal;

    setIsSaving(true);
    try {
      await onSave({
        ...currentReservation,
        prixTotal: prixTotal
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveAndAddPayment = async () => {
    if (!validateAllFields()) {
      return null;
    }

    const prixTotal = typeof currentReservation.prixTotal === 'string' ? parseFloat(currentReservation.prixTotal) || prixInitial : currentReservation.prixTotal;

    setIsSaving(true);
    try {
      const savedReservation = await onSave({
        ...currentReservation,
        prixTotal: prixTotal
      });
      return savedReservation;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleModification = async () => {
    if (!validateAllFields()) {
      return;
    }

    const prixTotal = typeof currentReservation.prixTotal === 'string' ? parseFloat(currentReservation.prixTotal) || prixInitial : currentReservation.prixTotal;

    setIsSaving(true);
    try {
      await onModification({
        ...currentReservation,
        prixTotal: prixTotal
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = async () => {
    setIsSaving(true);
    try {
      await onCancel(currentReservation.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePaymentAdded = (newPayment, montantVerse) => {
    // Recharger l'historique des versements pour les réservations existantes
    const reservationId = currentReservation?.id || currentReservation?.reservation_id || currentReservation?.reservationId || currentReservation?.idReservation;
    if (reservationId) fetchPaymentHistory(reservationId);
  };

  const handlePaymentUpdated = (updatedPayment) => {
    // Recharger l'historique des versements
    const reservationId = currentReservation?.id || currentReservation?.reservation_id || currentReservation?.reservationId || currentReservation?.idReservation;
    if (reservationId) fetchPaymentHistory(reservationId);
  };

  const handleEditPayment = (payment) => {
    setSelectedPayment(payment);
    setEditPaymentModalOpen(true);
  };

  const handleDeletePayment = (payment) => {
    setPaymentToDelete(payment);
    setDeleteConfirmOpen(true);
  };

  const confirmDeletePayment = async () => {
    if (!paymentToDelete) return;

    try {
      const response = await fetch(`${API_BASE_URL}/reservation/versements/${paymentToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du versement');
      }

      // Recharger l'historique des versements
      const reservationId = currentReservation?.id || currentReservation?.reservation_id || currentReservation?.reservationId || currentReservation?.idReservation;
      if (reservationId) fetchPaymentHistory(reservationId);

      setDeleteConfirmOpen(false);
      setPaymentToDelete(null);
    } catch (err) {
      setError(err.message);
      console.error('Erreur:', err);
    }
  };

  const handleAddPaymentClick = () => {
    setPaymentModalOpen(true);
  };

  const isExistingReservation = reservations.some(
    (res) =>
      res.terrain === currentReservation.terrain &&
      res.jour === currentReservation.jour &&
      res.creneau === currentReservation.creneau &&
      res.idEmplacement == id
  );

  // Réinitialiser quand le modal se ferme
  useEffect(() => {
    if (!open) {
      setClientSuggestions([]);
      setSearchTerm("");
      setPhoneError("");
      setPrixTotalError("");
      setPaymentHistory([]);
      setSelectedPayment(null);
      setPaymentToDelete(null);
    }
  }, [open]);

  const totalVersements = paymentHistory.reduce((sum, payment) => sum + parseFloat(payment.montant_verse), 0);

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        aria-labelledby="reservation-modal"
      >
        <Box sx={modalStyle}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
              borderBottom: '2px solid #d4af37',
              pb: 1
            }}
          >
            <Typography variant="h6" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
              {isExistingReservation ? "Détails de la réservation" : "Nouvelle réservation"}
            </Typography>
            <IconButton onClick={onClose} sx={{ color: '#000000' }}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Terrain"
              value={currentReservation.terrain}
              InputProps={{ readOnly: true }}
              size="small"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f5f5f5',
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  }
                }
              }}
            />

            <TextField
              label="Jour"
              value={currentReservation.jour}
              InputProps={{ readOnly: true }}
              size="small"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f5f5f5',
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  }
                }
              }}
            />

            <TextField
              label="Créneau horaire"
              value={currentReservation.creneau}
              InputProps={{ readOnly: true }}
              size="small"
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f5f5f5',
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  }
                }
              }}
            />

            {currentReservation.type !== "groupe" && (
              <>
                <Box sx={{ position: 'relative' }} ref={suggestionRef}>
                  <TextField
                    label="Client"
                    value={currentReservation.client}
                    onChange={handleClientSearch}
                    placeholder="Nom du client"
                    size="small"
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&:hover fieldset': {
                          borderColor: '#d4af37',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#d4af37',
                        },
                      }
                    }}
                  />

                  {clientSuggestions.length > 0 && (
                    <Paper
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                        maxHeight: 200,
                        overflow: 'auto',
                        mt: 0.5,
                        border: '1px solid #d4af37',
                        boxShadow: '0 4px 12px rgba(212, 175, 55, 0.2)'
                      }}
                    >
                      <List dense>
                        {clientSuggestions.map((reservation, index) => (
                          <ListItem
                            key={index}
                            button
                            onClick={() => handleClientSelect(reservation)}
                            sx={{
                              '&:hover': {
                                backgroundColor: 'rgba(212, 175, 55, 0.1)',
                                borderLeft: '3px solid #d4af37'
                              }
                            }}
                          >
                            <ListItemText
                              primary={<Typography sx={{ color: '#000000', fontWeight: 'medium' }}>{reservation.client}</Typography>}
                              secondary={<Typography sx={{ color: '#666666', fontSize: '0.8rem' }}>Tél: {reservation.telephone || 'Non renseigné'}</Typography>}
                            />
                          </ListItem>
                        ))}
                      </List>
                    </Paper>
                  )}

                  {isLoadingSuggestions && (
                    <Box sx={{ position: 'absolute', right: 8, top: 8 }}>
                      <CircularProgress size={20} sx={{ color: '#d4af37' }} />
                    </Box>
                  )}
                </Box>

                <TextField
                  label="Téléphone"
                  value={currentReservation.telephone}
                  onChange={handlePhoneChange}
                  placeholder="Numéro de téléphone (8 chiffres)"
                  size="small"
                  fullWidth
                  error={!!phoneError}
                  helperText={phoneError || `${currentReservation.telephone.length}/8 chiffres`}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#d4af37',
                      },
                    }
                  }}
                />

                <TextField
                  label="Prix Total"
                  value={currentReservation.prixTotal}
                  onChange={handlePrixTotalChange}
                  placeholder="Prix total"
                  size="small"
                  fullWidth
                  error={!!prixTotalError}
                  helperText={prixTotalError}
                  type="number"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#d4af37',
                      },
                    }
                  }}
                />

                {/* Champ Avance (lecture seule) qui affiche la somme totale des versements */}
                <TextField
                  label="Avance totale"
                  value={currentReservation.avance || 0}
                  InputProps={{
                    readOnly: true,
                    endAdornment: <Typography variant="body2">DT</Typography>
                  }}
                  size="small"
                  fullWidth
                  helperText={`Somme de tous les versements`}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f5f5f5',
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      }
                    }
                  }}
                />

                <TextField
                  label="Reste à payer"
                  value={restAPayer}
                  InputProps={{
                    readOnly: true,
                    endAdornment: <Typography variant="body2">DT</Typography>
                  }}
                  size="small"
                  fullWidth
                  sx={{
                    '& .MuiInputBase-input': {
                      fontWeight: 'bold',
                      color: restAPayer > 0 ? '#dc3545' : '#5CB85C'
                    },
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: '#f5f5f5',
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      }
                    }
                  }}
                />

                {/* Bouton pour ajouter un nouveau versement - visible pour TOUTES les réservations */}
                {restAPayer > 0 && (
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      if (!isExistingReservation) {
                        // Pour les nouvelles réservations, ouvrir directement le modal de versement
                        setPaymentModalOpen(true);
                      } else {
                        // Pour les réservations existantes, ouvrir le modal de versement normal
                        setPaymentModalOpen(true);
                      }
                    }}
                    size="small"
                    sx={{
                      mt: 1,
                      color: '#d4af37',
                      borderColor: '#d4af37',
                      '&:hover': {
                        borderColor: '#b8941f',
                        color: '#b8941f',
                        backgroundColor: 'rgba(212, 175, 55, 0.1)'
                      }
                    }}
                  >
                    {isExistingReservation ? "Ajouter une nouvelle avance" : "Créer avec premier versement"}
                  </Button>
                )}

                {/* Historique des versements (uniquement pour les réservations existantes) */}
                {isExistingReservation && paymentHistory.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                      Historique des versements
                    </Typography>
                    <Paper variant="outlined" sx={{
                      p: 1,
                      maxHeight: 200,
                      overflow: 'auto',
                      borderColor: '#d4af37',
                      backgroundColor: 'rgba(212, 175, 55, 0.05)'
                    }}>
                      <Stack spacing={1}>
                        {paymentHistory.map((payment, index) => (
                          <Box key={index} sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            p: 1.5,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            backgroundColor: '#ffffff',
                            borderLeft: '4px solid #d4af37',
                            '&:hover': {
                              backgroundColor: 'rgba(212, 175, 55, 0.1)'
                            }
                          }}>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body2" fontWeight="bold" sx={{ color: '#000000' }}>
                                {payment.montant_verse} DT
                              </Typography>
                              <Typography variant="caption" color="text.secondary" display="block">
                                {new Date(payment.date_versement).toLocaleDateString('fr-FR')} - {payment.type_paiement_verse}
                              </Typography>
                              {payment.details_versement && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                  {payment.details_versement}
                                </Typography>
                              )}
                              {(payment.numero_compte || payment.banque) && (
                                <Typography variant="caption" color="text.secondary" display="block">
                                  {payment.numero_compte && `N°: ${payment.numero_compte}`}
                                  {payment.numero_compte && payment.banque && ' • '}
                                  {payment.banque && `Banque: ${payment.banque}`}
                                </Typography>
                              )}
                            </Box>
                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                              <IconButton
                                size="small"
                                onClick={() => handleEditPayment(payment)}
                                sx={{
                                  color: '#d4af37',
                                  '&:hover': {
                                    backgroundColor: 'rgba(212, 175, 55, 0.2)'
                                  }
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleDeletePayment(payment)}
                                sx={{
                                  color: '#dc3545',
                                  '&:hover': {
                                    backgroundColor: 'rgba(220, 53, 69, 0.1)'
                                  }
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                        ))}
                      </Stack>
                    </Paper>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                      Total versé: <strong style={{ color: '#d4af37' }}>{totalVersements} DT</strong>
                    </Typography>
                  </Box>
                )}

                <TextField
                  label="Remarque"
                  value={currentReservation.remarque}
                  onChange={(e) =>
                    setCurrentReservation({
                      ...currentReservation,
                      remarque: e.target.value,
                    })
                  }
                  placeholder="Informations supplémentaires"
                  size="small"
                  fullWidth
                  multiline
                  rows={2}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': {
                        borderColor: '#d4af37',
                      },
                      '&.Mui-focused fieldset': {
                        borderColor: '#d4af37',
                      },
                    }
                  }}
                />
              </>
            )}

            {error && <Alert severity="error" sx={{ mt: 1, border: '1px solid #dc3545' }}>{error}</Alert>}

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 1,
                mt: 2,
                pt: 2,
                borderTop: '1px solid #e0e0e0'
              }}
            >
              {isExistingReservation && (
                <Button
                  variant="contained"
                  onClick={handleCancel}
                  startIcon={<DangerousIcon />}
                  size="small"
                  disabled={isSaving}
                  sx={{
                    backgroundColor: '#dc3545',
                    color: '#ffffff',
                    fontWeight: 'bold',
                    '&:hover': {
                      backgroundColor: '#c82333',
                    },
                    '&:disabled': {
                      backgroundColor: '#e0e0e0',
                      color: '#666666'
                    }
                  }}
                >
                  Supprimer
                </Button>
              )}

              <Button
                variant="contained"
                onClick={handleSave}
                disabled={isSaving}
                size="small"
                sx={{
                  backgroundColor: '#d4af37',
                  color: '#000000',
                  fontWeight: 'bold',
                  '&:hover': {
                    backgroundColor: '#b8941f',
                  },
                  '&:disabled': {
                    backgroundColor: '#e0e0e0',
                    color: '#666666'
                  }
                }}
              >
                {isSaving
                  ? <CircularProgress size={24} sx={{ color: '#000000' }} />
                  : isExistingReservation
                    ? "Sauvegarder"
                    : "Sauvegarder"}
              </Button>

              {!isSaving && isExistingReservation && (
                <Button
                  variant="contained"
                  onClick={handleModification}
                  startIcon={<PrintIcon />}
                  size="small"
                  sx={{
                    backgroundColor: '#000000',
                    color: '#ffffff',
                    fontWeight: 'bold',
                    '&:hover': {
                      backgroundColor: '#333333',
                    }
                  }}
                >
                  Imprimer
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Modal>

      {/* Modal pour les nouveaux versements */}
      <PaymentModal
        open={paymentModalOpen}
        onClose={() => {
          setPaymentModalOpen(false);
          // NE PAS fermer le modal principal ici - supprimer onClose() 
        }}
        reservationId={currentReservation.id}
        onPaymentAdded={handlePaymentAdded}
        restAPayer={restAPayer}
        currentAvance={currentReservation.avance}
        isNewReservation={!isExistingReservation}
        onSaveAndAddPayment={isExistingReservation ? null : handleSaveAndAddPayment}
        reservationData={currentReservation}
      />

      {/* Modal pour l'édition des versements */}
      <EditPaymentModal
        open={editPaymentModalOpen}
        onClose={() => {
          setEditPaymentModalOpen(false);
          setSelectedPayment(null);
        }}
        payment={selectedPayment}
        onPaymentUpdated={handlePaymentUpdated}
        restAPayer={restAPayer}
      />

      {/* Dialog de confirmation de suppression */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        PaperProps={{
          sx: {
            borderTop: '5px solid #d4af37'
          }
        }}
      >
        <DialogTitle sx={{ color: '#d4af37', fontWeight: 'bold' }}>
          Confirmer la suppression
        </DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer ce versement de {paymentToDelete?.montant_verse} DT ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteConfirmOpen(false)}
            sx={{
              color: '#000000',
              '&:hover': {
                color: '#d4af37',
                backgroundColor: 'rgba(212, 175, 55, 0.1)'
              }
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={confirmDeletePayment}
            variant="contained"
            sx={{
              backgroundColor: '#dc3545',
              color: '#ffffff',
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: '#c82333',
              }
            }}
          >
            Supprimer
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}