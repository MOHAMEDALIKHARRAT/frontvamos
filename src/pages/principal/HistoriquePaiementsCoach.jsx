import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Close as CloseIcon, History as HistoryIcon } from "@mui/icons-material";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getFreshToken = () => {
  let token = localStorage.getItem("authToken");
  if (!token) throw new Error("Token non trouvé");
  token = token.trim();
  token = token.replace(/^['"]|['"]$/g, "");
  return token;
};

const createAxiosInstance = () => {
  const instance = axios.create();
  instance.interceptors.request.use((config) => {
    config.headers.Authorization = `Bearer ${getFreshToken()}`;
    return config;
  });
  return instance;
};

export default function HistoriquePaiementsCoach({ open, onClose, coachId, adherentId, adherentNom, adherentPrenom }) {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalPaye, setTotalPaye] = useState(0);

  useEffect(() => {
    if (open && coachId && adherentId) {
      fetchPaiements();
    }
  }, [open, coachId, adherentId]);

  const fetchPaiements = async () => {
    setLoading(true);
    try {
      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance.get(
        `${API_BASE_URL}/coaches/${coachId}/paiements/adherent/${adherentId}`
      );
      setPaiements(response.data.paiements || []);
      setTotalPaye(response.data.total_paye || 0);
    } catch (err) {
      console.error("Erreur lors du chargement des paiements:", err);
    } finally {
      setLoading(false);
    }
  };

  const getMethodeIcon = (methode) => {
    switch (methode) {
      case "espece": return "💰";
      case "cheque": return "📝";
      case "virement": return "🏦";
      case "carte": return "💳";
      default: return "💵";
    }
  };

  // Fonction pour convertir un montant en nombre
  const formatMontant = (montant) => {
    if (montant === null || montant === undefined) return "0.00";
    const nombre = typeof montant === 'string' ? parseFloat(montant) : montant;
    return isNaN(nombre) ? "0.00" : nombre.toFixed(2);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box display="flex" alignItems="center" gap={1}>
          <HistoryIcon sx={{ color: "#D9D932" }} />
          <Typography variant="h6">
            Historique des paiements - {adherentNom} {adherentPrenom}
          </Typography>
        </Box>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Box sx={{ mb: 3, p: 2, bgcolor: "#FEF3C7", borderRadius: 2 }}>
              <Typography variant="body2" color="#92400E">
                Total payé à ce jour: <strong>{formatMontant(totalPaye)} dt</strong>
              </Typography>
            </Box>
            
            {paiements.length === 0 ? (
              <Typography color="textSecondary" textAlign="center" py={4}>
                Aucun paiement enregistré pour cet adhérent
              </Typography>
            ) : (
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#F3F4F6" }}>
                      <TableCell>Date</TableCell>
                      <TableCell>Montant</TableCell>
                      <TableCell>Méthode</TableCell>
                      <TableCell>Détails</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paiements.map((paiement) => (
                      <TableRow key={paiement.id}>
                        <TableCell>
                          {paiement.date_paiement 
                            ? new Date(paiement.date_paiement).toLocaleDateString("fr-FR") 
                            : "Date non spécifiée"}
                        </TableCell>
                        <TableCell>
                          <Typography fontWeight="700" color="#DC2626">
                            {formatMontant(paiement.montant)} dt
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={paiement.methode_paiement || "Non spécifié"} 
                            size="small" 
                            icon={<span>{getMethodeIcon(paiement.methode_paiement)}</span>} 
                          />
                        </TableCell>
                        <TableCell>{paiement.details || "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}