import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
  Divider,
} from "@mui/material";
import {
  Close as CloseIcon,
  Payment as PaymentIcon,
  AttachMoney as AttachMoneyIcon,
  AccountBalance as BankIcon,
  CreditCard as CreditCardIcon,
} from "@mui/icons-material";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const styles = {
  primary: {
    color: "#D9D932",
    dark: "#252501",
  },
  state: {
    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B",
  },
  neutral: {
    gray100: "#F3F4F6",
    gray200: "#E5E7EB",
    gray300: "#D1D5DB",
    gray400: "#9CA3AF",
    gray500: "#6B7280",
    gray600: "#4B5563",
    gray700: "#374151",
    gray800: "#1F2937",
    gray900: "#111827",
  },
};

const getFreshToken = () => {
  let token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("Token non trouvé");
  }
  token = token.trim();
  token = token.replace(/^['"]|['"]$/g, "");
  return token;
};

const createAxiosInstance = () => {
  const instance = axios.create();
  instance.interceptors.request.use(
    (config) => {
      const token = getFreshToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
  return instance;
};

export default function PaiementCoachModal({ open, onClose, adherent, coachInfo, montantSuggere, onPaiementSuccess }) {
  const [montant, setMontant] = useState(montantSuggere || 0);
  const [methodePaiement, setMethodePaiement] = useState("espece");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const handleMontantChange = (e) => {
    let valeur = parseFloat(e.target.value);
    if (isNaN(valeur)) valeur = 0;
    
    if (valeur > montantSuggere) {
      setError(`Le montant ne peut pas dépasser ${montantSuggere} dt (montant suggéré)`);
      setMontant(montantSuggere);
    } else {
      setError("");
      setMontant(valeur);
    }
  };

  const handleSubmit = async () => {
    if (montant <= 0) {
      setError("Le montant doit être supérieur à 0");
      return;
    }

    if (montant > montantSuggere) {
      setError(`Le montant ne peut pas dépasser ${montantSuggere} dt`);
      return;
    }

    if (!coachInfo || !coachInfo.id) {
      setError("Informations du coach manquantes");
      return;
    }

    if (!adherent || !adherent.id) {
      setError("Informations de l'adhérent manquantes");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance.post(`${API_BASE_URL}/coaches/payer-adherent`, {
        coach_id: coachInfo.id,
        adherent_id: adherent.id,
        montant: parseFloat(montant),
        methode_paiement: methodePaiement,
        details: details || `Paiement pour ${adherent.nom || ''} ${adherent.prenom || ''} - ${montant} dt`
      });

      if (onPaiementSuccess) {
        onPaiementSuccess(response.data.payment);
      }
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors du paiement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: `1px solid ${styles.neutral.gray200}`,
          pb: 2,
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5}>
          <PaymentIcon sx={{ color: styles.primary.color }} />
          <Typography variant="h6" sx={{ fontWeight: "800", color: styles.neutral.gray900 }}>
            Paiement du Coach
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ p: 2, borderRadius: "16px", backgroundColor: styles.neutral.gray100, mb: 3 }}>
          <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontWeight: "600" }}>
            Adhérent
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: "800", color: styles.neutral.gray900 }}>
            {adherent?.nom || "Non spécifié"} {adherent?.prenom || ""}
          </Typography>
        </Box>

        <Box sx={{ p: 2, borderRadius: "16px", backgroundColor: "#FEF3C7", mb: 3, border: `1px solid ${styles.state.warning}` }}>
          <Typography variant="caption" sx={{ color: "#92400E", fontWeight: "600" }}>Coach</Typography>
          <Typography variant="h6" sx={{ fontWeight: "800", color: "#92400E" }}>
            {coachInfo?.nom || "Non spécifié"} {coachInfo?.prenom || ""}
          </Typography>
          <Typography variant="caption" sx={{ color: "#92400E", display: "block", mt: 0.5 }}>
            Taux horaire: {coachInfo?.hourly_rate || 0} dt/h
          </Typography>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ mb: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="body2" sx={{ fontWeight: "700", color: styles.neutral.gray700 }}>
              Montant à payer
            </Typography>
            <Typography variant="caption" sx={{ color: styles.state.warning, fontWeight: "600" }}>
              Maximum: {montantSuggere} dt
            </Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={2}>
            <TextField
              type="number"
              value={montant}
              onChange={handleMontantChange}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>dt</Typography>,
                inputProps: { min: 0, max: montantSuggere, step: 0.01 }
              }}
              fullWidth
              size="medium"
              error={montant > montantSuggere}
              helperText={montant > montantSuggere && `Maximum: ${montantSuggere} dt`}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px", backgroundColor: styles.neutral.white } }}
            />
            {montantSuggere > 0 && (
              <Button variant="outlined" onClick={() => { setMontant(montantSuggere); setError(""); }} sx={{ borderRadius: "12px", borderColor: styles.primary.color, color: styles.primary.dark, whiteSpace: "nowrap" }}>
                Max: {montantSuggere} dt
              </Button>
            )}
          </Box>
          <Typography variant="caption" sx={{ color: styles.neutral.gray500, mt: 1, display: "block" }}>
            💡 Montant suggéré basé sur les heures de présence du coach
          </Typography>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: "700", mb: 1, color: styles.neutral.gray700 }}>
            Méthode de paiement
          </Typography>
          <FormControl fullWidth size="medium">
            <Select value={methodePaiement} onChange={(e) => setMethodePaiement(e.target.value)} sx={{ borderRadius: "12px" }}>
              <MenuItem value="espece"><Box display="flex" alignItems="center" gap={1}><AttachMoneyIcon sx={{ fontSize: 18 }} />Espèces</Box></MenuItem>
              <MenuItem value="cheque"><Box display="flex" alignItems="center" gap={1}><BankIcon sx={{ fontSize: 18 }} />Chèque</Box></MenuItem>
              <MenuItem value="virement"><Box display="flex" alignItems="center" gap={1}><BankIcon sx={{ fontSize: 18 }} />Virement</Box></MenuItem>
              <MenuItem value="carte"><Box display="flex" alignItems="center" gap={1}><CreditCardIcon sx={{ fontSize: 18 }} />Carte</Box></MenuItem>
            </Select>
          </FormControl>
        </Box>

        <TextField
          label="Détails (optionnel)"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          fullWidth
          multiline
          rows={2}
          sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" } }}
        />

        {error && <Alert severity="error" sx={{ mt: 2, borderRadius: "12px" }}>{error}</Alert>}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button onClick={onClose} sx={{ borderRadius: "10px" }}>Annuler</Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading || montant <= 0 || montant > montantSuggere || !coachInfo?.id || !adherent?.id}
          sx={{ borderRadius: "10px", backgroundColor: styles.primary.color, color: "#000", fontWeight: "700", "&:hover": { backgroundColor: styles.primary.dark, color: "#fff" } }}
        >
          {loading ? <CircularProgress size={24} /> : "Confirmer le paiement"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}