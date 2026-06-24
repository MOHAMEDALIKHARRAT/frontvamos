import React, { useEffect, useState } from 'react';
import {
  Add,
  Search as SearchIcon
} from '@mui/icons-material';
import GolfCourseIcon from '@mui/icons-material/GolfCourse';

import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Paper,
  TextField,
  InputAdornment
} from '@mui/material';
import { useParams } from "react-router-dom";
import { useEcoleData } from './useEcoleData';
import { useBoxModal } from './useBoxModal';
import { useBoxOperations } from './useBoxOperations';
import { useBoxCard } from './BoxCard/useBoxCard';
import { BoxModal } from './BoxModal';
import axios from 'axios';

export default function EcoleRouter() {
  const token = localStorage.getItem('authToken');
  const { idEcole } = useParams();
  const { boxes, coaches, emplacements, adherents, loading, error, setBoxes } = useEcoleData(idEcole);
  const isAutorised = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';

  // State pour le nom de l'école
  const [nomEcole, setNomEcole] = useState('');
  const [loadingEcole, setLoadingEcole] = useState(true);
  const [errorEcole, setErrorEcole] = useState('');
  const [searchQuery, setSearchQuery] = useState('');


  // Use the modal hook
  const {
    openModal,
    modalType,
    currentBox,
    formData,
    setFormData,
    handleAddClick,
    handleEditClick,
    handleCloseModal,
    handleInputChange,
    handleMultiSelectChange
  } = useBoxModal();

  // Use operations hook
  const {
    handleAddSubmit,
    handleEditSubmit,
    handleDelete,
    error: operationError,
    setError
  } = useBoxOperations(idEcole, setBoxes, formData, currentBox, modalType);

  const filteredBoxes = boxes.filter(box => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;

    // Rechercher dans le nom du groupe
    if ((box.nom || '').toLowerCase().includes(term)) {
      return true;
    }

    // Rechercher dans les adhérents du groupe
    if (box.adherents && Array.isArray(box.adherents)) {
      return box.adherents.some(adherent => {
        const nom = (adherent.nom || '').toLowerCase();
        const prenom = (adherent.prenom || '').toLowerCase();
        const nomComplet1 = `${nom} ${prenom}`;
        const nomComplet2 = `${prenom} ${nom}`;
        return nom.includes(term) || prenom.includes(term) || nomComplet1.includes(term) || nomComplet2.includes(term);
      });
    }

    return false;
  });

  // Use card hook
  const { renderBoxCards } = useBoxCard(filteredBoxes, handleEditClick, handleDelete);



  // Requête pour récupérer le nom de l'école
  useEffect(() => {
    const fetchNomEcole = async () => {
      if (!idEcole) return;

      setLoadingEcole(true);
      setErrorEcole('');
      try {
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.get(`${API_BASE_URL}/ecole/${idEcole} `, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data && response.data.nom) {
          const nom = response.data.nom;
          setNomEcole(nom);
        } else {
          setErrorEcole('École non trouvée');
        }
      } catch (error) {
        console.error('Erreur lors du chargement du nom de l\'école:', error);
        setErrorEcole('Erreur lors du chargement du nom de l\'école');
      } finally {
        setLoadingEcole(false);
      }
    };

    fetchNomEcole();
  }, [idEcole]);

  const handleSubmit = async (e) => {
    const success = modalType === 'edit'
      ? await handleEditSubmit(e)
      : await handleAddSubmit(e);

    if (success) {
      handleCloseModal();
    }
  };

  // Gestion des états de chargement combinés
  const isLoading = loading || loadingEcole;
  const hasError = error || operationError || errorEcole;

  if (isLoading) return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #0f0f11 0%, #1e1e24 100%)',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Box textAlign="center">
        <CircularProgress
          sx={{
            color: '#d4af37', // Doré
            mb: 2,
            '& .MuiCircularProgress-circle': {
              filter: 'drop-shadow(0 0 4px rgba(212, 175, 55, 0.8))'
            }
          }}
        />
        <Typography variant="h6" sx={{
          color: '#ffffff', // Blanc
          textShadow: '2px 2px 8px rgba(0,0,0,0.8)',
          fontWeight: 'bold'
        }}>
          Chargement de l'école...
        </Typography>
      </Box>
    </Box>
  );

  if (hasError) return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #0f0f11 0%, #1e1e24 100%)',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        p: 3,
      }}
    >
      <Alert
        severity="error"
        sx={{
          maxWidth: 500,
          backgroundColor: '#ffffff', // Blanc
          backdropFilter: 'blur(10px)',
          border: '2px solid #d4af37', // Bordure dorée
          boxShadow: '0 8px 32px rgba(212, 175, 55, 0.3)',
          '& .MuiAlert-icon': {
            color: '#d4af37' // Icône dorée
          }
        }}
      >
        {error || operationError || errorEcole}
      </Alert>
    </Box>
  );

  return (
    <Box
      sx={{
        background: 'linear-gradient(135deg, #0f0f11 0%, #1e1e24 100%)',
        minHeight: '100vh',
        position: 'relative',
      }}
    >
      {/* Content Container */}
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          minHeight: '100vh',
          backdropFilter: 'blur(2px)',
          p: 3
        }}
      >
        {/* Main Content with Glass Effect */}
        <Paper
          elevation={0}
          sx={{
            backgroundColor: 'rgba(255, 255, 255, 0.85)', // Blanc plus opaque
            backdropFilter: 'blur(20px)',
            borderRadius: 4,
            p: 4,
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
            border: '2px solid #d4af37', // Bordure dorée
            minHeight: 'calc(100vh - 48px)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              right: 0,
              width: '100px',
              height: '100px',
              background: 'radial-gradient(circle, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0) 70%)',
              borderRadius: '50%',
              transform: 'translate(50%, -50%)'
            },
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '150px',
              height: '150px',
              background: 'radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, rgba(212, 175, 55, 0) 70%)',
              borderRadius: '50%',
              transform: 'translate(-50%, 50%)'
            }
          }}
        >
          {/* Header avec nom de l'école et bouton */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={4}
            sx={{
              flexDirection: { xs: 'column', md: 'row' },
              gap: { xs: 2, md: 0 }
            }}
          >
            <Box>
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  color: '#d4af37', // Doré
                  fontWeight: 'bold',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
                  textAlign: { xs: 'center', md: 'left' },
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: -10,
                    left: 0,
                    width: '60px',
                    height: '3px',
                    backgroundColor: '#000000', // Noir
                    borderRadius: '2px'
                  }
                }}
              >
                <GolfCourseIcon fontSize="large" sx={{ color: '#d4af37' }} />
                {nomEcole}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: '#000000', // Noir
                  textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
                  textAlign: { xs: 'center', md: 'left' },
                  mt: 3,
                  fontWeight: '500'
                }}
              >
                Groupes de l'école
              </Typography>
            </Box>

            {isAutorised && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleAddClick}
                sx={{
                  borderRadius: '25px',
                  textTransform: 'none',
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 'bold',
                  backgroundColor: '#d4af37', // Doré
                  color: '#000000', // Noir
                  border: '2px solid #000000', // Bordure noire
                  boxShadow: '0 4px 15px rgba(212, 175, 55, 0.5)',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 20px rgba(212, 175, 55, 0.7)',
                    backgroundColor: '#b8941f', // Doré plus foncé
                    borderColor: '#000000'
                  },
                  transition: 'all 0.3s ease',
                  '& .MuiButton-startIcon': {
                    color: '#000000' // Icône noire
                  }
                }}
              >
                Nouveau groupe
              </Button>
            )}
          </Box>

          {/* Statistiques rapides et barre de recherche */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={4}
            sx={{
              flexDirection: { xs: 'column', md: 'row' },
              gap: { xs: 2, md: 0 }
            }}
          >
            <Box
              display="flex"
              gap={2}
              sx={{
                flexWrap: 'wrap',
                justifyContent: { xs: 'center', md: 'flex-start' }
              }}
            >
              <Paper
                elevation={2}
                sx={{
                  p: 2,
                  minWidth: 120,
                  textAlign: 'center',
                  backgroundColor: '#ffffff', // Blanc
                  border: '2px solid #d4af37', // Bordure dorée
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(212, 175, 55, 0.2)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 20px rgba(212, 175, 55, 0.3)',
                    borderColor: '#b8941f'
                  }
                }}
              >
                <Typography variant="h6" sx={{
                  color: '#000000', // Noir
                  fontWeight: 'bold',
                  mb: 0.5
                }}>
                  {filteredBoxes.length}
                </Typography>
                <Typography variant="body2" sx={{
                  color: '#666666', // Gris foncé
                  fontWeight: '500'
                }}>
                  Groupes
                </Typography>
              </Paper>
              <Paper
                elevation={2}
                sx={{
                  p: 2,
                  minWidth: 120,
                  textAlign: 'center',
                  backgroundColor: '#ffffff', // Blanc
                  border: '2px solid #000000', // Bordure noire
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
                    borderColor: '#333333'
                  }
                }}
              >
                <Typography variant="h6" sx={{
                  color: '#000000', // Noir
                  fontWeight: 'bold',
                  mb: 0.5
                }}>
                  {coaches.length}
                </Typography>
                <Typography variant="body2" sx={{
                  color: '#666666', // Gris foncé
                  fontWeight: '500'
                }}>
                  Coachs
                </Typography>
              </Paper>
            </Box>

            <TextField
              placeholder="Rechercher un groupe..."
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                minWidth: { xs: '100%', md: '300px' },
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                  '& fieldset': {
                    borderColor: '#d4af37',
                    borderWidth: '2px',
                  },
                  '&:hover fieldset': {
                    borderColor: '#b8941f',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#000000',
                    borderWidth: '2px',
                  },
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#d4af37' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {/* Boxes Grid */}
          <Grid container spacing={3}>
            {renderBoxCards()}
          </Grid>

          {/* Message si aucun groupe */}
          {boxes.length === 0 && (
            <Box
              textAlign="center"
              py={8}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.9)', // Blanc très légèrement transparent
                borderRadius: 3,
                mt: 2,
                border: '2px dashed #d4af37', // Bordure dorée en pointillés
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <GolfCourseIcon sx={{
                fontSize: 64,
                color: '#d4af37', // Doré
                mb: 2,
                filter: 'drop-shadow(0 4px 6px rgba(212, 175, 55, 0.3))'
              }} />
              <Typography variant="h6" sx={{
                color: '#000000', // Noir
                fontWeight: 'bold',
                mb: 1
              }}>
                Aucun groupe créé pour le moment
              </Typography>
              <Typography variant="body1" sx={{
                color: '#666666', // Gris foncé
                maxWidth: '400px',
                mx: 'auto'
              }}>
                Commencez par créer votre premier groupe en cliquant sur "Nouveau groupe"
              </Typography>
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '200px',
                  height: '200px',
                  background: 'radial-gradient(circle, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0) 70%)',
                  borderRadius: '50%',
                  zIndex: 0
                }}
              />
            </Box>
          )}
        </Paper>
      </Box>

      {/* Modal */}
      <BoxModal
        open={openModal}
        type={modalType}
        formData={formData}
        coaches={coaches}
        emplacements={emplacements}
        adherents={adherents}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        onInputChange={handleInputChange}
        onMultiSelectChange={handleMultiSelectChange}
      />
    </Box>
  );
}