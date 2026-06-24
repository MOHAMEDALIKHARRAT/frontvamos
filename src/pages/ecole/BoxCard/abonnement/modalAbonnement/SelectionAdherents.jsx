import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Checkbox,
  Tooltip,
  Divider,
  Grid,
  Chip,
  Button,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import { 
  People as PeopleIcon, 
  Info as InfoIcon, 
  PersonAdd as PersonAddIcon,
  Search as SearchIcon
} from '@mui/icons-material';

const SelectionAdherents = ({
  adherents,
  selectedAdherentIds,
  maxAdherents,
  nombreActiviter,
  onAdherentSelect,
  adherentIdFromUrl, // NOUVELLE PROP
  children
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrer les adhérents pour enlever les valeurs undefined
  const validAdherents = adherents?.filter(adherent => adherent && adherent.id) || [];

  // AUTO-SELECTION: Sélectionner automatiquement l'adhérent quand adherentIdFromUrl change
  useEffect(() => {
    if (adherentIdFromUrl && validAdherents.length > 0) {
      const adherentExists = validAdherents.some(adherent => 
        adherent.id.toString() === adherentIdFromUrl.toString()
      );
      
      if (adherentExists && !selectedAdherentIds.includes(adherentIdFromUrl)) {
        onAdherentSelect(adherentIdFromUrl);
      }
    }
  }, [adherentIdFromUrl, validAdherents, selectedAdherentIds, onAdherentSelect]);

  // Filtrer les adhérents basé sur la recherche
  const filteredAdherents = useMemo(() => {
    if (!searchTerm) return validAdherents;
    
    const term = searchTerm.toLowerCase();
    return validAdherents.filter(adherent => 
      adherent.nom?.toLowerCase().includes(term) ||
      adherent.prenom?.toLowerCase().includes(term) ||
      `${adherent.nom} ${adherent.prenom}`.toLowerCase().includes(term)
    );
  }, [validAdherents, searchTerm]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleAdherentClick = (adherentId) => {
    if (selectedAdherentIds.length < maxAdherents || 
        selectedAdherentIds.includes(adherentId)) {
      onAdherentSelect(adherentId);
    }
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1,
          color: '#000000', // Noir
          fontWeight: 'bold'
        }}>
          <PeopleIcon sx={{ color: '#d4af37' }} /> Sélection des adhérents
        </Typography>
      </Box>
      
      <Divider sx={{ 
        mb: 2,
        borderColor: '#d4af37',
        opacity: 0.7
      }} />
      
      <Grid container spacing={3}>
        <Grid item xs={12} style={{width: '100%'}}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="body2" sx={{ color: '#000000' }}>
                {maxAdherents > 1 
                  ? `Sélectionnez ${maxAdherents} adhérent(s) maximum`
                  : 'Sélectionnez un adhérent'}
              </Typography>
              <Tooltip title="Le nombre maximum d'adhérents dépend du pack sélectionné">
                <InfoIcon sx={{ 
                  fontSize: 16, 
                  ml: 1, 
                  color: '#d4af37' // Doré
                }} />
              </Tooltip>
            </Box>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Chip 
                label={`${nombreActiviter} cours/adhérent`} 
                sx={{ 
                  border: '1px solid #d4af37',
                  color: '#000000',
                  backgroundColor: '#ffffff',
                  fontWeight: 'bold',
                  '&:hover': {
                    backgroundColor: 'rgba(212, 175, 55, 0.1)'
                  }
                }}
                variant="outlined" 
                size="small" 
              />
              {adherentIdFromUrl && (
                <Chip 
                  label="Auto-sélectionné" 
                  sx={{ 
                    backgroundColor: '#d4af37',
                    color: '#000000',
                    fontWeight: 'bold',
                    border: '1px solid #000000'
                  }}
                  size="small" 
                />
              )}
            </Box>
          </Box>

          {/* BARRE DE RECHERCHE */}
          <TextField
            fullWidth
            placeholder="Rechercher un adhérent..."
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ 
              mb: 2,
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
                }
              },
              '& .MuiInputBase-input': {
                color: '#000000'
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#d4af37' }} />
                </InputAdornment>
              ),
            }}
            variant="outlined"
            size="small"
          />
          
          <Paper variant="outlined" sx={{ 
            p: 2, 
            maxHeight: 200, 
            overflow: 'auto', 
            borderRadius: 2,
            border: '2px solid #d4af37',
            backgroundColor: '#ffffff'
          }}>
            {filteredAdherents.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <PersonAddIcon sx={{ 
                  fontSize: 40, 
                  mb: 1, 
                  color: '#d4af37',
                  opacity: 0.7 
                }} />
                <Typography variant="body1" gutterBottom sx={{ color: '#000000' }}>
                  {searchTerm ? 'Aucun adhérent trouvé' : 'Aucun adhérent dans ce groupe'}
                </Typography>
                <Typography variant="body2" sx={{ color: '#666666' }}>
                  {searchTerm 
                    ? 'Aucun résultat pour votre recherche'
                    : 'Cliquez sur "Créer un adhérent" pour ajouter le premier adhérent'
                  }
                </Typography>
              </Box>
            ) : (
              <List dense sx={{ py: 0 }}>
                {filteredAdherents.map(adherent => {
                  const isSelected = selectedAdherentIds.includes(adherent.id);
                  const isDisabled = !isSelected && selectedAdherentIds.length >= maxAdherents;
                  const isAutoSelected = adherentIdFromUrl && adherent.id.toString() === adherentIdFromUrl.toString();
                  
                  return (
                    <ListItem
                      key={adherent.id}
                      sx={{
                        borderRadius: 1,
                        backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.2)' : 
                                      (isAutoSelected ? 'rgba(212, 175, 55, 0.3)' : 'transparent'),
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        opacity: isDisabled ? 0.6 : 1,
                        border: isAutoSelected ? '2px solid' : 'none',
                        borderColor: isAutoSelected ? '#d4af37' : 'transparent',
                        mb: 0.5,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: isDisabled ? 'transparent' : 'rgba(212, 175, 55, 0.1)',
                          transform: isDisabled ? 'none' : 'translateX(2px)'
                        }
                      }}
                      onClick={() => handleAdherentClick(adherent.id)}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Checkbox
                          checked={isSelected}
                          disabled={isDisabled}
                          sx={{ 
                            p: 0.5,
                            color: '#d4af37',
                            '&.Mui-checked': {
                              color: '#d4af37',
                            },
                            '&.Mui-disabled': {
                              color: '#cccccc'
                            }
                          }}
                        />
                      </ListItemIcon>
                      <Avatar 
                        sx={{ 
                          width: 32, 
                          height: 32, 
                          fontSize: 14, 
                          mr: 2, 
                          backgroundColor: isSelected ? '#d4af37' : 
                                        (isAutoSelected ? '#000000' : '#666666'),
                          color: isSelected || isAutoSelected ? '#ffffff' : '#ffffff',
                          fontWeight: 'bold',
                          border: '1px solid',
                          borderColor: isSelected ? '#000000' : 
                                     (isAutoSelected ? '#d4af37' : 'transparent')
                        }}
                      >
                        {adherent.nom?.charAt(0) || ''}{adherent.prenom?.charAt(0) || ''}
                      </Avatar>
                      <ListItemText 
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography sx={{ 
                              color: '#000000',
                              fontWeight: isSelected || isAutoSelected ? 'bold' : 'normal'
                            }}>
                              {`${adherent.nom || ''} ${adherent.prenom || ''}`}
                            </Typography>
                            {isAutoSelected && (
                              <Chip 
                                label="Auto-sélectionné" 
                                sx={{ 
                                  backgroundColor: '#d4af37',
                                  color: '#000000',
                                  border: '1px solid #000000',
                                  fontWeight: 'bold',
                                  height: 20,
                                  fontSize: '0.7rem'
                                }}
                                size="small" 
                                variant="outlined"
                              />
                            )}
                          </Box>
                        }
                        secondary={isDisabled && !isSelected ? 
                          `Limite de ${maxAdherents} adhérent(s) atteinte` : ''}
                        sx={{
                          '& .MuiListItemText-secondary': {
                            color: '#d32f2f',
                            fontSize: '0.75rem',
                            fontWeight: 'bold'
                          }
                        }}
                      />
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Paper>

          {/* INDICATEUR DE RECHERCHE */}
          {searchTerm && (
            <Typography variant="caption" sx={{ 
              mt: 1, 
              display: 'block',
              color: '#000000',
              fontWeight: 'bold'
            }}>
              {filteredAdherents.length} adhérent(s) trouvé(s) sur {validAdherents.length}
            </Typography>
          )}
          
          {children}
        </Grid>
      </Grid>
    </Box>
  );
};

export default SelectionAdherents;