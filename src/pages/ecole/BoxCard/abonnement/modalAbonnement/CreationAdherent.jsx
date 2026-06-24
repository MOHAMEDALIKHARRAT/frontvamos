import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Typography,
  Alert,
  FormControlLabel,
  Checkbox,
  Paper,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import { SkipNext as SkipIcon, Refresh as RefreshIcon } from '@mui/icons-material';



// Fonction pour générer un email aléatoire basé sur nom et prénom
const generateRandomEmail = (nom, prenom) => {
  if (!nom || !prenom) return "";
  
  // Nettoyer les noms (supprimer les accents et caractères spéciaux)
  const cleanNom = nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Supprimer les accents
    .replace(/[^a-z0-9]/g, ""); // Supprimer tout ce qui n'est pas alphanumérique
  
  const cleanPrenom = prenom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
  
  // Générer un nombre aléatoire de 4 chiffres
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  
  // Retourner l'email formaté
  return `${cleanPrenom}${cleanNom}${randomNumber}@gmail.com`;
};

const CreationAdherent = ({
  adherentFormData,
  adherentLoading,
  adherentMessage,
  phoneError,
  phone2Error,
  assuranceError,
  onInputChange,
  onPhoneChange,
  onHasAssuranceChange,
  onAssuranceMontantChange,
  isFormValid,
  currentAdherentIndex,
  totalAdherents,
  onSkipAdherent,
  id_groupe,
  id_cour,
  // NOUVELLES PROPS POUR LE PAIEMENT D'ASSURANCE
  typePaiementAssurance,
  banqueAssurance,
  numeroCompteAssurance,
  detailsPaiementAssurance,
  onTypePaiementAssuranceChange,
  onBanqueAssuranceChange,
  onNumeroCompteAssuranceChange,
  onDetailsPaiementAssuranceChange,
  // NOUVELLE PROP POUR LA CRÉATION
  onCreateAdherent
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [ecoles, setEcoles] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [loadingEcoles, setLoadingEcoles] = useState(false);
  const [loadingGroupes, setLoadingGroupes] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [emailError, setEmailError] = useState('');



  // Charger la liste des écoles
  useEffect(() => {
    const fetchEcoles = async () => {
      setLoadingEcoles(true);
      try {
        const response = await fetch(`${API_BASE_URL}/ecole` , {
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
        setLoadingEcoles(false);
      }
    };

    fetchEcoles();
  }, []);

  // Charger les groupes quand une école est sélectionnée
  useEffect(() => {
    const fetchGroupesForEcole = async () => {
      if (!adherentFormData.ecole_id) {
        setGroupes([]);
        return;
      }

      setLoadingGroupes(true);
      try {
        const response = await fetch(`${API_BASE_URL}/abnmts/groupes/ecole/${adherentFormData.ecole_id}`  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        if (response.ok) {
          const data = await response.json();
          setGroupes(data.data || []);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des groupes:', error);
        setGroupes([]);
      } finally {
        setLoadingGroupes(false);
      }
    };

    fetchGroupesForEcole();
  }, [adherentFormData.ecole_id]);

  // Sélectionner automatiquement l'école si id_cour est fourni
  useEffect(() => {
    if (id_cour && Array.isArray(id_cour) && id_cour.length > 0 && ecoles.length > 0 && !adherentFormData.ecole_id) {
      const ecoleId = id_cour[0].id;
      const ecoleExists = ecoles.find(e => e.id.toString() === ecoleId.toString());
      if (ecoleExists) {
        onInputChange('ecole_id', ecoleId);
      }
    }
  }, [id_cour, ecoles, adherentFormData.ecole_id, onInputChange]);

  // Sélectionner automatiquement le groupe si id_groupe est fourni
  useEffect(() => {
    if (id_groupe && id_groupe.id && groupes.length > 0 && adherentFormData.ecole_id && !adherentFormData.groupe_id) {
      const groupeId = id_groupe.id;
      const groupeExists = groupes.find(g => g.id.toString() === groupeId.toString());
      if (groupeExists) {
        onInputChange('groupe_id', groupeId);
      }
    }
  }, [id_groupe, groupes, adherentFormData.ecole_id, adherentFormData.groupe_id, onInputChange]);

  // Validation de l'email
  useEffect(() => {
    const validateEmail = () => {
      if (!adherentFormData.email.trim()) {
        setEmailError("L'email est obligatoire");
        return false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adherentFormData.email)) {
        setEmailError("Format d'email invalide");
        return false;
      } else {
        setEmailError('');
        return true;
      }
    };

    validateEmail();
  }, [adherentFormData.email]);

  // Générer automatiquement l'email quand le nom et prénom sont remplis
  useEffect(() => {
    if (adherentFormData.nom.trim() && adherentFormData.prenom.trim() && !adherentFormData.email) {
      const generatedEmail = generateRandomEmail(adherentFormData.nom, adherentFormData.prenom);
      onInputChange('email', generatedEmail);
    }
  }, [adherentFormData.nom, adherentFormData.prenom]);

  // Fonction pour regénérer l'email
  const handleRegenerateEmail = () => {
    if (!adherentFormData.nom.trim() || !adherentFormData.prenom.trim()) {
      alert("Veuillez d'abord saisir le nom et le prénom");
      return;
    }
    
    const generatedEmail = generateRandomEmail(adherentFormData.nom, adherentFormData.prenom);
    onInputChange('email', generatedEmail);
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getOneYearMinusOneDayDate = () => {
    const today = new Date();
    const oneYearMinusOneDay = new Date(today);
    oneYearMinusOneDay.setFullYear(today.getFullYear() + 1);
    oneYearMinusOneDay.setDate(oneYearMinusOneDay.getDate() - 1);
    return oneYearMinusOneDay.toISOString().split('T')[0];
  };

  const getMaxBirthDate = () => {
    const today = new Date();
    const minAgeDate = new Date(today);
    minAgeDate.setFullYear(today.getFullYear() - 1); // Au moins 3 ans
    return minAgeDate.toISOString().split('T')[0];
  };

  const getMinBirthDate = () => {
    const today = new Date();
    const maxAgeDate = new Date(today);
    maxAgeDate.setFullYear(today.getFullYear() - 100); // Maximum 100 ans
    return maxAgeDate.toISOString().split('T')[0];
  };

  const getCurrentDateTimeLocal = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // Initialiser la date d'encaissement quand l'assurance est activée
  useEffect(() => {
    if (adherentFormData.hasAssurance && !adherentFormData.date_encasement) {
      onInputChange('date_encasement', getCurrentDateTimeLocal());
    }
  }, [adherentFormData.hasAssurance]);

  // Fonction pour gérer la création d'adhérent avec authentification
  const handleCreateAdherentWithAuth = async () => {
    // Vérifier d'abord la validité de l'email
    const isEmailValid = !emailError && adherentFormData.email.trim() && 
                         /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adherentFormData.email);
    
    if (!isEmailValid || !isFormValid()) {
      // Si l'email n'est pas valide, forcer l'affichage de l'erreur
      if (!adherentFormData.email.trim()) {
        setEmailError("L'email est obligatoire");
      }
      return;
    }

    setLoginError('');
    setLoginLoading(true);
    
    try {
      const loginResponse = await fetch(`${API_BASE_URL}/users/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          email: adherentFormData.email,
          password: adherentFormData.password,
          role: "client"  // AJOUT DU ROLE "client" DANS LE BODY
        })
      });

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        
        // Si l'authentification réussit, informez l'utilisateur
        // et passez à la fonction de création parente
        if (onCreateAdherent) {
          await onCreateAdherent({
            ...adherentFormData,
            loginData // Vous pouvez passer les données de login si nécessaire
          });
        }
      } else {
        // Si l'authentification échoue, on peut quand même créer l'adhérent
        // mais on affiche un avertissement
        setLoginError('Authentification échouée. Vérifiez vos identifiants ou créez un nouveau compte.');
        
        // Demander confirmation à l'utilisateur
        const shouldContinue = window.confirm(
          "L'authentification a échoué. Voulez-vous quand même créer cet adhérent ?"
        );
        
        if (shouldContinue && onCreateAdherent) {
          await onCreateAdherent(adherentFormData);
        }
      }
    } catch (error) {
      console.error('Erreur lors de l\'authentification:', error);
      setLoginError('Erreur de connexion au serveur d\'authentification');
      
      // Demander confirmation à l'utilisateur en cas d'erreur
      const shouldContinue = window.confirm(
        "Impossible de vérifier l'authentification. Voulez-vous quand même créer cet adhérent ?"
      );
      
      if (shouldContinue && onCreateAdherent) {
        await onCreateAdherent(adherentFormData);
      }
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ 
        mb: 3,
        color: '#000000', // Noir
        fontWeight: 'bold'
      }}>
        Étape 2: Créer les adhérents
      </Typography>

      {totalAdherents > 1 && (
        <Paper sx={{ 
          p: 2, 
          mb: 3, 
          backgroundColor: '#d4af37', // Doré
          color: '#000000', // Noir
          border: '1px solid #000000',
          borderRadius: 2
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="subtitle1" fontWeight="bold">
                Adhérent {currentAdherentIndex + 1} sur {totalAdherents}
              </Typography>
              <Typography variant="body2">
                Créez l'adhérent {currentAdherentIndex + 1} selon les informations du pack sélectionné.
              </Typography>
            </Box>
            {onSkipAdherent && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<SkipIcon />}
                onClick={onSkipAdherent}
                sx={{
                  color: '#000000',
                  borderColor: '#000000',
                  '&:hover': {
                    backgroundColor: '#000000',
                    color: '#ffffff',
                    borderColor: '#000000'
                  }
                }}
              >
                Ignorer cet adhérent
              </Button>
            )}
          </Box>
        </Paper>
      )}

      {adherentMessage && (
        <Alert 
          severity={adherentMessage.includes("Erreur") || adherentMessage.includes("erreur") ? "error" : "success"}
          sx={{ 
            mb: 2,
            '& .MuiAlert-icon': {
              color: '#000000'
            },
            backgroundColor: adherentMessage.includes("Erreur") || adherentMessage.includes("erreur") 
              ? '#f8d7da' 
              : '#d1ecf1',
            border: '1px solid',
            borderColor: adherentMessage.includes("Erreur") || adherentMessage.includes("erreur")
              ? '#f5c6cb'
              : '#bee5eb',
            color: '#000000'
          }}
        >
          {adherentMessage}
        </Alert>
      )}

      {loginError && (
        <Alert severity="warning" sx={{ 
          mb: 2,
          '& .MuiAlert-icon': {
            color: '#000000'
          },
          backgroundColor: '#fff3cd',
          border: '1px solid #d4af37',
          color: '#000000'
        }}>
          {loginError}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Nom */}
        <TextField
          label="Nom *"
          value={adherentFormData.nom}
          onChange={(e) => onInputChange('nom', e.target.value)}
          fullWidth
          variant="outlined"
          disabled={adherentLoading || loginLoading}
          error={!adherentFormData.nom.trim()}
          helperText={!adherentFormData.nom.trim() ? "Le nom est obligatoire" : ""}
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
        
        {/* Prénom */}
        <TextField
          label="Prénom *"
          value={adherentFormData.prenom}
          onChange={(e) => onInputChange('prenom', e.target.value)}
          fullWidth
          variant="outlined"
          disabled={adherentLoading || loginLoading}
          error={!adherentFormData.prenom.trim()}
          helperText={!adherentFormData.prenom.trim() ? "Le prénom est obligatoire" : ""}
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
        
        {/* Date de naissance */}
        <TextField
          label="Date de naissance (optionnel)"
          type="date"
          value={adherentFormData.date_naissance || ''}
          onChange={(e) => onInputChange('date_naissance', e.target.value)}
          fullWidth
          variant="outlined"
          disabled={adherentLoading || loginLoading}
          InputLabelProps={{
            shrink: true,
          }}
          inputProps={{
            max: getMaxBirthDate(),
            min: getMinBirthDate()
          }}
          helperText="Date de naissance de l'adhérent"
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
        
        {/* Champ Email avec bouton de régénération */}
        <Box sx={{ position: 'relative' }}>
          <TextField
            label="Email *"
            type="email"
            value={adherentFormData.email}
            onChange={(e) => onInputChange('email', e.target.value)}
            fullWidth
            variant="outlined"
            disabled={adherentLoading || loginLoading}
            error={!!emailError}
            helperText={emailError || "L'email est requis pour l'authentification • Généré automatiquement"}
            placeholder="exemple@email.com"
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
          <Tooltip title="Régénérer l'email">
            <IconButton
              size="small"
              onClick={handleRegenerateEmail}
              disabled={!adherentFormData.nom.trim() || !adherentFormData.prenom.trim()}
              sx={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 1,
                color: '#d4af37',
                '&:hover': {
                  backgroundColor: 'rgba(212, 175, 55, 0.1)',
                  color: '#000000'
                },
                '&.Mui-disabled': {
                  color: '#cccccc'
                }
              }}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
        
        {/* Téléphone principal */}
        <TextField
          label="Téléphone * (8 chiffres)"
          value={adherentFormData.phone}
          onChange={(e) => onPhoneChange(e.target.value, false)}
          fullWidth
          variant="outlined"
          error={!!phoneError || adherentFormData.phone.length !== 8}
          helperText={phoneError || (adherentFormData.phone.length !== 8 ? "8 chiffres requis" : `${adherentFormData.phone.length}/8 chiffres`)}
          inputProps={{ 
            maxLength: 8,
            inputMode: 'numeric',
            pattern: '[0-9]*'
          }}
          disabled={adherentLoading || loginLoading}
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
        
        {/* Deuxième téléphone */}
        <TextField
          label="Deuxième téléphone (optionnel)"
          value={adherentFormData.phone2}
          onChange={(e) => onPhoneChange(e.target.value, true)}
          fullWidth
          variant="outlined"
          error={!!phone2Error || (adherentFormData.phone2 && adherentFormData.phone2.length !== 8)}
          helperText={phone2Error || (adherentFormData.phone2 && adherentFormData.phone2.length !== 8 ? "8 chiffres requis" : `${adherentFormData.phone2.length}/8 chiffres`)}
          inputProps={{ 
            maxLength: 8,
            inputMode: 'numeric',
            pattern: '[0-9]*'
          }}
          disabled={adherentLoading || loginLoading}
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
        
        {/* Mot de passe */}
        <TextField
          label="Mot de passe * (min. 6 caractères)"
          type="password"
          value={adherentFormData.password}
          onChange={(e) => onInputChange('password', e.target.value)}
          fullWidth
          variant="outlined"
          disabled={adherentLoading || loginLoading}
          error={adherentFormData.password.length < 6}
          helperText={adherentFormData.password.length < 6 ? "Minimum 6 caractères requis" : "Minimum 6 caractères"}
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

        {/* Sélection de l'école */}
        <FormControl fullWidth variant="outlined" disabled={adherentLoading || loginLoading || loadingEcoles}>
          <InputLabel sx={{
            color: '#666666',
            '&.Mui-focused': {
              color: '#d4af37'
            }
          }}>
            École *
          </InputLabel>
          <Select
            value={adherentFormData.ecole_id || ''}
            onChange={(e) => onInputChange('ecole_id', e.target.value)}
            label="École *"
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
              }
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
            <MenuItem value="">Sélectionnez une école</MenuItem>
            {ecoles.map(ecole => (
              <MenuItem key={ecole.id} value={ecole.id}>
                {ecole.nom}
              </MenuItem>
            ))}
          </Select>
          {loadingEcoles && (
            <CircularProgress size={20} sx={{ 
              position: 'absolute', 
              right: 30, 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#d4af37'
            }} />
          )}
        </FormControl>

        {/* Sélection du groupe */}
        <FormControl fullWidth variant="outlined" disabled={adherentLoading || loginLoading || !adherentFormData.ecole_id || loadingGroupes}>
          <InputLabel sx={{
            color: '#666666',
            '&.Mui-focused': {
              color: '#d4af37'
            }
          }}>
            Groupe *
          </InputLabel>
          <Select
            value={adherentFormData.groupe_id || ''}
            onChange={(e) => onInputChange('groupe_id', e.target.value)}
            label="Groupe *"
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
              }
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
            <MenuItem value="">Sélectionnez un groupe</MenuItem>
            {groupes.map(groupe => (
              <MenuItem key={groupe.id} value={groupe.id}>
                {groupe.nom}
              </MenuItem>
            ))}
          </Select>
          {loadingGroupes && (
            <CircularProgress size={20} sx={{ 
              position: 'absolute', 
              right: 30, 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#d4af37'
            }} />
          )}
          {!adherentFormData.ecole_id && (
            <Typography variant="caption" sx={{ 
              mt: 0.5, 
              display: 'block',
              color: '#d4af37'
            }}>
              Sélectionnez d'abord une école
            </Typography>
          )}
        </FormControl>

        {/* Section Assurance */}
        <Box sx={{ 
          mt: 2, 
          p: 2, 
          border: '2px solid #d4af37', 
          borderRadius: 2,
          backgroundColor: '#ffffff'
        }}>
          <Typography variant="h6" gutterBottom sx={{ color: '#000000', fontWeight: 'bold' }}>
            Informations d'Assurance
          </Typography>
          
          <FormControlLabel
            control={
              <Checkbox
                checked={adherentFormData.hasAssurance}
                onChange={onHasAssuranceChange}
                disabled={adherentLoading || loginLoading}
                sx={{
                  color: '#d4af37',
                  '&.Mui-checked': {
                    color: '#d4af37',
                  },
                  '&.Mui-disabled': {
                    color: '#cccccc'
                  }
                }}
              />
            }
            label={
              <Typography sx={{ color: '#000000' }}>
                L'adhérent a une assurance
              </Typography>
            }
          />

          {adherentFormData.hasAssurance && (
            <Box sx={{ mt: 2 }}>
              {/* Montant de l'assurance */}
              <TextField
                label="Montant de l'assurance *"
                value={adherentFormData.assurance}
                onChange={(e) => onAssuranceMontantChange(e.target.value)}
                fullWidth
                margin="normal"
                variant="outlined"
                disabled={adherentLoading || loginLoading}
                error={!!assuranceError || !adherentFormData.assurance}
                helperText={assuranceError || (!adherentFormData.assurance ? "Le montant est obligatoire" : "Montant en devise locale")}
                InputProps={{
                  endAdornment: <Typography variant="body2" sx={{ color: '#000000' }}>DT</Typography>
                }}
                placeholder="0.00"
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
              
              {/* Date de début de l'assurance */}
              <TextField
                label="Date de début de l'assurance *"
                type="date"
                value={adherentFormData.date_debut || getTodayDate()}
                onChange={(e) => onInputChange('date_debut', e.target.value)}
                fullWidth
                margin="normal"
                variant="outlined"
                disabled={adherentLoading || loginLoading}
                InputLabelProps={{
                  shrink: true,
                }}
                helperText="Date de début de l'assurance"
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
              
              {/* Date d'expiration/validité de l'assurance */}
              <TextField
                label="Date d'expiration de l'assurance *"
                type="date"
                value={adherentFormData.date_expiration || getOneYearMinusOneDayDate()}
                onChange={(e) => onInputChange('date_expiration', e.target.value)}
                fullWidth
                margin="normal"
                variant="outlined"
                disabled={adherentLoading || loginLoading}
                InputLabelProps={{
                  shrink: true,
                }}
                inputProps={{
                  min: getTodayDate()
                }}
                helperText="Date jusqu'à laquelle l'assurance est valide"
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

              {/* Date d'encaissement */}
              <TextField
                label="Date d'encaissement *"
                type="datetime-local"
                value={adherentFormData.date_encasement || getCurrentDateTimeLocal()}
                InputProps={{
                  readOnly: true,
                }}
                fullWidth
                margin="normal"
                variant="outlined"
                disabled={adherentLoading || loginLoading}
                InputLabelProps={{
                  shrink: true,
                }}
                helperText="Date et heure d'encaissement (définie à l'ouverture de la modale)"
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

              {/* Section paiement d'assurance */}
              <Box sx={{ 
                mt: 3, 
                pt: 2, 
                borderTop: '2px solid #d4af37' 
              }}>
                <Typography variant="subtitle1" gutterBottom sx={{ color: '#000000', fontWeight: 'bold' }}>
                  Informations de Paiement de l'Assurance
                </Typography>

                {/* Type de paiement */}
                <FormControl fullWidth margin="normal" disabled={adherentLoading || loginLoading}>
                  <InputLabel sx={{
                    color: '#666666',
                    '&.Mui-focused': {
                      color: '#d4af37'
                    }
                  }}>
                    Type de paiement (optionnel)
                  </InputLabel>
                  <Select
                    value={typePaiementAssurance}
                    onChange={(e) => onTypePaiementAssuranceChange(e.target.value)}
                    label="Type de paiement (optionnel)"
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
                      }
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
                    <MenuItem value="">Sélectionnez le type de paiement</MenuItem>
                    <MenuItem value="espece">Espèce</MenuItem>
                    <MenuItem value="cheque">Chèque</MenuItem>
                    <MenuItem value="virement">Virement</MenuItem>
                    <MenuItem value="carte">Carte</MenuItem>
                  </Select>
                </FormControl>

                {/* Champs conditionnels pour chèque et virement */}
                {(typePaiementAssurance === 'virement' || typePaiementAssurance === 'cheque') && (
                  <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, mt: 2 }}>
                    <TextField
                      label="Banque (optionnel)"
                      value={banqueAssurance}
                      onChange={(e) => onBanqueAssuranceChange(e.target.value)}
                      fullWidth
                      variant="outlined"
                      disabled={adherentLoading || loginLoading}
                      helperText="Nom de la banque"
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

                    <TextField
                      label="Numéro de compte (optionnel)"
                      value={numeroCompteAssurance}
                      onChange={(e) => onNumeroCompteAssuranceChange(e.target.value)}
                      fullWidth
                      variant="outlined"
                      disabled={adherentLoading || loginLoading}
                      helperText="Numéro de compte bancaire"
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
                  </Box>
                )}

                {/* Détails du paiement */}
                <TextField
                  label="Détails du paiement (optionnel)"
                  value={detailsPaiementAssurance}
                  onChange={(e) => onDetailsPaiementAssuranceChange(e.target.value)}
                  fullWidth
                  multiline
                  rows={3}
                  margin="normal"
                  variant="outlined"
                  disabled={adherentLoading || loginLoading}
                  helperText="Informations supplémentaires sur le paiement"
                  placeholder="Détails supplémentaires concernant le paiement..."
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
              </Box>
            </Box>
          )}
        </Box>

        <Typography variant="caption" sx={{ 
          mt: 2, 
          display: 'block',
          color: '#000000',
          fontWeight: 'bold'
        }}>
          * Champs obligatoires
        </Typography>

        <Alert 
          severity={isFormValid() && !emailError ? "success" : "info"} 
          sx={{ 
            mt: 2,
            '& .MuiAlert-icon': {
              color: '#000000'
            },
            backgroundColor: isFormValid() && !emailError 
              ? '#d1ecf1' 
              : '#e2e3e5',
            border: '1px solid #d4af37',
            color: '#000000'
          }}
        >
          {isFormValid() && !emailError
            ? "Formulaire valide - Vous pouvez créer l'adhérent" 
            : "Remplissez tous les champs obligatoires pour créer un adhérent, ou utilisez le bouton 'Passer à la sélection' pour continuer avec les adhérents existants"
          }
        </Alert>
      </Box>
    </Box>
  );
};

export default CreationAdherent;