import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    MenuItem,
    InputAdornment,
    Box,
    Typography,
    IconButton,
    Avatar
} from "@mui/material";
import {
    Close as CloseIcon,
    Edit as EditIcon,
    Save as SaveIcon,
    CalendarToday as CalendarIcon,
    AttachMoney as MoneyIcon
} from "@mui/icons-material";

const PAYMENT_TYPES = [
    { value: "espece", label: "Espèce" },
    { value: "cheque", label: "Chèque" },
    { value: "carte", label: "Carte Bancaire" },
    { value: "virement", label: "Virement" },
];

const AbonnementEditModal = ({ open, onClose, abonnement, onUpdate }) => {
    const [formData, setFormData] = useState({
        date_debut: "",
        date_fin: "",
        durer_mois: 0,
        prix_ttc: 0,
        type_paiement: "",
        avance_paiement: 0,
        remarque: "",
        details_paiement: ""
    });

    useEffect(() => {
        if (abonnement) {
            const formatDateForInput = (dateStr) => {
                if (!dateStr) return "";
                const date = new Date(dateStr);
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            };

            setFormData({
                date_debut: formatDateForInput(abonnement.date_debut),
                date_fin: formatDateForInput(abonnement.date_fin),
                durer_mois: abonnement.durer_mois || 0,
                prix_ttc: abonnement.prix_ttc || 0,
                type_paiement: abonnement.type_paiement || "espece",
                avance_paiement: abonnement.avance_paiement || 0,
                remarque: abonnement.remarque || "",
                details_paiement: abonnement.details_paiement || ""
            });
        }
    }, [abonnement]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        let updatedData = { ...formData, [name]: value };

        // Automatic duration calculation
        if (name === "date_debut" || name === "date_fin") {
            const start = name === "date_debut" ? new Date(value) : new Date(formData.date_debut);
            const end = name === "date_fin" ? new Date(value) : new Date(formData.date_fin);

            if (start && end && !isNaN(start) && !isNaN(end) && end > start) {
                // Calculate difference in months
                let months = (end.getFullYear() - start.getFullYear()) * 12;
                months -= start.getMonth();
                months += end.getMonth();

                // Adjust for days (if end day is less than start day, it's not a full month)
                // However, for subscriptions, often a rough month count is preferred or exact logic. 
                // Let's use a rough approximation or exact date diff. 
                // The user said "automatiquement la durer_mois soit modifier".
                // Let's stick to the difference in months logic used in many systems:
                // Or simply round to nearest month?

                // Let's try to match typical subscription logic:
                const diffTime = Math.abs(end - start);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                const approxMonths = Math.round(diffDays / 30);

                updatedData.durer_mois = approxMonths > 0 ? approxMonths : 1;
            }
        }

        setFormData(updatedData);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdate(abonnement.id, formData);
    };

    if (!abonnement) return null;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: 'hidden'
                }
            }}
        >
            <DialogTitle sx={{
                bgcolor: '#d4af37',
                color: '#000',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '4px solid #000'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: '#000', color: '#d4af37' }}>
                        <EditIcon />
                    </Avatar>
                    <Box>
                        <Typography variant="h6" fontWeight="bold">
                            Modifier l'Abonnement
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.7 }}>
                            Mettez à jour les détails de l'abonnement
                        </Typography>
                    </Box>
                </Box>
                <IconButton onClick={onClose} sx={{ color: '#000' }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <form onSubmit={handleSubmit}>
                <DialogContent sx={{ p: 4 }}>
                    <Grid container spacing={3}>

                        {/* Période */}
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" sx={{ mb: 2, color: '#d4af37', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                <CalendarIcon sx={{ verticalAlign: 'middle', mr: 1, fontSize: 20 }} />
                                Période & Durée
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                    <TextField
                                        fullWidth
                                        label="Date Début"
                                        type="date"
                                        name="date_debut"
                                        value={formData.date_debut}
                                        onChange={handleChange}
                                        InputLabelProps={{ shrink: true }}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <TextField
                                        fullWidth
                                        label="Date Fin"
                                        type="date"
                                        name="date_fin"
                                        value={formData.date_fin}
                                        onChange={handleChange}
                                        InputLabelProps={{ shrink: true }}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <TextField
                                        fullWidth
                                        label="Durée (mois)"
                                        type="number"
                                        name="durer_mois"
                                        value={formData.durer_mois}
                                        onChange={handleChange} // Allow manual override if needed
                                        InputProps={{
                                            endAdornment: <InputAdornment position="end">Mois</InputAdornment>,
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Paiement */}
                        <Grid item xs={12} sx={{ mt: 1 }}>
                            <Typography variant="subtitle2" sx={{ mb: 2, color: '#d4af37', fontWeight: 'bold', textTransform: 'uppercase' }}>
                                <MoneyIcon sx={{ verticalAlign: 'middle', mr: 1, fontSize: 20 }} />
                                Informations Financières
                            </Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Prix TTC"
                                        type="number"
                                        name="prix_ttc"
                                        value={formData.prix_ttc}
                                        onChange={handleChange}
                                        InputProps={{
                                            endAdornment: <InputAdornment position="end">DT</InputAdornment>,
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Avance Paiement"
                                        type="number"
                                        name="avance_paiement"
                                        value={formData.avance_paiement}
                                        onChange={handleChange}
                                        InputProps={{
                                            endAdornment: <InputAdornment position="end">DT</InputAdornment>,
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        select
                                        fullWidth
                                        label="Type de Paiement"
                                        name="type_paiement"
                                        value={formData.type_paiement}
                                        onChange={handleChange}
                                    >
                                        {PAYMENT_TYPES.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Détails Paiement"
                                        name="details_paiement"
                                        value={formData.details_paiement}
                                        onChange={handleChange}
                                        placeholder="Ex: Numéro de chèque, transaction..."
                                    />
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* Autres */}
                        <Grid item xs={12} sx={{ mt: 1 }}>
                            <TextField
                                fullWidth
                                label="Remarque"
                                name="remarque"
                                value={formData.remarque}
                                onChange={handleChange}
                                multiline
                                rows={3}
                                placeholder="Ajouter une note..."
                            />
                        </Grid>

                    </Grid>
                </DialogContent>

                <DialogActions sx={{ p: 3, bgcolor: '#f5f5f5' }}>
                    <Button onClick={onClose} sx={{ color: '#666' }}>
                        Annuler
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        startIcon={<SaveIcon />}
                        sx={{
                            bgcolor: '#000',
                            color: '#d4af37',
                            '&:hover': { bgcolor: '#333' }
                        }}
                    >
                        Enregistrer
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default AbonnementEditModal;
