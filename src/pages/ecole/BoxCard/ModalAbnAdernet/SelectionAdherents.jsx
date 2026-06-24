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
  onOpenModalAjouterAdherent,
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
        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PeopleIcon color="primary" /> Sélection des adhérents
        </Typography>
        
        {/* BOUTON CRÉER UN ADHÉRENT */}
        <Button
          variant="outlined"
          size="small"
          startIcon={<PersonAddIcon />}
          onClick={onOpenModalAjouterAdherent}
          sx={{
            textTransform: 'none',
            borderRadius: 2
          }}
        >
          Créer un adhérent
        </Button>
      </Box>
      
      <Divider sx={{ mb: 2 }} />
      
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
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <Chip 
                label={`${nombreActiviter} cours/adhérent`} 
                color="primary" 
                variant="outlined" 
                size="small" 
              />
              {adherentIdFromUrl && (
                <Chip 
                  label="Auto-sélectionné" 
                  color="success" 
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
            sx={{ mb: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            variant="outlined"
            size="small"
          />
          
          <Paper variant="outlined" sx={{ p: 2, maxHeight: 200, overflow: 'auto', borderRadius: 2 }}>
            {filteredAdherents.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
                <PersonAddIcon sx={{ fontSize: 40, mb: 1, opacity: 0.5 }} />
                <Typography variant="body1" gutterBottom>
                  {searchTerm ? 'Aucun adhérent trouvé' : 'Aucun adhérent dans ce groupe'}
                </Typography>
                <Typography variant="body2">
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
                        bgcolor: isSelected ? 'primary.light' : (isAutoSelected ? 'success.light' : 'transparent'),
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                        opacity: isDisabled ? 0.6 : 1,
                        border: isAutoSelected ? '2px solid' : 'none',
                        borderColor: isAutoSelected ? 'success.main' : 'transparent',
                        '&:hover': {
                          bgcolor: isDisabled ? 'transparent' : 'action.hover'
                        },
                        mb: 0.5
                      }}
                      onClick={() => handleAdherentClick(adherent.id)}
                    >
                      <ListItemIcon sx={{ minWidth: 40 }}>
                        <Checkbox
                          checked={isSelected}
                          disabled={isDisabled}
                          sx={{ p: 0.5 }}
                          color={isAutoSelected ? "success" : "primary"}
                        />
                      </ListItemIcon>
                      <Avatar 
                        sx={{ 
                          width: 32, 
                          height: 32, 
                          fontSize: 14, 
                          mr: 2, 
                          bgcolor: isSelected ? 'primary.dark' : (isAutoSelected ? 'success.main' : 'primary.main')
                        }}
                      >
                        {adherent.nom?.charAt(0) || ''}{adherent.prenom?.charAt(0) || ''}
                      </Avatar>
                      <ListItemText 
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {`${adherent.nom || ''} ${adherent.prenom || ''}`}
                            {isAutoSelected && (
                              <Chip 
                                label="Auto-sélectionné" 
                                color="success" 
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
                            color: 'error.main',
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

          {/* INDICATEUR DE RECHERCHE */}
          {searchTerm && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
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