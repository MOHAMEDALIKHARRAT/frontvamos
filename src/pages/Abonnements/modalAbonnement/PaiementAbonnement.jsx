import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Grid,
  TextField,
  Paper,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import { Payment as PaymentIcon } from '@mui/icons-material';

// Liste des banques tunisiennes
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

const PaymentMethodCard = ({ selected, onClick, children, method }) => (
  <Card 
    sx={{ 
      cursor: 'pointer',
      border: selected ? '2px solid #1976d2' : '1px solid rgba(0, 0, 0, 0.12)',
      transition: 'all 0.3s ease',
      transform: selected ? 'scale(1.02)' : 'scale(1)',
      background: selected ? 'rgba(25, 118, 210, 0.08)' : 'white',
      '&:hover': {
        borderColor: 'primary.main',
        boxShadow: 2,
      },
    }}
    onClick={onClick}
  >
    {children}
  </Card>
);

const PaiementAbonnement = ({
  formData,
  onChange,
  paymentTypes,
  adherentIds
}) => {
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

  // Gestion spécifique du changement de date d'échéance
  const handleDateDechianceChange = (e) => {
    const dateValue = e.target.value;
    
    let isoDate = "";
    if (dateValue) {
      // Créer une date à partir de la valeur et la convertir en ISO
      const date = new Date(dateValue);
      isoDate = date.toISOString();
    }
    
    onChange({ target: { name: 'date_dechiance', value: isoDate } });
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <PaymentIcon color="primary" /> Informations de paiement
      </Typography>
      <Divider sx={{ mb: 3 }} />
      
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Typography variant="subtitle2" gutterBottom>
            Méthode de paiement *
          </Typography>
          <Grid container spacing={2}>
            {paymentTypes.map((type) => (
              <Grid item xs={6} sm={3} key={type.value}>
                <PaymentMethodCard 
                  selected={formData.type_paiement === type.value}
                  onClick={() => onChange({ target: { name: 'type_paiement', value: type.value } })}
                  method={type}
                >
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <Typography variant="h5" sx={{ mb: 1 }}>
                      {type.icon}
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {type.label}
                    </Typography>
                  </CardContent>
                </PaymentMethodCard>
              </Grid>
            ))}
          </Grid>
        </Grid>

        {/* Champs communs à tous les types de paiement */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Avance paiement"
            type="number"
            name="avance_paiement"
            value={formData.avance_paiement}
            onChange={onChange}
            inputProps={{ min: 0, step: "0.01" }}
            helperText="Laissez vide si paiement complet"
            InputProps={{
              startAdornment: <InputAdornment position="start">DT</InputAdornment>,
            }}
          />
        </Grid>

        {/* CHÈQUE - Champs spécifiques */}
        {formData.type_paiement === 'cheque' && (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom sur le chèque"
                name="nom"
                value={formData.nom || ""}
                onChange={onChange}
                required
                helperText="Nom sur le chèque (obligatoire)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Date d'échéance"
                type="date"
                name="date_dechiance"
                value={formatDateForInput(formData.date_dechiance)}
                onChange={handleDateDechianceChange}
                InputLabelProps={{ shrink: true }}
                required
                helperText="Date d'échéance du chèque (obligatoire)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Banque</InputLabel>
                <Select
                  value={formData.banque || ""}
                  label="Banque"
                  onChange={onChange}
                  name="banque"
                >
                  <MenuItem value="">
                    <em>Sélectionner une banque (optionnel)</em>
                  </MenuItem>
                  {banquesTunisiennes.map((banque) => (
                    <MenuItem key={banque} value={banque}>
                      {banque}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Numéro de chèque"
                name="numero_compte"
                value={formData.numero_compte || ""}
                onChange={onChange}
                helperText="Numéro du chèque (optionnel)"
              />
            </Grid>
          </>
        )}

        {/* TPE - Champs spécifiques */}
        {formData.type_paiement === 'carte' && (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom sur la carte"
                name="nom"
                value={formData.nom || ""}
                onChange={onChange}
                helperText="Nom du titulaire de la carte (optionnel)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Numéro de compte"
                name="numero_compte"
                value={formData.numero_compte || ""}
                onChange={onChange}
                helperText="Numéro de compte bancaire (optionnel)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Banque</InputLabel>
                <Select
                  value={formData.banque || ""}
                  label="Banque"
                  onChange={onChange}
                  name="banque"
                >
                  <MenuItem value="">
                    <em>Sélectionner une banque (optionnel)</em>
                  </MenuItem>
                  {banquesTunisiennes.map((banque) => (
                    <MenuItem key={banque} value={banque}>
                      {banque}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </>
        )}

        {/* VIREMENT - Champs spécifiques (MÊME STRUCTURE QUE TPE) */}
        {formData.type_paiement === 'virement' && (
          <>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Nom"
                name="nom"
                value={formData.nom || ""}
                onChange={onChange}
                helperText="Nom (optionnel)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Numéro de compte"
                name="numero_compte"
                value={formData.numero_compte || ""}
                onChange={onChange}
                helperText="Numéro de compte bancaire (optionnel)"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Banque</InputLabel>
                <Select
                  value={formData.banque || ""}
                  label="Banque"
                  onChange={onChange}
                  name="banque"
                >
                  <MenuItem value="">
                    <em>Sélectionner une banque (optionnel)</em>
                  </MenuItem>
                  {banquesTunisiennes.map((banque) => (
                    <MenuItem key={banque} value={banque}>
                      {banque}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </>
        )}

        {/* ESPÈCE - Pas de champs supplémentaires spécifiques */}
        {formData.type_paiement === 'espece' && (
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
              Aucune information supplémentaire requise pour le paiement en espèces.
            </Typography>
          </Grid>
        )}

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Détails supplémentaires"
            name="details_paiement"
            value={formData.details_paiement}
            onChange={onChange}
            multiline
            rows={3}
            placeholder="Notes ou informations supplémentaires sur le paiement..."
          />
        </Grid>
      </Grid>

      {/* Récapitulatif */}
      <Paper sx={{ p: 2, mt: 3, bgcolor: 'grey.50' }}>
        <Typography variant="subtitle1" gutterBottom fontWeight="bold">
          Récapitulatif
        </Typography>
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Typography variant="body2">Adhérents:</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" fontWeight="500">
              {adherentIds.length}
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">Durée:</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" fontWeight="500">
              {formData.durer_mois} mois
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">Prix total:</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" fontWeight="500">
              {formData.prix_ttc} DT
            </Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">Méthode de paiement:</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2" fontWeight="500">
              {paymentTypes.find(t => t.value === formData.type_paiement)?.label}
            </Typography>
          </Grid>
          {formData.avance_paiement && (
            <>
              <Grid item xs={6}>
                <Typography variant="body2">Avance:</Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2" fontWeight="500">
                  {formData.avance_paiement} DT
                </Typography>
              </Grid>
            </>
          )}
        </Grid>
      </Paper>
    </Box>
  );
};

export default PaiementAbonnement;