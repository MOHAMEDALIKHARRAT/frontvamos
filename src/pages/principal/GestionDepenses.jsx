import React, { useState, useEffect } from "react";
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
  Divider,
  InputAdornment,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  LocalAtm as LocalAtmIcon,
  Close as CloseIcon,
  CalendarToday as CalendarIcon,
  Description as DescriptionIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as CheckCircleIcon,
  Category as CategoryIcon
} from "@mui/icons-material";
import axios from "axios";



// No static coach payment types here; only use backend type_depenses

const GestionDepenses = ({ open, onClose, onDepenseAdded }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [montant, setMontant] = useState("");
  const [description, setDescription] = useState("");
  const [dateDepense, setDateDepense] = useState("");
  const [typeDepenseId, setTypeDepenseId] = useState("");
  const [typeDepenses, setTypeDepenses] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const getToken = () => localStorage.getItem('authToken');

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getNowDateTimeLocal = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const localDate = new Date(now.getTime() - offset * 60 * 1000);
    return localDate.toISOString().slice(0, 16);
  };

  const formatDateTimeForAPI = (value) => {
    if (!value) return null;

    if (value.includes('T')) {
      const [datePart, timePart] = value.split('T');
      return `${datePart} ${timePart.length === 5 ? `${timePart}:00` : timePart}`;
    }

    return value;
  };

  const isStaticType = false; // static coach payment types removed

  // Initialiser la date à aujourd'hui
  useEffect(() => {
    if (open) {
      setDateDepense(getNowDateTimeLocal());
      setTypeDepenseId("");
      setError("");
      setSuccess(false);

      // Charger les types de dépenses depuis le backend
      axios.get(`${API_BASE_URL}/type-depenses`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      }).then(res => {
        const backendTypes = res.data || [];
        setTypeDepenses(backendTypes);
      }).catch(() => {
        setTypeDepenses([]);
      });

      // Charger les coaches (si besoin ailleurs)
      axios.get(`${API_BASE_URL}/coaches`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      }).then(res => {
        setCoaches(res.data || []);
      }).catch(() => {
        setCoaches([]);
      });
    }
  }, [open]);

  // Coach payment logic removed from this page (salary/advance/complement)

  const handleSubmit = async () => {
    if (!montant || isNaN(montant) || parseFloat(montant) <= 0) {
      setError("Veuillez entrer un montant valide pour la dépense");
      return;
    }

    if (!description.trim()) {
      setError("Veuillez entrer une description pour la dépense");
      return;
    }

    if (!dateDepense) {
      setError("Veuillez sélectionner une date pour la dépense");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Préparer la description
      const finalDescription = description.trim();

      // 1. Créer la dépense
      const response = await axios.post(`${API_BASE_URL}/depenses`, {
        montant: parseFloat(montant),
        description: finalDescription,
        created_at: formatDateTimeForAPI(dateDepense),
        type_depense_id: typeDepenseId || null
      }, {
        headers: {
          'Authorization': `Bearer ${getToken()}`
        }
      });


      if (response.status === 200 || response.status === 201) {
        setSuccess(true);
        setTimeout(() => {
            setMontant("");
            setDescription("");
            setDateDepense(getNowDateTimeLocal());
            setTypeDepenseId("");

          if (onDepenseAdded) {
            onDepenseAdded();
          }

          onClose();
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Erreur lors de l'enregistrement de la dépense");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMontant("");
    setDescription("");
    setDateDepense(getNowDateTimeLocal());
    setTypeDepenseId("");
    setError("");
    setSuccess(false);
    setError("");
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: '2px solid #000',
          bgcolor: '#fff',
          position: 'relative',
          overflow: 'hidden'
        }
      }}
    >
      {/* Effet décoratif */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 4,
        background: 'linear-gradient(90deg, #d4af37 0%, #000 100%)',
      }} />

      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pt: 1
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{
              width: 50,
              height: 50,
              borderRadius: 2,
              bgcolor: '#000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid #d4af37'
            }}>
              <LocalAtmIcon sx={{ fontSize: 28, color: '#d4af37' }} />
            </Box>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: '800', color: '#000' }}>
                Nouvelle Dépense
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Enregistrez une nouvelle sortie d'argent
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={handleClose}
            sx={{
              color: '#000',
              '&:hover': {
                color: '#d4af37',
                bgcolor: 'rgba(212,175,55,0.1)'
              }
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)', mx: 3 }} />

      <DialogContent sx={{ pt: 3 }}>
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 2,
              bgcolor: '#000',
              color: '#fff',
              border: '2px solid #d4af37',
              '& .MuiAlert-icon': {
                color: '#d4af37'
              }
            }}
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{
              mb: 3,
              borderRadius: 2,
              bgcolor: '#d4af37',
              color: '#000',
              border: '2px solid #000',
              '& .MuiAlert-icon': {
                color: '#000'
              }
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CheckCircleIcon />
              <Typography variant="body1" fontWeight="600">
                Dépense enregistrée avec succès!
              </Typography>
            </Box>
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Date */}
          <TextField
            label="Date et heure de la dépense"
            type="datetime-local"
            value={dateDepense}
            onChange={(e) => setDateDepense(e.target.value)}
            fullWidth
            disabled={loading}
            InputLabelProps={{
              shrink: true,
              sx: { color: '#000' }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarIcon sx={{ color: '#d4af37' }} />
                </InputAdornment>
              ),
              inputProps: {
                max: getNowDateTimeLocal()
              }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '& fieldset': { borderColor: '#000' },
                '&:hover fieldset': { borderColor: '#d4af37' },
                '&.Mui-focused fieldset': { borderColor: '#d4af37' }
              }
            }}
          />

          {/* Type de dépense */}
          {typeDepenses.length > 0 && (
            <FormControl fullWidth disabled={loading}>
              <InputLabel sx={{ color: '#000', '&.Mui-focused': { color: '#d4af37' } }}>Type de dépense</InputLabel>
              <Select
                value={typeDepenseId}
                onChange={(e) => {
                  setTypeDepenseId(e.target.value);
                  setSelectedCoachId("");
                  setCoachResteAPayer(null);
                }}
                label="Type de dépense"
                startAdornment={
                  <InputAdornment position="start">
                    <CategoryIcon sx={{ color: '#d4af37' }} />
                  </InputAdornment>
                }
                sx={{
                  borderRadius: 2,
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#000' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#d4af37' },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#d4af37' }
                }}
              >
                <MenuItem value=""><em>Aucun type</em></MenuItem>
                {typeDepenses.map((t) => (
                  <MenuItem key={t.id} value={t.id}>{t.nom}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}

          {/* Sélection du Coach avec Autocomplete (Recherche) */}
          {isStaticType && coaches.length > 0 && (
            <Autocomplete
              options={coaches}
              getOptionLabel={(coach) => `${coach.nom} ${coach.prenom}`}
              value={coaches.find(c => c.id === selectedCoachId) || null}
              onChange={(event, newValue) => {
                setSelectedCoachId(newValue ? newValue.id : "");
              }}
              disabled={loading}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Rechercher un Coach"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: '#d4af37' }} />
                        </InputAdornment>
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#000' },
                      '&:hover fieldset': { borderColor: '#d4af37' },
                      '&.Mui-focused fieldset': { borderColor: '#d4af37' }
                    },
                    '& .MuiInputLabel-root': {
                      color: '#000',
                      '&.Mui-focused': { color: '#d4af37' }
                    }
                  }}
                />
              )}
              noOptionsText="Aucun coach trouvé"
            />
          )}

          {/* Reste à Payer */}
          {isStaticType && selectedCoachId && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2,
                border: '2px solid #000',
                bgcolor: '#fafafa',
              }}
            >
              {loadingReste ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, py: 1 }}>
                  <CircularProgress size={20} sx={{ color: '#d4af37' }} />
                  <Typography variant="body2" sx={{ color: '#666' }}>Calcul en cours...</Typography>
                </Box>
              ) : coachResteAPayer ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <WalletIcon sx={{ color: '#d4af37', fontSize: 20 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: '700', color: '#000' }}>
                      Situation financière du coach
                    </Typography>
                  </Box>
                  <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Commission totale ({coachResteAPayer.commissionRate}% × {coachResteAPayer.totalPrixSeance.toFixed(2)} DT)
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: '600', color: '#e67e22' }}>
                      {coachResteAPayer.totalCommission.toFixed(2)} DT
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#666' }}>
                      Total horaire ({coachResteAPayer.totalHours.toFixed(1)}h × {coachResteAPayer.hourlyRate} DT)
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: '600', color: '#8e44ad' }}>
                      {coachResteAPayer.totalHoraire.toFixed(2)} DT
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#666' }}>Total versé</Typography>
                    <Typography variant="body2" sx={{ fontWeight: '600', color: '#3498db' }}>
                      {coachResteAPayer.totalPaid.toFixed(2)} DT
                    </Typography>
                  </Box>
                  <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)' }} />
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: coachResteAPayer.resteAPayer > 0 ? 'rgba(231,76,60,0.08)' : 'rgba(39,174,96,0.08)',
                    border: `1px solid ${coachResteAPayer.resteAPayer > 0 ? 'rgba(231,76,60,0.3)' : 'rgba(39,174,96,0.3)'}`
                  }}>
                    <Typography variant="body1" sx={{ fontWeight: '700', color: '#000' }}>
                      Reste à payer
                    </Typography>
                    <Typography variant="h6" sx={{
                      fontWeight: '800',
                      color: coachResteAPayer.resteAPayer > 0 ? '#e74c3c' : '#27ae60'
                    }}>
                      {coachResteAPayer.resteAPayer.toFixed(2)} DT
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Typography variant="body2" sx={{ color: '#999', textAlign: 'center' }}>
                  Aucune donnée disponible
                </Typography>
              )}
            </Paper>
          )}

          {/* Type de paiement et Méthode de paiement (affiché pour les types statiques avec coach) */}
          {isStaticType && selectedCoachId && (
            <Box sx={{ display: 'flex', gap: 2 }}>
              {/* Type de paiement */}
              <FormControl fullWidth disabled={loading}>
                <InputLabel sx={{ color: '#000', '&.Mui-focused': { color: '#d4af37' } }}>Type de paiement</InputLabel>
                <Select
                  value={typePaiement}
                  onChange={(e) => setTypePaiement(e.target.value)}
                  label="Type de paiement"
                  startAdornment={
                    <InputAdornment position="start">
                      <PaymentIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: 2,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#000' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#d4af37' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#d4af37' }
                  }}
                >
                  <MenuItem value="salaire">Salaire</MenuItem>
                  <MenuItem value="avance">Avance</MenuItem>
                  <MenuItem value="commission">Commission</MenuItem>
                  <MenuItem value="prime">Prime</MenuItem>
                  <MenuItem value="autre">Autre</MenuItem>
                </Select>
              </FormControl>

              {/* Méthode de paiement */}
              <FormControl fullWidth disabled={loading}>
                <InputLabel sx={{ color: '#000', '&.Mui-focused': { color: '#d4af37' } }}>Méthode de paiement</InputLabel>
                <Select
                  value={methodePaiement}
                  onChange={(e) => setMethodePaiement(e.target.value)}
                  label="Méthode de paiement"
                  startAdornment={
                    <InputAdornment position="start">
                      <CreditCardIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: 2,
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#000' },
                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#d4af37' },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#d4af37' }
                  }}
                >
                  <MenuItem value="espece">Espèce</MenuItem>
                  <MenuItem value="cheque">Chèque</MenuItem>
                  <MenuItem value="virement">Virement</MenuItem>
                  <MenuItem value="carte">Carte</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}

          {/* Montant */}
          <TextField
            label="Montant (dt)"
            type="number"
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
            fullWidth
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MoneyIcon sx={{ color: '#d4af37' }} />
                </InputAdornment>
              ),
              inputProps: { min: 0, step: "0.01" }
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '& fieldset': { borderColor: '#000' },
                '&:hover fieldset': { borderColor: '#d4af37' },
                '&.Mui-focused fieldset': { borderColor: '#d4af37' }
              },
              '& .MuiInputLabel-root': {
                color: '#000',
                '&.Mui-focused': { color: '#d4af37' }
              }
            }}
            placeholder="0.00"
          />

          {/* Description */}
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
            disabled={loading}
            placeholder="Décrivez la nature de cette dépense..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                  <DescriptionIcon sx={{ color: '#d4af37' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                '& fieldset': { borderColor: '#000' },
                '&:hover fieldset': { borderColor: '#d4af37' },
                '&.Mui-focused fieldset': { borderColor: '#d4af37' }
              },
              '& .MuiInputLabel-root': {
                color: '#000',
                '&.Mui-focused': { color: '#d4af37' }
              }
            }}
          />
        </Box>
      </DialogContent>

      <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)', mx: 3 }} />

      <DialogActions sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.02)' }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          variant="outlined"
          sx={{
            borderRadius: 2,
            borderColor: '#000',
            color: '#000',
            fontWeight: '600',
            px: 4,
            py: 1.2,
            '&:hover': {
              borderColor: '#333',
              bgcolor: 'rgba(0,0,0,0.05)'
            }
          }}
        >
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || !montant || !description.trim() || !dateDepense || success}
          startIcon={loading ? <CircularProgress size={20} sx={{ color: '#000' }} /> : null}
          sx={{
            borderRadius: 2,
            bgcolor: '#d4af37',
            color: '#000',
            fontWeight: '700',
            px: 4,
            py: 1.2,
            border: '2px solid #000',
            '&:hover': {
              bgcolor: '#b8941f',
              transform: 'translateY(-2px)',
              boxShadow: '0 8px 20px rgba(212,175,55,0.4)'
            },
            '&:disabled': {
              bgcolor: '#e0e0e0',
              color: '#999',
              borderColor: '#ccc'
            },
            transition: 'all 0.3s'
          }}
        >
          {loading ? "Enregistrement..." : "Enregistrer la dépense"}
        </Button>
      </DialogActions>

      {/* Note informative */}
      <Box sx={{
        p: 2,
        bgcolor: 'rgba(212,175,55,0.05)',
        borderTop: '1px solid rgba(212,175,55,0.2)'
      }}>
        <Typography variant="caption" sx={{ color: '#666', display: 'flex', alignItems: 'center', gap: 1 }}>
          <DescriptionIcon sx={{ fontSize: 14, color: '#d4af37' }} />
          <span>Les dépenses sont enregistrées définitivement dans votre historique financier.</span>
        </Typography>
      </Box>
    </Dialog>
  );
};

export default GestionDepenses;