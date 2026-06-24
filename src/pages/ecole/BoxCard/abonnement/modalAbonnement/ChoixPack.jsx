import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Fade,
  Grid,
  Paper,
  Alert,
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
        backgroundColor: '#d4af37', // Doré
        color: '#000000', // Noir
        border: '2px solid #000000',
        borderRadius: 2
      }}>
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

        {pack.nombre_de_personne > 1 && (
          <Alert severity="info" sx={{
            mt: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.1)',
            border: '1px solid #000000',
            '& .MuiAlert-icon': {
              color: '#000000'
            }
          }}>
            <Typography variant="body2" sx={{ color: '#000000' }}>
              Ce pack nécessite {pack.nombre_de_personne} adhérent(s).
              Vous devrez les créer à l'étape suivante.
            </Typography>
          </Alert>
        )}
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
        color: '#000000', // Noir
        fontWeight: 'bold'
      }}>
        <ClassIcon sx={{ color: '#d4af37' }} /> Étape 1: Choix du pack
      </Typography>
      <Divider sx={{
        mb: 2,
        borderColor: '#d4af37',
        opacity: 0.7
      }} />

      <Typography variant="body1" sx={{
        mb: 2,
        color: '#000000', // Noir
        fontSize: { xs: '0.9rem', sm: '1rem' }
      }}>
        Sélectionnez un pack pour définir le nombre d'adhérents à créer et les caractéristiques de l'abonnement.
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} style={{ width: '100%' }}>
          <Autocomplete
            fullWidth
            options={packCategories}
            loading={loadingPacks}
            getOptionLabel={(option) => option.nom ? `${option.nom} - ${option.prix_ttc} DT (${option.durer_mois} mois, ${option.nombre_de_personne} personne(s))` : ""}
            value={packCategories.find(pack => pack.id === selectedPackId) || null}
            onChange={(event, newValue) => {
              onPackSelect(newValue ? newValue.id : "");
            }}
            style={{ width: '100%', marginBottom: '16px' }}
            noOptionsText="Aucun pack trouvé"
            renderInput={(params) => (
              <TextField
                {...params}
                label="Pack Catégorie *"
                placeholder="Rechercher par nom, prix..."
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#d4af37',
                    },
                    '&:hover fieldset': {
                      borderColor: '#000000',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37',
                      borderWidth: '2px'
                    },
                    '& .MuiInputBase-input': {
                      color: '#000000'
                    }
                  },
                  '& .MuiInputLabel-root': { color: '#000000' },
                  '& .MuiInputLabel-root.Mui-focused': { color: '#d4af37' }
                }}
              />
            )}
            sx={{
              '& .MuiAutocomplete-endAdornment .MuiIconButton-root': {
                color: '#d4af37'
              }
            }}
          />

          {selectedPack && <PackPreview pack={selectedPack} />}

          {!selectedPack && (
            <Alert severity="info" sx={{
              mt: 2,
              backgroundColor: '#e2e3e5',
              border: '1px solid #d4af37',
              '& .MuiAlert-icon': {
                color: '#000000'
              }
            }}>
              <Typography variant="body2" sx={{ color: '#000000' }}>
                Le choix du pack est obligatoire. Il déterminera le nombre d'adhérents à créer
                et les caractéristiques de votre abonnement.
              </Typography>
            </Alert>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ChoixPack;