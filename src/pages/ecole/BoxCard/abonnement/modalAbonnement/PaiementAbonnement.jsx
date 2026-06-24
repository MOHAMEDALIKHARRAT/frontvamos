import React from 'react';
import {
  Box,
  Typography,
  Divider,
  Grid,
  TextField,
  Paper,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import InputAdornment from '@mui/material/InputAdornment';
import { 
  Payment as PaymentIcon,
  AccountBalance as BankIcon,
  CreditCard as CardIcon,
  Money as MoneyIcon,
  Receipt as ChequeIcon,
  SwapHoriz as TransferIcon,
  Note as NoteIcon
} from '@mui/icons-material';

// Liste des banques tunisiennes
const banquesTunisiennes = [
  "BIAT",
  "STB",
  "BH",
  "BNA",
  "ATB",
  "BT",
  "UBCI",
  "UIB",
  "BTE",
  "Amen Bank",
  "Arab Tunisian Bank",
  "Al Baraka Bank",
  "Zitouna Bank",
  "QNB Tunisia",
  "Banque de Tunisie",
  "Autre"
];

// Icônes pour chaque méthode de paiement
const paymentIcons = {
  'espece': MoneyIcon,
  'cheque': ChequeIcon,
  'virement': TransferIcon,
  'carte': CardIcon
};

const PaymentMethodCard = ({ selected, onClick, children, method }) => (
  <Card 
    sx={{ 
      cursor: 'pointer',
      border: selected ? '2px solid #d4af37' : '1px solid #d4af37',
      transition: 'all 0.3s ease',
      transform: selected ? 'scale(1.02)' : 'scale(1)',
      backgroundColor: selected ? 'rgba(212, 175, 55, 0.15)' : '#ffffff',
      borderRadius: 3,
      height: '100%',
      '&:hover': {
        borderColor: '#000000',
        boxShadow: '0 6px 20px rgba(212, 175, 55, 0.25)',
        backgroundColor: 'rgba(212, 175, 55, 0.08)',
        transform: 'translateY(-2px)',
      },
    }}
    onClick={onClick}
  >
    {children}
  </Card>
);

const PaiementAbonnement = ({
  formData,
  onChange,
  paymentTypes,
  adherentIds
}) => {
  // Fonction pour formater la date au format YYYY-MM-DD
  const formatDateForInput = (dateString) => {
    if (!dateString) return "";
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "";
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Erreur de formatage de date:', error);
      return "";
    }
  };

  // Gestion spécifique du changement de date d'échéance
  const handleDateDechianceChange = (e) => {
    const dateValue = e.target.value;
    
    let isoDate = "";
    if (dateValue) {
      // Créer une date à partir de la valeur et la convertir en ISO
      const date = new Date(dateValue);
      isoDate = date.toISOString();
    }
    
    onChange({ target: { name: 'date_dechiance', value: isoDate } });
  };

  // Déterminer si le paiement est partiel
  const isPaiementPartiel = formData.avance_paiement && parseFloat(formData.avance_paiement) > 0;

  return (
    <Box>
      <Typography variant="h6" sx={{ 
        mb: 1, 
        display: 'flex', 
        alignItems: 'center', 
        gap: 1,
        color: '#000000',
        fontWeight: 'bold'
      }}>
        <PaymentIcon sx={{ color: '#d4af37', fontSize: 28 }} /> Étape 4: Informations de paiement
      </Typography>
      <Divider sx={{ 
        mb: 3,
        borderColor: '#d4af37',
        opacity: 0.7
      }} />
      
      {/* Section 1: Méthode de paiement */}
      <Paper sx={{ 
        p: 3, 
        mb: 3, 
        borderRadius: 3,
        border: '2px solid #d4af37',
        backgroundColor: '#ffffff'
      }}>
        <Typography variant="subtitle1" gutterBottom sx={{ 
          color: '#000000',
          fontWeight: 'bold',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <PaymentIcon sx={{ color: '#d4af37' }} /> 1. Méthode de paiement *
        </Typography>
        
        <Grid container spacing={2}>
          {paymentTypes.map((type) => {
            const IconComponent = paymentIcons[type.value];
            return (
              <Grid item xs={6} sm={3} key={type.value}>
                <PaymentMethodCard 
                  selected={formData.type_paiement === type.value}
                  onClick={() => onChange({ target: { name: 'type_paiement', value: type.value } })}
                  method={type}
                >
                  <CardContent sx={{ 
                    textAlign: 'center', 
                    py: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    <IconComponent sx={{ 
                      fontSize: 36, 
                      color: formData.type_paiement === type.value ? '#d4af37' : '#666666'
                    }} />
                    <Typography variant="body2" sx={{ 
                      fontWeight: 'bold',
                      color: '#000000'
                    }}>
                      {type.label}
                    </Typography>
                  </CardContent>
                </PaymentMethodCard>
              </Grid>
            );
          })}
        </Grid>
      </Paper>

      {/* Section 2: Montant du paiement */}
      <Paper sx={{ 
        p: 3, 
        mb: 3, 
        borderRadius: 3,
        border: '2px solid #d4af37',
        backgroundColor: '#ffffff'
      }}>
        <Typography variant="subtitle1" gutterBottom sx={{ 
          color: '#000000',
          fontWeight: 'bold',
          mb: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <MoneyIcon sx={{ color: '#d4af37' }} /> 2. Montant du paiement
        </Typography>
        
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Montant de l'avance"
              type="number"
              name="avance_paiement"
              value={formData.avance_paiement}
              onChange={onChange}
              inputProps={{ min: 0, step: "0.01", max: parseFloat(formData.prix_ttc) || 0 }}
              helperText={
                isPaiementPartiel 
                  ? "Paiement partiel - montant restant: " + 
                    (parseFloat(formData.prix_ttc || 0) - parseFloat(formData.avance_paiement || 0)).toFixed(2) + " DT"
                  : "Laissez vide pour un paiement complet"
              }
              InputProps={{
                startAdornment: <InputAdornment position="start">DT</InputAdornment>,
              }}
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
                  }
                },
                '& .MuiInputLabel-root': {
                  color: '#666666',
                  '&.Mui-focused': {
                    color: '#d4af37'
                  }
                },
                '& .MuiInputBase-input': {
                  color: '#000000'
                }
              }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Box sx={{ 
              p: 2, 
              backgroundColor: '#f8f9fa',
              borderRadius: 2,
              border: '1px solid #d4af37'
            }}>
              <Typography variant="body2" sx={{ color: '#000000', mb: 1 }}>
                Prix total de l'abonnement:
              </Typography>
              <Typography variant="h6" sx={{ 
                color: '#d4af37',
                fontWeight: 'bold'
              }}>
                {formData.prix_ttc} DT
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Section 3: Détails spécifiques selon la méthode */}
      {formData.type_paiement !== 'espece' && (
        <Paper sx={{ 
          p: 3, 
          mb: 3, 
          borderRadius: 3,
          border: '2px solid #d4af37',
          backgroundColor: '#ffffff'
        }}>
          <Typography variant="subtitle1" gutterBottom sx={{ 
            color: '#000000',
            fontWeight: 'bold',
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            {formData.type_paiement === 'cheque' ? <ChequeIcon sx={{ color: '#d4af37' }} /> :
             formData.type_paiement === 'carte' ? <CardIcon sx={{ color: '#d4af37' }} /> :
             <TransferIcon sx={{ color: '#d4af37' }} />}
            3. Détails du paiement ({paymentTypes.find(t => t.value === formData.type_paiement)?.label})
          </Typography>
          
          <Grid container spacing={3}>
            {/* Champs communs pour chèque, carte et virement */}
            {(formData.type_paiement === 'cheque' || formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={formData.type_paiement === 'cheque' ? "Nom sur le chèque" : 
                           formData.type_paiement === 'carte' ? "Nom sur la carte" : 
                           "Nom du bénéficiaire"}
                    name="nom"
                    value={formData.nom || ""}
                    onChange={onChange}
                    placeholder="Ex: Mohamed Ben Salah"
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
                        }
                      },
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#d4af37'
                        }
                      },
                      '& .MuiInputBase-input': {
                        color: '#000000'
                      },
                      
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label={formData.type_paiement === 'cheque' ? "Numéro de chèque" : 
                           "Numéro de compte"}
                    name="numero_compte"
                    value={formData.numero_compte || ""}
                    onChange={onChange}
                    placeholder={formData.type_paiement === 'cheque' ? "Ex: 123456" : "Ex: 000123456789"}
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
                        }
                      },
                      '& .MuiInputLabel-root': {
                        color: '#666666',
                        '&.Mui-focused': {
                          color: '#d4af37'
                        }
                      },
                      '& .MuiInputBase-input': {
                        color: '#000000'
                      },
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{
                      color: '#666666',
                      '&.Mui-focused': {
                        color: '#d4af37'
                      }
                    }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BankIcon fontSize="small" /> Banque
                      </Box>
                    </InputLabel>
                    <Select
                      value={formData.banque || ""}
                      label="Banque"
                      onChange={onChange}
                      name="banque"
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
                        width: '10rem'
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
                        Sélectionner une banque (optionnel)
                      </MenuItem>
                      {banquesTunisiennes.map((banque) => (
                        <MenuItem key={banque} value={banque}>
                          {banque}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </>
            )}
            
            {/* Champ spécifique pour chèque */}
            {formData.type_paiement === 'cheque' && (
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Date d'échéance"
                  type="date"
                  name="date_dechiance"
                  value={formatDateForInput(formData.date_dechiance)}
                  onChange={handleDateDechianceChange}
                  InputLabelProps={{ shrink: true }}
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
                      }
                    },
                    '& .MuiInputLabel-root': {
                      color: '#666666',
                      '&.Mui-focused': {
                        color: '#d4af37'
                      }
                    },
                    '& .MuiInputBase-input': {
                      color: '#000000'
                    }
                  }}
                />
              </Grid>
            )}
            
            {/* Champ pour détails du paiement */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Détails du paiement"
                name="details_paiement"
                value={formData.details_paiement}
                onChange={onChange}
                multiline
                rows={2}
                placeholder="Notes ou informations supplémentaires sur le paiement..."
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
                    }
                  },
                  '& .MuiInputLabel-root': {
                    color: '#666666',
                    '&.Mui-focused': {
                      color: '#d4af37'
                    }
                  },
                  '& .MuiInputBase-input': {
                    color: '#000000'
                  },
                }}
              />
            </Grid>
            
            {/* NOUVEAU CHAMP: Remarque */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarque"
                name="remarque"
                value={formData.remarque || ""}
                onChange={onChange}
                multiline
                rows={3}
                placeholder="Ajoutez une remarque supplémentaire concernant cet abonnement..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <NoteIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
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
                    }
                  },
                  '& .MuiInputLabel-root': {
                    color: '#666666',
                    '&.Mui-focused': {
                      color: '#d4af37'
                    }
                  },
                  '& .MuiInputBase-input': {
                    color: '#000000'
                  },
                }}
              />
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Section pour le champ remarque lorsque paiement en espèces */}
      {formData.type_paiement === 'espece' && (
        <Paper sx={{ 
          p: 3, 
          mb: 3, 
          borderRadius: 3,
          border: '2px solid #d4af37',
          backgroundColor: '#ffffff'
        }}>
          <Typography variant="subtitle1" gutterBottom sx={{ 
            color: '#000000',
            fontWeight: 'bold',
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <NoteIcon sx={{ color: '#d4af37' }} />
            3. Remarque
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarque"
                name="remarque"
                value={formData.remarque || ""}
                onChange={onChange}
                multiline
                rows={3}
                placeholder="Ajoutez une remarque supplémentaire concernant cet abonnement..."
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
                    }
                  },
                  '& .MuiInputLabel-root': {
                    color: '#666666',
                    '&.Mui-focused': {
                      color: '#d4af37'
                    }
                  },
                  '& .MuiInputBase-input': {
                    color: '#000000'
                  },
                }}
              />
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Section 4: Récapitulatif final */}
      <Paper sx={{ 
        p: 3, 
        borderRadius: 3,
        border: '2px solid #d4af37',
        backgroundColor: '#ffffff',
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)'
      }}>
        <Typography variant="subtitle1" gutterBottom sx={{ 
          color: '#000000',
          fontWeight: 'bold',
          mb: 2
        }}>
           Récapitulatif du paiement
        </Typography>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Box sx={{ 
              p: 2, 
              backgroundColor: '#ffffff',
              borderRadius: 2,
              border: '1px solid #d4af37'
            }}>
              <Typography variant="body2" sx={{ color: '#000000', mb: 1 }}>
                Informations générales
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#666666' }}>Nombre d'adhérents:</Typography>
                  <Typography variant="body2" sx={{ color: '#000000', fontWeight: 'bold' }}>
                    {adherentIds.length}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#666666' }}>Durée:</Typography>
                  <Typography variant="body2" sx={{ color: '#000000', fontWeight: 'bold' }}>
                    {formData.durer_mois} mois
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#666666' }}>Méthode:</Typography>
                  <Typography variant="body2" sx={{ color: '#000000', fontWeight: 'bold' }}>
                    {paymentTypes.find(t => t.value === formData.type_paiement)?.label}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Box sx={{ 
              p: 2, 
              backgroundColor: '#ffffff',
              borderRadius: 2,
              border: '1px solid #d4af37'
            }}>
              <Typography variant="body2" sx={{ color: '#000000', mb: 1 }}>
                Montants
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" sx={{ color: '#666666' }}>Prix total:</Typography>
                  <Typography variant="body2" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                    {formData.prix_ttc} DT
                  </Typography>
                </Box>
                {isPaiementPartiel && (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: '#666666' }}>Avance:</Typography>
                      <Typography variant="body2" sx={{ color: '#d4af37', fontWeight: 'bold' }}>
                        {formData.avance_paiement} DT
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: '#666666' }}>Reste à payer:</Typography>
                      <Typography variant="body2" sx={{ color: '#000000', fontWeight: 'bold' }}>
                        {(parseFloat(formData.prix_ttc || 0) - parseFloat(formData.avance_paiement || 0)).toFixed(2)} DT
                      </Typography>
                    </Box>
                  </>
                )}
              </Box>
            </Box>
          </Grid>
        </Grid>
        
        <Typography variant="caption" sx={{ 
          mt: 2, 
          display: 'block',
          color: '#666666',
          fontStyle: 'italic'
        }}>
          * Tous les champs marqués d'un astérisque sont obligatoires
        </Typography>
      </Paper>
    </Box>
  );
};

export default PaiementAbonnement;