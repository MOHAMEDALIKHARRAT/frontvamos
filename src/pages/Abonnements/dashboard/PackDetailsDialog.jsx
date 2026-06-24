import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Box,
  Avatar,
  Chip,
  Typography,
} from "@mui/material";

const PackDetailsDialog = ({ open, onClose, packDetails }) => {
  if (!packDetails) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ 
        background: "linear-gradient(45deg, #1976d2 0%, #42a5f5 100%)",
        color: "white",
        fontWeight: "bold",
      }}>
         Détails du Pack
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: "#f5f5f5" }}>
                <TableCell sx={{ fontWeight: "bold" }}>Adhérent</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Cours</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Groupe</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {packDetails.map((detail, index) => (
                <TableRow key={index} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: "#1976d2", fontSize: 14 }}>
                        {detail.adherent_nom?.charAt(0)}{detail.adherent_prenom?.charAt(0)}
                      </Avatar>
                      {detail.adherent_nom} {detail.adherent_prenom}
                    </Box>
                  </TableCell>
                  <TableCell>{detail.cours_nom || "Non spécifié"}</TableCell>
                  <TableCell>
                    <Chip 
                      label={detail.groupe_nom || "Aucun"} 
                      size="small" 
                      variant="outlined"
                      color="default"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      <DialogActions>
        <Button 
          onClick={onClose} 
          variant="contained" 
          sx={{ borderRadius: 2 }}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PackDetailsDialog;