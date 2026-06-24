import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Chip,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Button,
  Alert
} from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon, Info } from '@mui/icons-material';

const SelectedAdherentsList = ({ 
  adherentIds, 
  adherents, 
  adherentSelections, 
  groupesByCours, 
  cours,
  groupe,
  nombreActiviter,
  onRemove, 
  onCoursChange, 
  onGroupeChange,
  onAddCours,
  onRemoveCours,
  nomEcole
}) => {
  
  // Vérifier si le cours et le groupe sont pré-sélectionnés
  const isAutoSelected = cours && cours.length > 0 && groupe;

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" gutterBottom color="text.secondary">
        Adhérents sélectionnés ({adherentIds.length}) - {nombreActiviter} cours par adhérent
      </Typography>
      
      {/* Message d'information pour la sélection automatique */}
      {isAutoSelected && (
        <Alert 
          severity="info" 
          icon={<Info />}
          sx={{ mb: 2 }}
        >
          Cours et groupe sélectionnés automatiquement : <strong>{nomEcole || cours[0].nom}</strong> - <strong>{groupe.nom}</strong>
        </Alert>
      )}
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {adherentIds.map(adherentId => {
          const adherent = adherents.find(a => a.id === adherentId);
          const selection = adherentSelections[adherentId] || { cours: [] };
          const coursSelections = selection.cours || [];
          
          return adherent ? (
            <Paper key={adherentId} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main' }}>
                    {adherent.nom.charAt(0)}{adherent.prenom.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="500">
                      {adherent.nom} {adherent.prenom}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ID: {adherent.id} - {coursSelections.length}/{nombreActiviter} cours sélectionnés
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label="Retirer"
                  onDelete={() => onRemove(adherentId)}
                  color="error"
                  variant="outlined"
                  size="small"
                />
              </Box>
              
              {/* Liste des cours sélectionnés pour cet adhérent */}
              {coursSelections.map((coursSelection, index) => {
                const groupes = coursSelection.cours_id ? groupesByCours[coursSelection.cours_id] || [] : [];
                const isAutoSelectedCourse = isAutoSelected && coursSelection.cours_id === cours[0].id;
                const isAutoSelectedGroup = isAutoSelected && coursSelection.groupe_id === groupe.id;
                
                return (
                  <Grid container spacing={2} key={index} sx={{ mb: 2, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
                    <Grid item xs={12} md={5}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Cours {index + 1} *</InputLabel>
                        <Select
                          value={coursSelection.cours_id || ''}
                          onChange={(e) => onCoursChange(adherentId, index, e.target.value)}
                          label={`Cours ${index + 1}`}
                          required
                          disabled={isAutoSelectedCourse} // Désactiver si auto-sélectionné
                        >
                          {cours && cours.map(cour => (
                            <MenuItem key={cour.id} value={cour.id}>
                              {nomEcole || cour.nom}
                              {isAutoSelected && cour.id === cours[0].id && " (sélectionné automatiquement)"}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {isAutoSelectedCourse && (
                        <Typography variant="caption" color="primary" sx={{ mt: 0.5, display: 'block' }}>
                          Sélectionné automatiquement
                        </Typography>
                      )}
                    </Grid>
                    
                    <Grid item xs={12} md={5}>
                      <FormControl fullWidth size="small" disabled={!coursSelection.cours_id || isAutoSelectedGroup}>
                        <InputLabel>Groupe</InputLabel>
                        <Select
                          value={coursSelection.groupe_id || ''}
                          onChange={(e) => onGroupeChange(adherentId, index, e.target.value)}
                          label="Groupe"
                        >
                          <MenuItem value="">Aucun groupe</MenuItem>
                          {groupes.map(grp => (
                            <MenuItem key={grp.id} value={grp.id}>
                              {grp.nom}
                              {isAutoSelected && grp.id === groupe.id && " (sélectionné automatiquement)"}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {isAutoSelectedGroup && (
                        <Typography variant="caption" color="primary" sx={{ mt: 0.5, display: 'block' }}>
                          Sélectionné automatiquement
                        </Typography>
                      )}
                    </Grid>
                    
                    <Grid item xs={12} md={2}>
                      <IconButton 
                        color="error" 
                        onClick={() => onRemoveCours(adherentId, index)}
                        disabled={coursSelections.length <= 1 || isAutoSelectedCourse}
                        title={isAutoSelectedCourse ? "Impossible de supprimer le cours sélectionné automatiquement" : "Supprimer ce cours"}
                      >
                        <RemoveIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                );
              })}
              
              {/* Bouton pour ajouter un cours */}
              {coursSelections.length < nombreActiviter && (
                <Box sx={{ mt: 1, textAlign: 'center' }}>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => onAddCours(adherentId)}
                    size="small"
                  >
                    Ajouter un cours
                  </Button>
                </Box>
              )}
              
              {coursSelections.length >= nombreActiviter && (
                <Typography variant="body2" color="success.main" sx={{ mt: 1, textAlign: 'center' }}>
                  Tous les cours sélectionnés ({coursSelections.length}/{nombreActiviter})
                </Typography>
              )}
            </Paper>
          ) : null;
        })}
      </Box>
    </Box>
  );
};

export default SelectedAdherentsList;