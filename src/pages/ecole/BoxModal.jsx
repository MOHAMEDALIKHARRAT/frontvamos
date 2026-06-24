import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
  Typography,
  IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

export const BoxModal = ({
  open,
  type,
  formData,
  coaches,
  emplacements,
  adherents,
  onClose,
  onSubmit,
  onInputChange,
  onMultiSelectChange
}) => {
  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: { xs: 2, sm: 3 },
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
          width: { xs: '95vw', sm: '500px', md: '600px' },
          maxWidth: { xs: '95vw', sm: '500px', md: '600px' },
          mx: { xs: 'auto', sm: 'initial' },
          my: { xs: 'auto', sm: 'initial' },
          maxHeight: { xs: '90vh', sm: '85vh' },
          border: '2px solid #b8941f',
          backgroundColor: '#ffffff'
        }
      }}
    >
      <DialogTitle sx={{ 
        bgcolor: '#d4af37', // Doré
        color: '#000000', // Noir
        fontWeight: 700,
        py: { xs: 1.5, sm: 2 },
        pr: { xs: 6, sm: 3 },
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '2px solid #000000'
      }}>
        <Typography variant="h6" sx={{ 
          fontSize: { xs: '1.1rem', sm: '1.25rem', md: '1.3rem' },
          fontWeight: 'bold'
        }}>
          {type === 'edit' ? 'Modifier le groupe' : 'Créer un nouveau groupe'}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: { xs: 'absolute', sm: 'relative' },
            right: { xs: 8, sm: 0 },
            top: { xs: 12, sm: 0 },
            color: '#000000',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1px solid #000000',
            width: { xs: 28, sm: 32 },
            height: { xs: 28, sm: 32 },
            '&:hover': {
              backgroundColor: '#000000',
              color: '#ffffff'
            }
          }}
        >
          <CloseIcon fontSize={window.innerWidth < 600 ? 'small' : 'medium'} />
        </IconButton>
      </DialogTitle>
      
      <DialogContent dividers sx={{ 
        py: { xs: 2, sm: 3 },
        px: { xs: 2, sm: 3 },
        backgroundColor: '#ffffff'
      }}>
        <Box component="form" sx={{ width: '100%' }}>
          <TextField
            fullWidth
            label="Nom du groupe"
            margin="normal"
            name="nom"
            value={formData.nom}
            onChange={onInputChange}
            required
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: '#b8941f',
                },
                '&:hover fieldset': {
                  borderColor: '#000000',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#b8941f',
                  borderWidth: '2px'
                }
              },
              '& .MuiInputLabel-root': {
                color: '#666666',
                '&.Mui-focused': {
                  color: '#b8941f'
                }
              }
            }}
            size={window.innerWidth < 600 ? 'small' : 'medium'}
            InputProps={{
              sx: { 
                fontSize: { xs: '0.95rem', sm: '1rem' },
                color: '#000000'
              }
            }}
            InputLabelProps={{
              sx: { fontSize: { xs: '0.95rem', sm: '1rem' } }
            }}
          />
          
          <TextField
            fullWidth
            label="Description"
            margin="normal"
            name="description"
            value={formData.description}
            onChange={onInputChange}
            multiline
            rows={window.innerWidth < 600 ? 2 : 3}
            sx={{ 
              mb: 2,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: '#b8941f',
                },
                '&:hover fieldset': {
                  borderColor: '#000000',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#b8941f',
                  borderWidth: '2px'
                }
              },
              '& .MuiInputLabel-root': {
                color: '#666666',
                '&.Mui-focused': {
                  color: '#b8941f'
                }
              }
            }}
            size={window.innerWidth < 600 ? 'small' : 'medium'}
            InputProps={{
              sx: { 
                fontSize: { xs: '0.95rem', sm: '1rem' },
                color: '#000000'
              }
            }}
            InputLabelProps={{
              sx: { fontSize: { xs: '0.95rem', sm: '1rem' } }
            }}
          />
          
          <FormControl fullWidth margin="normal" sx={{ mb: 2 }}>
            <InputLabel sx={{ 
              fontSize: { xs: '0.95rem', sm: '1rem' },
              color: '#666666',
              '&.Mui-focused': {
                color: '#b8941f'
              }
            }}>
              Coachs
            </InputLabel>
            <Select
              multiple
              name="coaches"
              value={formData.coaches}
              onChange={onMultiSelectChange}
              size={window.innerWidth < 600 ? 'small' : 'medium'}
              MenuProps={{
                PaperProps: {
                  sx: {
                    maxHeight: 250,
                    border: '1px solid #b8941f',
                    backgroundColor: '#ffffff'
                  }
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#b8941f',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#000000',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#b8941f',
                  borderWidth: '2px'
                }
              }}
              renderValue={(selected) => (
                <Box sx={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: 0.5,
                  py: 0.5
                }}>
                  {selected.map((value) => {
                    const coach = coaches.find(c => c.id === value);
                    return coach ? (
                      <Chip 
                        key={value} 
                        label={`${coach.prenom} ${coach.nom}`} 
                        size="small" 
                        sx={{ 
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          height: { xs: 24, sm: 28 },
                          backgroundColor: '#b8941f',
                          color: '#000000',
                          border: '1px solid #000000',
                          '&:hover': {
                            backgroundColor: '#000000',
                            color: '#ffffff'
                          },
                          '& .MuiChip-deleteIcon': {
                            color: '#000000',
                            '&:hover': {
                              color: '#ffffff'
                            }
                          }
                        }}
                      />
                    ) : null;
                  })}
                </Box>
              )}
            >
              {coaches.map((coach) => (
                <MenuItem 
                  key={coach.id} 
                  value={coach.id}
                  sx={{ 
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                    color: '#000000',
                    '&:hover': {
                      backgroundColor: 'rgba(184, 148, 31, 0.1)'
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(184, 148, 31, 0.2)',
                      '&:hover': {
                        backgroundColor: 'rgba(184, 148, 31, 0.3)'
                      }
                    }
                  }}
                >
                  {`${coach.prenom} ${coach.nom}`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl fullWidth margin="normal" sx={{ mb: 2 }}>
            <InputLabel sx={{ 
              fontSize: { xs: '0.95rem', sm: '1rem' },
              color: '#666666',
              '&.Mui-focused': {
                color: '#b8941f'
              }
            }}>
              Emplacements
            </InputLabel>
            <Select
              multiple
              name="emplacements"
              value={formData.emplacements}
              onChange={onMultiSelectChange}
              size={window.innerWidth < 600 ? 'small' : 'medium'}
              MenuProps={{
                PaperProps: {
                  sx: {
                    maxHeight: 250,
                    border: '1px solid #b8941f',
                    backgroundColor: '#ffffff'
                  }
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#b8941f',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#000000',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#b8941f',
                  borderWidth: '2px'
                }
              }}
              renderValue={(selected) => (
                <Box sx={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: 0.5,
                  py: 0.5
                }}>
                  {selected.map((value) => {
                    const emp = emplacements.find(e => e.id === value);
                    return emp ? (
                      <Chip 
                        key={value} 
                        label={`${emp.nom} (${emp.type})`} 
                        size="small" 
                        sx={{ 
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          height: { xs: 24, sm: 28 },
                          backgroundColor: '#000000',
                          color: '#ffffff',
                          border: '1px solid #b8941f',
                          '&:hover': {
                            backgroundColor: '#b8941f',
                            color: '#000000'
                          },
                          '& .MuiChip-deleteIcon': {
                            color: '#ffffff',
                            '&:hover': {
                              color: '#000000'
                            }
                          }
                        }}
                      />
                    ) : null;
                  })}
                </Box>
              )}
            >
              {emplacements.map((emp) => (
                <MenuItem 
                  key={emp.id} 
                  value={emp.id}
                  sx={{ 
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                    color: '#000000',
                    '&:hover': {
                      backgroundColor: 'rgba(184, 148, 31, 0.1)'
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(184, 148, 31, 0.2)',
                      '&:hover': {
                        backgroundColor: 'rgba(184, 148, 31, 0.3)'
                      }
                    }
                  }}
                >
                  {`${emp.nom} (${emp.type})`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl fullWidth margin="normal">
            <InputLabel sx={{ 
              fontSize: { xs: '0.95rem', sm: '1rem' },
              color: '#666666',
              '&.Mui-focused': {
                color: '#b8941f'
              }
            }}>
              Adhérents
            </InputLabel>
            <Select
              multiple
              name="adherents"
              value={formData.adherents}
              onChange={onMultiSelectChange}
              size={window.innerWidth < 600 ? 'small' : 'medium'}
              MenuProps={{
                PaperProps: {
                  sx: {
                    maxHeight: 250,
                    border: '1px solid #b8941f',
                    backgroundColor: '#ffffff'
                  }
                }
              }}
              sx={{
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#b8941f',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#000000',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#b8941f',
                  borderWidth: '2px'
                }
              }}
              renderValue={(selected) => (
                <Box sx={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: 0.5,
                  py: 0.5
                }}>
                  {selected.map((value) => {
                    const ad = adherents.find(a => a.id === value);
                    return ad ? (
                      <Chip 
                        key={value} 
                        label={`${ad.prenom} ${ad.nom}`} 
                        size="small" 
                        sx={{ 
                          fontSize: { xs: '0.8rem', sm: '0.875rem' },
                          height: { xs: 24, sm: 28 },
                          backgroundColor: '#b8941f',
                          color: '#000000',
                          border: '1px solid #000000',
                          '&:hover': {
                            backgroundColor: '#000000',
                            color: '#ffffff'
                          }
                        }}
                      />
                    ) : null;
                  })}
                </Box>
              )}
            >
              {adherents.map((ad) => (
                <MenuItem 
                  key={ad.id} 
                  value={ad.id}
                  sx={{ 
                    fontSize: { xs: '0.9rem', sm: '1rem' },
                    color: '#000000',
                    '&:hover': {
                      backgroundColor: 'rgba(184, 148, 31, 0.1)'
                    },
                    '&.Mui-selected': {
                      backgroundColor: 'rgba(184, 148, 31, 0.2)',
                      '&:hover': {
                        backgroundColor: 'rgba(184, 148, 31, 0.3)'
                      }
                    }
                  }}
                >
                  {`${ad.prenom} ${ad.nom}`}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ 
        px: { xs: 2, sm: 3 }, 
        py: { xs: 1.5, sm: 2 },
        backgroundColor: '#ffffff',
        borderTop: '1px solid #b8941f'
      }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          sx={{
            borderRadius: '20px',
            px: { xs: 2, sm: 3 },
            py: { xs: 0.5, sm: 0.75 },
            fontSize: { xs: '0.85rem', sm: '0.9rem' },
            textTransform: 'none',
            minWidth: { xs: 90, sm: 110 },
            borderColor: '#000000',
            color: '#000000',
            fontWeight: 'bold',
            '&:hover': {
              borderColor: '#b8941f',
              backgroundColor: 'rgba(184, 148, 31, 0.1)',
              borderWidth: '2px'
            }
          }}
        >
          Annuler
        </Button>
        <Button 
          onClick={onSubmit}
          variant="contained"
          sx={{
            borderRadius: '20px',
            px: { xs: 2, sm: 3 },
            py: { xs: 0.5, sm: 0.75 },
            fontSize: { xs: '0.85rem', sm: '0.9rem' },
            textTransform: 'none',
            boxShadow: 'none',
            minWidth: { xs: 90, sm: 110 },
            backgroundColor: '#d4af37',
            color: '#000000',
            fontWeight: 'bold',
            border: '2px solid #000000',
            '&:hover': {
              backgroundColor: '#000000',
              color: '#ffffff',
              boxShadow: '0 4px 12px rgba(184, 148, 31, 0.4)',
              borderColor: '#d4af37'
            }
          }}
        >
          {type === 'edit' ? 'Enregistrer' : 'Créer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};