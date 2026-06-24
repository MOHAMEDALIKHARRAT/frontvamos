import React, { useState, useMemo } from 'react';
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
  Search as SearchIcon
} from '@mui/icons-material';

const SelectionAdherents = ({
  adherents,
  selectedAdherentIds,
  maxAdherents,
  nombreActiviter,
  onAdherentSelect,
  children
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrer les adhérents basé sur la recherche
  const filteredAdherents = useMemo(() => {
    if (!searchTerm) return adherents;
    
    const term = searchTerm.toLowerCase();
    return adherents.filter(adherent => 
      adherent.nom.toLowerCase().includes(term) ||
      adherent.prenom.toLowerCase().includes(term) ||
      `${adherent.nom} ${adherent.prenom}`.toLowerCase().includes(term)
    );
  }, [adherents, searchTerm]);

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
      <Typography variant="h6" sx={{ 
        mb: 1, 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1,
        color: '#000000'
      }}>
        <PeopleIcon sx={{ color: '#000000' }} /> Sélection des adhérents 
      </Typography>
      <Divider sx={{ 
        mb: 2, 
        borderColor: '#000000',
        borderWidth: '1px'
      }} />
      
      <Grid container spacing={3}>
        <Grid item xs={12} style={{width: '100%'}}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {maxAdherents > 1 
                  ? `Sélectionnez ${maxAdherents} adhérent(s) maximum`
                  : 'Sélectionnez un adhérent'}
              </Typography>
              <Tooltip title="Le nombre maximum d'adhérents dépend du pack sélectionné">
                <InfoIcon sx={{ fontSize: 16, ml: 1, color: 'text.secondary' }} />
              </Tooltip>
            </Box>
            <Chip 
              label={`${nombreActiviter} cours/adhérent`} 
              sx={{ 
                color: '#000000',
                borderColor: '#000000',
                backgroundColor: 'transparent',
                '&:hover': {
                  backgroundColor: 'rgba(0, 0, 0, 0.1)'
                }
              }}
              variant="outlined" 
              size="small" 
            />
          </Box>

          {/* Barre de recherche */}
          <TextField
            fullWidth
            placeholder="Rechercher un adhérent..."
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: '#000000',
                },
                '&:hover fieldset': {
                  borderColor: '#000000',
                  borderWidth: '2px'
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#000000',
                  borderWidth: '2px'
                }
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#666666' }} />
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
            borderColor: '#000000'
          }}>
            {filteredAdherents.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  {searchTerm ? 'Aucun adhérent trouvé' : 'Aucun adhérent disponible'}
                </Typography>
              </Box>
            ) : (
              <List dense sx={{ py: 0 }}>
                {filteredAdherents.map(adherent => {
                  const isSelected = selectedAdherentIds.includes(adherent.id);
                  const isDisabled = !isSelected && selectedAdherentIds.length >= maxAdherents;
                  
                  return (
                    <ListItem
                      key={adherent.id}
                      sx={{
                        borderRadius: 1,
                        bgcolor: isSelected ? 'rgba(0, 0, 0, 0.1)' : 'transparent',
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        opacity: isDisabled ? 0.6 : 1,
                        '&:hover': {
                          bgcolor: isDisabled ? 'transparent' : 'rgba(0, 0, 0, 0.05)'
                        },
                        mb: 0.5,
                        border: isSelected ? '1px solid #000000' : 'none'
                      }}
                      onClick={() => handleAdherentClick(adherent.id)}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Checkbox
                          checked={isSelected}
                          disabled={isDisabled}
                          sx={{ 
                            p: 0.5,
                            color: '#000000',
                            '&.Mui-checked': {
                              color: '#000000',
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
                          bgcolor: isSelected ? '#000000' : '#333333',
                          color: '#ffffff'
                        }}
                      >
                        {adherent.nom.charAt(0)}{adherent.prenom.charAt(0)}
                      </Avatar>
                      <ListItemText 
                        primary={`${adherent.nom} ${adherent.prenom}`}
                        secondary={isDisabled && !isSelected ? 
                          `Limite de ${maxAdherents} adhérent(s) atteinte` : ''}
                        sx={{
                          '& .MuiListItemText-secondary': {
                            color: '#d32f2f',
                            fontSize: '0.75rem'
                          }
                        }}
                      />
                    </ListItem>
                  );
                })}
              </List>
            )}
          </Paper>

          {/* Indicateur de recherche */}
          {searchTerm && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              {filteredAdherents.length} adhérent(s) trouvé(s) sur {adherents.length}
            </Typography>
          )}
          
          {children}
        </Grid>
      </Grid>
    </Box>
  );
};

export default SelectionAdherents;