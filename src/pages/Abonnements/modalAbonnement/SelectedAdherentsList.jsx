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
  Button
} from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon } from '@mui/icons-material';

const SelectedAdherentsList = ({ 
  adherentIds, 
  adherents, 
  adherentSelections, 
  groupesByCours, 
  cours,
  nombreActiviter,
  onRemove, 
  onCoursChange, 
  onGroupeChange,
  onAddCours,
  onRemoveCours
}) => (
  <Box sx={{ mt: 2 }}>
    <Typography variant="subtitle2" gutterBottom color="#000000">
      Adhérents sélectionnés ({adherentIds.length}) - {nombreActiviter} cours par adhérent
    </Typography>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {adherentIds.map(adherentId => {
        const adherent = adherents.find(a => a.id === adherentId);
        const selection = adherentSelections[adherentId] || { cours: [] };
        const coursSelections = selection.cours || [];
        
        return adherent ? (
          <Paper key={adherentId} variant="outlined" sx={{ 
            p: 2, 
            borderRadius: 2,
            borderColor: '#000000'
          }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Avatar sx={{ 
                  width: 40, 
                  height: 40, 
                  bgcolor: '#000000',
                  color: '#ffffff'
                }}>
                  {adherent.nom.charAt(0)}{adherent.prenom.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" fontWeight="500" color="#000000">
                    {adherent.nom} {adherent.prenom}
                  </Typography>
                  <Typography variant="body2" color="#666666">
                    {coursSelections.length}/{nombreActiviter} cours sélectionnés
                  </Typography>
                </Box>
              </Box>
              <Chip
                label="Retirer"
                onDelete={() => onRemove(adherentId)}
                sx={{
                  color: '#d32f2f',
                  borderColor: '#d32f2f',
                  '& .MuiChip-deleteIcon': {
                    color: '#d32f2f'
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(211, 47, 47, 0.1)'
                  }
                }}
                variant="outlined"
                size="small"
              />
            </Box>
            
            {/* Liste des cours sélectionnés pour cet adhérent */}
            {coursSelections.map((coursSelection, index) => {
              const groupes = coursSelection.cours_id ? groupesByCours[coursSelection.cours_id] || [] : [];
              
              return (
                <Grid container spacing={2} key={index} sx={{ 
                  mb: 2, 
                  p: 1, 
                  bgcolor: 'rgba(0, 0, 0, 0.03)', 
                  borderRadius: 1,
                  border: '1px solid rgba(0, 0, 0, 0.1)'
                }}>
                  <Grid item xs={12} md={5}>
                    <FormControl fullWidth size="small">
                      <InputLabel sx={{
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000'
                        }
                      }}>
                        Cours {index + 1} *
                      </InputLabel>
                      <Select
                        style={{minWidth: '200px'}}
                        value={coursSelection.cours_id || ''}
                        onChange={(e) => onCoursChange(adherentId, index, e.target.value)}
                        label={`Cours ${index + 1}`}
                        required
                        sx={{
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000000',
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000000',
                            borderWidth: '2px'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000000',
                            borderWidth: '2px'
                          }
                        }}
                      >
                        {cours.map(cour => (
                          <MenuItem key={cour.id} value={cour.id}>
                            {cour.nom}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} md={5}>
                    <FormControl fullWidth size="small" disabled={!coursSelection.cours_id}>
                      <InputLabel sx={{
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#000000'
                        }
                      }}>
                        Groupe
                      </InputLabel>
                      <Select
                        style={{minWidth: '200px'}}
                        value={coursSelection.groupe_id || ''}
                        onChange={(e) => onGroupeChange(adherentId, index, e.target.value)}
                        label="Groupe"
                        sx={{
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000000',
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000000',
                            borderWidth: '2px'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000000',
                            borderWidth: '2px'
                          },
                          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#cccccc'
                          }
                        }}
                      >
                        <MenuItem value="">Aucun groupe</MenuItem>
                        {groupes.map(groupe => (
                          <MenuItem key={groupe.id} value={groupe.id}>
                            {groupe.nom}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12} md={2}>
                    <IconButton 
                      sx={{ 
                        color: '#d32f2f',
                        '&:hover': {
                          backgroundColor: 'rgba(211, 47, 47, 0.1)'
                        }
                      }} 
                      onClick={() => onRemoveCours(adherentId, index)}
                      disabled={coursSelections.length <= 1}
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
                  sx={{
                    color: '#000000',
                    borderColor: '#000000',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.1)',
                      borderColor: '#000000'
                    }
                  }}
                >
                  Ajouter un cours
                </Button>
              </Box>
            )}
            
            {coursSelections.length >= nombreActiviter && (
              <Typography variant="body2" sx={{ 
                mt: 1, 
                textAlign: 'center',
                color: '#2e7d32'
              }}>
                Tous les cours sélectionnés ({coursSelections.length}/{nombreActiviter})
              </Typography>
            )}
          </Paper>
        ) : null;
      })}
    </Box>
  </Box>
);

export default SelectedAdherentsList;