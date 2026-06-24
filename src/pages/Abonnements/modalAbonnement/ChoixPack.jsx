import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Fade,
  Grid,
  Paper,
  Autocomplete,
  TextField
} from '@mui/material';
import { Class as ClassIcon } from '@mui/icons-material';

const PackPreview = ({ pack }) => {
  if (!pack) return null;

  return (
    <Fade in={true}>
      <Paper sx={{
        p: 2,
        mt: 2,
        bgcolor: '#000000',
        color: '#ffffff',
        border: '1px solid #d4af37'
      }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: '#d4af37' }}>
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
      <Typography variant="h6" sx={{
        mb: 1,
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        color: '#000000'
      }}>
        <ClassIcon sx={{ color: '#000000' }} /> Choix du pack
      </Typography>
      <Divider sx={{
        mb: 2,
        borderColor: '#000000',
        borderWidth: '1px'
      }} />

      <Grid container spacing={3}>
        <Grid item xs={12} width={'100%'}>
          <Autocomplete
            fullWidth
            options={packCategories}
            loading={loadingPacks}
            getOptionLabel={(option) => option.nom ? `${option.nom} - ${option.prix_ttc}dt (${option.durer_mois} mois)` : ""}
            value={packCategories.find(pack => pack.id === selectedPackId) || null}
            onChange={(event, newValue) => {
              onPackSelect(newValue ? newValue.id : "");
            }}
            style={{
              width: '100%'
            }}
            noOptionsText="Aucun pack trouvé"
            renderInput={(params) => (
              <TextField
                {...params}
                label="Choisir un pack (optionnel)"
                placeholder="Rechercher par nom, prix..."
                sx={{
                  width: '100%',
                  backgroundColor: '#fff',
                  borderRadius: '8px',
                  '& .MuiAutocomplete-endAdornment .MuiIconButton-root': {
                    color: '#000000'
                  },
                  '& .MuiOutlinedInput-root': {
                    '& .MuiAutocomplete-input': {
                      fontSize: '1rem',
                      fontWeight: '500'
                    },
                    '& fieldset': {
                      borderColor: '#000000',
                      borderRadius: '8px',
                      borderWidth: '2px'
                    },
                    '&:hover fieldset': {
                      borderColor: '#000000',
                      borderWidth: '2px'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#000000',
                      borderWidth: '2px'
                    },
                  },
                  '& .MuiInputLabel-root': { color: '#666666', fontWeight: 'bold' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#000000' }
                }}
              />
            )}
            sx={{
              width: '100%',
              mb: 1,
              '& .MuiAutocomplete-endAdornment .MuiIconButton-root': {
                color: '#000000'
              }
            }}
          />
          {selectedPack && <PackPreview pack={selectedPack} />}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ChoixPack;