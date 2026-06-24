// Composants/ChoixPack.jsx
import React from 'react';
import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Fade,
  Grid,
  Paper
} from '@mui/material';
import { Class as ClassIcon } from '@mui/icons-material';

const PackPreview = ({ pack }) => {
  if (!pack) return null;
  
  return (
    <Fade in={true}>
      <Paper sx={{ p: 2, mt: 2, bgcolor: 'primary.light', color: 'white' }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Pack sélectionné: {pack.nom}
        </Typography>
        <Grid container spacing={1}>
          <Grid item xs={6}>
            <Typography variant="body2">Durée: {pack.durer_mois} mois</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">Activités: {pack.nombre_activiter}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">Personnes: {pack.nombre_de_personne}</Typography>
          </Grid>
          <Grid item xs={6}>
            <Typography variant="body2">Prix: {pack.prix_ttc} DT</Typography>
          </Grid>
        </Grid>
      </Paper>
    </Fade>
  );
};

const ChoixPack = ({
  packCategories,
  selectedPackId,
  loadingPacks,
  onPackSelect
}) => {
  const selectedPack = selectedPackId 
    ? packCategories.find(pack => pack.id === selectedPackId)
    : null;

  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h6" sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
        <ClassIcon color="primary" /> Choix du pack
      </Typography>
      <Divider sx={{ mb: 2 }} />
      
      <Grid container spacing={3}>
        <Grid item xs={12} style={{width: '100%'}}>
          <FormControl fullWidth>
            <InputLabel id="pack-label">Pack Catégorie (optionnel)</InputLabel>
            <Select
              labelId="pack-label"
              value={selectedPackId || ''}
              onChange={(e) => onPackSelect(e.target.value)}
              disabled={loadingPacks}
              label="Pack Catégorie (optionnel)"
            >
              <MenuItem value="">Aucun pack (Personnalisé)</MenuItem>
              {packCategories.map(pack => (
                <MenuItem key={pack.id} value={pack.id}>
                  {pack.nom} - {pack.prix_ttc}dt ({pack.durer_mois} mois)
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {selectedPack && <PackPreview pack={selectedPack} />}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ChoixPack;