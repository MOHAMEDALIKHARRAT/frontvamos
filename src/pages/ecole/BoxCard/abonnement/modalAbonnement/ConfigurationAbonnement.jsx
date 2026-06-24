import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Grid,
  TextField,
} from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import { CalendarToday as CalendarIcon } from '@mui/icons-material';

const ConfigurationAbonnement = ({
  formData,
  onChange,
  selectedPack
}) => {
  const isAdherentSolo = selectedPack && selectedPack.nom === "Aderent solo";
  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <CalendarIcon color="primary" /> Période et Tarification
      </Typography>
      <Divider sx={{ mb: 3 }} />
      
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Date de début *"
            type="date"
            name="date_debut"
            value={formData.date_debut}
            onChange={onChange}
            InputLabelProps={{ shrink: true }}
            required
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Date de fin *"
            type="date"
            name="date_fin"
            value={formData.date_fin}
            onChange={onChange}
            InputLabelProps={{ shrink: true }}
            required
            disabled={!isAdherentSolo}
          />
        </Grid>

       { !isAdherentSolo && 
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Durée (mois) *"
            type="number"
            name="durer_mois"
            value={formData.durer_mois}
            onChange={onChange}
            required
            inputProps={{ min: 1 }}
            disabled={!isAdherentSolo}
          />
        </Grid>
        }

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Nombre d'activités *"
            type="number"
            name="nombre_activiter"
            value={formData.nombre_activiter}
            onChange={onChange}
            required
            inputProps={{ min: 1 }}
            disabled={!isAdherentSolo}
          />
        </Grid>

                <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Nombre de Seances *"
            type="number"
            name="nombre_seances"
            value={formData.nombre_seances}
            onChange={onChange}
            required
            inputProps={{ min: 1 }}
            disabled={!isAdherentSolo}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Nombre de personnes *"
            type="number"
            name="nombre_de_personne"
            value={formData.nombre_de_personne}
            onChange={onChange}
            required
            inputProps={{ min: 1 }}
            disabled={!isAdherentSolo}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Remise (%)"
            type="number"
            name="remise"
            value={formData.remise}
            onChange={onChange}
            inputProps={{ min: 0, max: 100 }}
            disabled={isAdherentSolo}
            InputProps={{
              endAdornment: <InputAdornment position="end">%</InputAdornment>,
            }}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Remise (DT)"
            type="number"
            name="remise_montant"
            value={formData.remise_montant || ''}
            onChange={onChange}
            inputProps={{ min: 0, step: "0.01" }}
            disabled={isAdherentSolo}
            InputProps={{
              startAdornment: <InputAdornment position="start">DT</InputAdornment>,
            }}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Prix TTC *"
            type="number"
            name="prix_ttc"
            value={formData.prix_ttc}
            onChange={onChange}
            required
            inputProps={{ step: "0.01", min: 0 }}
            disabled={!isAdherentSolo}
            InputProps={{
              startAdornment: <InputAdornment position="start">DT</InputAdornment>,
            }}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default ConfigurationAbonnement;