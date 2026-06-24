import React, { useState, useEffect } from 'react';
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
  CircularProgress
} from '@mui/material';
import { Add as AddIcon, Remove as RemoveIcon } from '@mui/icons-material';



const SelectedAdherentsList = ({
  adherentIds,
  adherents,
  adherentSelections,
  onRemove,
  onCoursChange,
  onGroupeChange,
  onAddCours,
  onRemoveCours,
  nombreActiviter
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [ecoles, setEcoles] = useState([]);
  const [groupesByEcole, setGroupesByEcole] = useState({});
  const [loading, setLoading] = useState({
    ecoles: false,
    groupes: {}
  });


  // Charger la liste des écoles
  useEffect(() => {
    const fetchEcoles = async () => {
      try {
        setLoading(prev => ({ ...prev, ecoles: true }));
        const response = await fetch(`${API_BASE_URL}/ecole`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setEcoles(data);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des écoles:', error);
      } finally {
        setLoading(prev => ({ ...prev, ecoles: false }));
      }
    };

    fetchEcoles();
  }, []);

  // Pré-charger les groupes pour les écoles déjà sélectionnées
  useEffect(() => {
    if (ecoles.length > 0) {
      const ecolesToFetch = new Set();
      Object.values(adherentSelections).forEach(selection => {
        selection.cours?.forEach(c => {
          if (c.ecole_id && !groupesByEcole[c.ecole_id]) {
            ecolesToFetch.add(c.ecole_id);
          }
        });
      });

      ecolesToFetch.forEach(ecoleId => {
        fetchGroupesForEcole(ecoleId);
      });
    }
  }, [adherentSelections, ecoles]);

  // Charger les groupes pour une école
  const fetchGroupesForEcole = async (ecoleId) => {
    if (!ecoleId || groupesByEcole[ecoleId]) return;

    try {
      setLoading(prev => ({
        ...prev,
        groupes: { ...prev.groupes, [ecoleId]: true }
      }));

      const response = await fetch(`${API_BASE_URL}/abnmts/groupes/ecole/${ecoleId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setGroupesByEcole(prev => ({
          ...prev,
          [ecoleId]: data.data || []
        }));
      }
    } catch (error) {
      console.error(`Erreur lors du chargement des groupes pour l'école ${ecoleId}:`, error);
      setGroupesByEcole(prev => ({
        ...prev,
        [ecoleId]: []
      }));
    } finally {
      setLoading(prev => ({
        ...prev,
        groupes: { ...prev.groupes, [ecoleId]: false }
      }));
    }
  };

  // Gérer le changement d'école
  const handleEcoleChange = (adherentId, index, ecoleId) => {
    if (ecoleId) {
      fetchGroupesForEcole(ecoleId);
    }

    // Mettre à jour la sélection
    const selection = adherentSelections[adherentId] || { cours: [] };
    const updatedCours = [...selection.cours];

    if (updatedCours[index]) {
      updatedCours[index] = {
        ...updatedCours[index],
        ecole_id: ecoleId,
        ecole_nom: ecoles.find(e => e.id === ecoleId)?.nom,
        cours_id: '', // Réinitialiser le cours
        groupe_id: '' // Réinitialiser le groupe
      };
    }

    onCoursChange(adherentId, index, '', {
      ...selection,
      cours: updatedCours
    });
  };

  // Gérer le changement de cours
  const handleCoursChange = (adherentId, index, coursId) => {
    const selection = adherentSelections[adherentId] || { cours: [] };
    const currentCours = selection.cours[index] || {};
    const ecoleId = currentCours.ecole_id;

    // Trouver le cours sélectionné
    const groupes = groupesByEcole[ecoleId] || [];
    const coursSelectionne = groupes.find(g => g.id === coursId);

    const updatedCours = [...selection.cours];
    updatedCours[index] = {
      ...currentCours,
      cours_id: coursId,
      cours_nom: coursSelectionne?.nom,
      groupe_id: coursId // Dans votre API, le groupe_id est le même que cours_id
    };

    onCoursChange(adherentId, index, coursId, {
      ...selection,
      cours: updatedCours
    });
  };

  // Ajouter un nouveau cours pour un adhérent
  const handleAddCours = (adherentId) => {
    const selection = adherentSelections[adherentId] || { cours: [] };
    const newCours = {
      ecole_id: '',
      ecole_nom: '',
      cours_id: '',
      cours_nom: '',
      groupe_id: ''
    };

    onAddCours(adherentId, {
      ...selection,
      cours: [...selection.cours, newCours]
    });
  };

  return (
    <Box sx={{ mt: 2 }}>
      <Typography variant="subtitle2" gutterBottom sx={{
        color: '#000000', // Noir
        fontWeight: 'bold'
      }}>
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
              border: '2px solid #d4af37',
              backgroundColor: '#ffffff'
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{
                    width: 40,
                    height: 40,
                    backgroundColor: '#d4af37', // Doré
                    color: '#000000', // Noir
                    fontWeight: 'bold',
                    border: '1px solid #000000'
                  }}>
                    {adherent.nom?.[0]}{adherent.prenom?.[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: '#000000' }}>
                      {adherent.nom} {adherent.prenom}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666666' }}>
                      {coursSelections.length}/{nombreActiviter} cours sélectionnés
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label="Retirer"
                  onDelete={() => onRemove(adherentId)}
                  sx={{
                    color: '#000000',
                    backgroundColor: '#ffffff',
                    border: '1px solid #d4af37',
                    fontWeight: 'bold',
                    '&:hover': {
                      backgroundColor: '#d4af37',
                      color: '#000000'
                    },
                    '& .MuiChip-deleteIcon': {
                      color: '#d4af37',
                      '&:hover': {
                        color: '#000000'
                      }
                    }
                  }}
                  variant="outlined"
                  size="small"
                />
              </Box>

              {/* Liste des cours sélectionnés pour cet adhérent */}
              {coursSelections.map((coursSelection, index) => {
                const groupesDisponibles = coursSelection.ecole_id ? groupesByEcole[coursSelection.ecole_id] || [] : [];
                const isLoadingGroupes = loading.groupes[coursSelection.ecole_id];

                return (
                  <Grid container spacing={2} key={index} sx={{
                    mb: 2,
                    p: 1,
                    backgroundColor: '#f8f9fa',
                    borderRadius: 1,
                    border: '1px solid #d4af37'
                  }}>
                    {/* Sélection de l'école */}
                    <Grid item xs={12} md={4}>
                      <FormControl fullWidth size="small">
                        <InputLabel sx={{
                          color: '#666666',
                          '&.Mui-focused': {
                            color: '#d4af37'
                          }
                        }}>
                          École {index + 1} *
                        </InputLabel>
                        <Select
                          value={coursSelection.ecole_id || ''}
                          onChange={(e) => handleEcoleChange(adherentId, index, e.target.value)}
                          label={`École ${index + 1}`}
                          required
                          sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d4af37',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#000000',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d4af37',
                              borderWidth: '2px'
                            },
                            '& .MuiSelect-select': {
                              color: '#000000'
                            },
                            width: "120px"
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                backgroundColor: '#ffffff',
                                border: '1px solid #d4af37',
                                '& .MuiMenuItem-root': {
                                  color: '#000000',
                                  '&:hover': {
                                    backgroundColor: 'rgba(212, 175, 55, 0.1)'
                                  },
                                  '&.Mui-selected': {
                                    backgroundColor: 'rgba(212, 175, 55, 0.2)',
                                    '&:hover': {
                                      backgroundColor: 'rgba(212, 175, 55, 0.3)'
                                    }
                                  }
                                }
                              }
                            }
                          }}
                        >
                          <MenuItem value="" sx={{ color: '#666666' }}>
                            Sélectionnez une école
                          </MenuItem>
                          {ecoles.map(ecole => (
                            <MenuItem key={ecole.id} value={ecole.id}>
                              {ecole.nom}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>

                    {/* Sélection du cours */}
                    <Grid item xs={12} md={4}>
                      <FormControl fullWidth size="small" disabled={!coursSelection.ecole_id || isLoadingGroupes}>
                        <InputLabel sx={{
                          color: '#666666',
                          '&.Mui-focused': {
                            color: '#d4af37'
                          }
                        }}>
                          {isLoadingGroupes ? 'Chargement...' : `Cours ${index + 1} *`}
                        </InputLabel>
                        <Select
                          value={coursSelection.cours_id || ''}
                          onChange={(e) => handleCoursChange(adherentId, index, e.target.value)}
                          label={isLoadingGroupes ? 'Chargement...' : `Cours ${index + 1} *`}
                          required
                          sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d4af37',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#000000',
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d4af37',
                              borderWidth: '2px'
                            },
                            '& .MuiSelect-select': {
                              color: '#000000'
                            },
                            width: "120px"
                          }}
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                backgroundColor: '#ffffff',
                                border: '1px solid #d4af37',
                                '& .MuiMenuItem-root': {
                                  color: '#000000',
                                  '&:hover': {
                                    backgroundColor: 'rgba(212, 175, 55, 0.1)'
                                  },
                                  '&.Mui-selected': {
                                    backgroundColor: 'rgba(212, 175, 55, 0.2)',
                                    '&:hover': {
                                      backgroundColor: 'rgba(212, 175, 55, 0.3)'
                                    }
                                  }
                                }
                              }
                            }
                          }}
                        >
                          <MenuItem value="" sx={{ color: '#666666' }}>
                            Sélectionnez un cours
                          </MenuItem>
                          {groupesDisponibles.map(groupe => (
                            <MenuItem key={groupe.id} value={groupe.id}>
                              {groupe.nom}
                            </MenuItem>
                          ))}
                        </Select>
                        {isLoadingGroupes && (
                          <CircularProgress size={20} sx={{
                            position: 'absolute',
                            right: 30,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#d4af37'
                          }} />
                        )}
                      </FormControl>
                    </Grid>

                    {/* Affichage du groupe (lecture seule) */}
                    <Grid item xs={12} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel sx={{
                          color: '#666666',
                          '&.Mui-focused': {
                            color: '#d4af37'
                          }
                        }}>
                          Groupe
                        </InputLabel>
                        <Select
                          value={coursSelection.cours_id || ''}
                          label="Groupe"
                          disabled
                          sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#d4af37',
                            },
                            '& .MuiSelect-select': {
                              color: '#000000',
                              backgroundColor: '#f8f9fa'
                            },
                            '&.Mui-disabled': {
                              color: '#000000'
                            }
                          }}
                        >
                          <MenuItem value={coursSelection.cours_id}>
                            {groupesDisponibles.find(g => g.id === coursSelection.cours_id)?.nom || 'Aucun groupe'}
                          </MenuItem>
                        </Select>
                      </FormControl>
                      <Typography variant="caption" sx={{
                        mt: 0.5,
                        display: 'block',
                        color: '#666666'
                      }}>
                        Le groupe est automatiquement associé au cours
                      </Typography>
                    </Grid>

                    {/* Bouton de suppression */}
                    <Grid item xs={12} md={1}>
                      <IconButton
                        onClick={() => onRemoveCours(adherentId, index)}
                        disabled={coursSelections.length <= 1}
                        title="Supprimer ce cours"
                        sx={{
                          color: '#d4af37',
                          backgroundColor: '#ffffff',
                          border: '1px solid #d4af37',
                          '&:hover': {
                            backgroundColor: '#d4af37',
                            color: '#000000'
                          },
                          '&.Mui-disabled': {
                            color: '#cccccc',
                            borderColor: '#cccccc'
                          }
                        }}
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
                    startIcon={<AddIcon sx={{ color: '#d4af37' }} />}
                    onClick={() => handleAddCours(adherentId)}
                    size="small"
                    sx={{
                      color: '#000000',
                      border: '1px solid #d4af37',
                      '&:hover': {
                        backgroundColor: '#d4af37',
                        color: '#000000',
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
                  color: '#d4af37',
                  fontWeight: 'bold'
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
};

export default SelectedAdherentsList;