import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
  CircularProgress,
  Button,
} from "@mui/material";
import "./ModaleAbonnement.css";

// Liste statique de cours
const coursList = [
  { nom: "Football" },
  { nom: "Padel" },
  { nom: "Gymnastique" },
];

export default function ModaleAbonnement({
  isOpen,
  onClose,
  mode,
  abonnement,
  addAbonnement,
  updateAbonnement,
}) {
  const [formData, setFormData] = useState({
    cours: "",
    dateDebut: "",
    dateFin: "",
    prixTTC: "",
    totalPaye: "",
    resteAPayer: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    cours: "",
    dateDebut: "",
    dateFin: "",
    prixTTC: "",
    totalPaye: "",
  });

  useEffect(() => {
    if (mode === "edit" && abonnement) {
      setFormData({
        cours: abonnement.cours,
        dateDebut: abonnement.dateDebut.split("T")[0],
        dateFin: abonnement.dateFin.split("T")[0],
        prixTTC: abonnement.prixTTC.toString(),
        totalPaye: abonnement.totalPaye.toString(),
        resteAPayer: abonnement.resteAPayer.toString(),
      });
    } else {
      setFormData({
        cours: "",
        dateDebut: "",
        dateFin: "",
        prixTTC: "",
        totalPaye: "",
        resteAPayer: "",
      });
    }
  }, [mode, abonnement]);

  const validateForm = useCallback(() => {
    let isValid = true;
    const newErrors = {
      cours: "",
      dateDebut: "",
      dateFin: "",
      prixTTC: "",
      totalPaye: "",
    };

    if (!formData.cours.trim()) {
      newErrors.cours = "Le cours est requis.";
      isValid = false;
    }
    if (!formData.dateDebut) {
      newErrors.dateDebut = "La date de début est requise.";
      isValid = false;
    }
    if (!formData.dateFin) {
      newErrors.dateFin = "La date de fin est requise.";
      isValid = false;
    }
    if (!formData.prixTTC || isNaN(formData.prixTTC) || Number(formData.prixTTC) <= 0) {
      newErrors.prixTTC = "Le prix TTC doit être un nombre positif.";
      isValid = false;
    }
    if (!formData.totalPaye || isNaN(formData.totalPaye) || Number(formData.totalPaye) < 0) {
      newErrors.totalPaye = "Le total payé doit être un nombre non négatif.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updatedFormData = { ...prev, [name]: value };
      if (name === "prixTTC" || name === "totalPaye") {
        const prix = Number(updatedFormData.prixTTC) || 0;
        const paye = Number(updatedFormData.totalPaye) || 0;
        updatedFormData.resteAPayer = (prix - paye).toFixed(2);
      }
      return updatedFormData;
    });

    setErrors((prev) => ({
      ...prev,
      [name]: value.trim()
        ? name === "prixTTC" && (isNaN(value) || Number(value) <= 0)
          ? "Le prix TTC doit être un nombre positif."
          : name === "totalPaye" && (isNaN(value) || Number(value) < 0)
          ? "Le total payé doit être un nombre non négatif."
          : ""
        : `${name.charAt(0).toUpperCase() + name.slice(1)} est requis.`,
    }));
  };

  const handleCoursChange = (event, value) => {
    setFormData((prev) => ({ ...prev, cours: value ? value.nom : "" }));
    setErrors((prev) => ({
      ...prev,
      cours: value ? "" : "Le cours est requis.",
    }));
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    setLoading(true);

    const abonnementData = {
      ...formData,
      prixTTC: Number(formData.prixTTC),
      totalPaye: Number(formData.totalPaye),
      resteAPayer: Number(formData.resteAPayer),
      ...(mode === "edit" && { id: abonnement.id }),
    };

    if (mode === "edit") {
      updateAbonnement(abonnementData);
    } else {
      addAbonnement(abonnementData);
    }

    setLoading(false);
    onClose();
  };

  const handleCloseWithConfirmation = () => {
    if (
      formData.cours.trim() ||
      formData.dateDebut ||
      formData.dateFin ||
      formData.prixTTC ||
      formData.totalPaye ||
      formData.resteAPayer
    ) {
      if (window.confirm("Vous avez des modifications non enregistrées. Voulez-vous vraiment annuler ?")) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") handleCloseWithConfirmation();
  };

  if (!isOpen) return null;

  return createPortal(
    <Dialog
      open={isOpen}
      onClose={handleCloseWithConfirmation}
      onKeyDown={handleKeyDown}
      maxWidth="sm"
      fullWidth
      PaperProps={{ className: "modal-abonnement-content" }}
    >
      <DialogTitle className="modal-abonnement-title">
        {mode === "edit" ? "Modifier l'abonnement" : "Ajouter un abonnement"}
      </DialogTitle>
      <DialogContent className="modal-abonnement-body">
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
            <CircularProgress />
          </div>
        ) : (
          <>
            <Autocomplete
              options={coursList}
              getOptionLabel={(option) => option.nom}
              value={coursList.find((cours) => cours.nom === formData.cours) || null}
              onChange={handleCoursChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Cours"
                  margin="dense"
                  variant="outlined"
                  error={!!errors.cours}
                  helperText={errors.cours}
                />
              )}
              sx={{ marginTop: 2 }}
            />
            <TextField
              margin="dense"
              name="dateDebut"
              label="Date de début"
              type="date"
              fullWidth
              value={formData.dateDebut}
              onChange={handleInputChange}
              error={!!errors.dateDebut}
              helperText={errors.dateDebut}
              variant="outlined"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              margin="dense"
              name="dateFin"
              label="Date de fin"
              type="date"
              fullWidth
              value={formData.dateFin}
              onChange={handleInputChange}
              error={!!errors.dateFin}
              helperText={errors.dateFin}
              variant="outlined"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              margin="dense"
              name="prixTTC"
              label="Prix HT (dt)"
              type="number"
              fullWidth
              value={formData.prixTTC}
              onChange={handleInputChange}
              error={!!errors.prixTTC}
              helperText={errors.prixTTC}
              variant="outlined"
            />
            <TextField
              margin="dense"
              name="totalPaye"
              label="Total payé (dt)"
              type="number"
              fullWidth
              value={formData.totalPaye}
              onChange={handleInputChange}
              error={!!errors.totalPaye}
              helperText={errors.totalPaye}
              variant="outlined"
            />
            <TextField
              margin="dense"
              name="resteAPayer"
              label="Reste à payer (dt)"
              type="number"
              fullWidth
              value={formData.resteAPayer}
              disabled
              variant="outlined"
            />
          </>
        )}
      </DialogContent>
      <DialogActions className="modal-abonnement-footer">
        <Button onClick={handleCloseWithConfirmation} className="modal-abonnement-cancel">
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          className="modal-abonnement-save"
          disabled={loading}
        >
          {mode === "edit" ? "Sauvegarder" : "Ajouter"}
        </Button>
      </DialogActions>
    </Dialog>,
    document.body
  );
}