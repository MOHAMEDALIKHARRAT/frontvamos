import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Button,
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Avatar,
  Tooltip,
  TextField,
  Grid,
  InputAdornment,
  Card,
  Divider,
  Badge
} from '@mui/material';
import {
  Add as AddIcon,
  Category as CategoryIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  Euro as EuroIcon,
  CalendarMonth as CalendarIcon,
  Percent as PercentIcon,
  FitnessCenter as FitnessCenterIcon,
  People as PeopleIcon,
  Receipt as ReceiptIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  EventSeat as EventSeatIcon,
  FilterList as FilterIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon
} from '@mui/icons-material';
import { styled, alpha } from '@mui/material/styles';
import ModalPackCategorie from './ModalPackCategorie';



// Custom Styles avec nouvelle palette
const GradientPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: '16px',
  background: `#fff`,
  boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.1)',
  border: '2px solid #000',
  marginTop: theme.spacing(4),
}));

const AnimatedButton = styled(Button)(({ theme }) => ({
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 25px rgba(0, 0, 0, 0.2)',
  },
}));

const PackCategorie = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    tarifMin: '',
    tarifMax: '',
    durerMois: '',
    nombreActiviter: '',
    nombreSeances: '',
    nombrePersonne: '',
    remise: '',
    prixTtcMin: '',
    prixTtcMax: '',
  });

  // Fetch categories
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/pack_categories`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = response.data.data || [];
      setCategories(data);
      setFilteredCategories(data);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Filter categories
  useEffect(() => {
    let filtered = [...categories];

    if (searchTerm) {
      filtered = filtered.filter((category) =>
        category.nom.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply numeric filters
    if (filters.tarifMin) {
      filtered = filtered.filter(
        (category) => Number(category.tarif) >= Number(filters.tarifMin)
      );
    }
    if (filters.tarifMax) {
      filtered = filtered.filter(
        (category) => Number(category.tarif) <= Number(filters.tarifMax)
      );
    }
    if (filters.durerMois) {
      filtered = filtered.filter(
        (category) => Number(category.durer_mois) === Number(filters.durerMois)
      );
    }
    if (filters.nombreActiviter) {
      filtered = filtered.filter(
        (category) => Number(category.nombre_activiter) === Number(filters.nombreActiviter)
      );
    }
    if (filters.nombreSeances) {
      filtered = filtered.filter(
        (category) => Number(category.nombre_seances) === Number(filters.nombreSeances)
      );
    }
    if (filters.nombrePersonne) {
      filtered = filtered.filter(
        (category) => Number(category.nombre_de_personne) === Number(filters.nombrePersonne)
      );
    }
    if (filters.remise) {
      filtered = filtered.filter(
        (category) => Number(category.remise) === Number(filters.remise)
      );
    }
    if (filters.prixTtcMin) {
      filtered = filtered.filter(
        (category) => Number(category.prix_ttc) >= Number(filters.prixTtcMin)
      );
    }
    if (filters.prixTtcMax) {
      filtered = filtered.filter(
        (category) => Number(category.prix_ttc) <= Number(filters.prixTtcMax)
      );
    }

    setFilteredCategories(filtered);
  }, [searchTerm, filters, categories]);

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Clear filters
  const handleClearFilters = () => {
    setSearchTerm('');
    setFilters({
      tarifMin: '',
      tarifMax: '',
      durerMois: '',
      nombreActiviter: '',
      nombreSeances: '',
      nombrePersonne: '',
      remise: '',
      prixTtcMin: '',
      prixTtcMax: '',
    });
    setFilteredCategories(categories);
  };

  // Open modal for adding or editing
  const handleOpenModal = (category = null) => {
    setEditingCategory(category);
    setModalOpen(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingCategory(null);
  };

  // Handle success after creation/editing
  const handleSuccess = (message) => {
    setSuccess(true);
    setSuccessMessage(message);
    handleCloseModal();
    fetchCategories();
  };

  // Delete a category
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      return;
    }

    try {
      await axios.delete(`${API_BASE_URL}/pack_categories/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setSuccess(true);
      setSuccessMessage('Catégorie supprimée avec succès !');
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    }
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress size={60} sx={{ color: '#d4af37' }} />
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ py: 3 }}>
      {/* Header avec effet décoratif */}
      <Box sx={{
        mb: 4,
        p: 4,
        borderRadius: 3,
        background: 'linear-gradient(135deg, #000000 0%, #1a1a1a 100%)',
        color: 'white',
        border: '2px solid #d4af37',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Effet de brillance */}
        <Box sx={{
          position: 'absolute',
          top: -50,
          right: -50,
          width: 200,
          height: 200,
          background: 'radial-gradient(circle, rgba(212,175,55,0.1) 0%, transparent 70%)',
        }} />

        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'relative',
          zIndex: 1
        }}>
          <Box>
            <Typography variant="h3" sx={{ fontWeight: '800', color: '#d4af37', mb: 1 }}>
              Gestion des Packs
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.8 }}>
              Créez et gérez vos packs d'abonnements
            </Typography>
          </Box>
          <AnimatedButton
            variant="contained"
            onClick={() => handleOpenModal()}
            startIcon={<AddIcon />}
            sx={{
              py: 1.8,
              px: 4,
              borderRadius: 2,
              fontWeight: 'bold',
              fontSize: '1rem',
              bgcolor: '#d4af37',
              color: '#000',
              border: '2px solid #000',
              '&:hover': {
                bgcolor: '#b8941f',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 20px rgba(212,175,55,0.4)'
              }
            }}
          >
            Nouveau Pack
          </AnimatedButton>
        </Box>
      </Box>

      {/* Search and Filters Section */}
      <Card sx={{
        mb: 4,
        borderRadius: 3,
        bgcolor: '#fff',
        border: '2px solid #000',
        overflow: 'hidden'
      }}>
        <Box sx={{
          p: 3,
          bgcolor: '#000',
          color: '#fff',
          borderBottom: '2px solid #d4af37'
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <FilterIcon sx={{ color: '#d4af37' }} />
            <Typography variant="h6" sx={{ fontWeight: '600' }}>
              Recherche et Filtres
            </Typography>
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Rechercher par nom"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Tarif min (DT)"
                type="number"
                name="tarifMin"
                value={filters.tarifMin}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EuroIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Tarif max (DT)"
                type="number"
                name="tarifMax"
                value={filters.tarifMax}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EuroIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Durée (mois)"
                type="number"
                name="durerMois"
                value={filters.durerMois}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Nombre d'activités"
                type="number"
                name="nombreActiviter"
                value={filters.nombreActiviter}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FitnessCenterIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Nombre de séances"
                type="number"
                name="nombreSeances"
                value={filters.nombreSeances}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EventSeatIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Nombre de personnes"
                type="number"
                name="nombrePersonne"
                value={filters.nombrePersonne}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PeopleIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Remise (%)"
                type="number"
                name="remise"
                value={filters.remise}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PercentIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Prix HT min (DT)"
                type="number"
                name="prixTtcMin"
                value={filters.prixTtcMin}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ReceiptIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Prix HT max (DT)"
                type="number"
                name="prixTtcMax"
                value={filters.prixTtcMax}
                onChange={handleFilterChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <ReceiptIcon sx={{ color: '#d4af37' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    '& fieldset': {
                      borderColor: '#000'
                    },
                    '&:hover fieldset': {
                      borderColor: '#d4af37'
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#d4af37'
                    }
                  }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Chip
                  label={`${filteredCategories.length} pack(s) trouvé(s)`}
                  sx={{
                    bgcolor: '#d4af37',
                    color: '#000',
                    fontWeight: '600',
                    borderRadius: 2
                  }}
                />
                <AnimatedButton
                  variant="outlined"
                  onClick={handleClearFilters}
                  startIcon={<ClearIcon />}
                  sx={{
                    borderRadius: 2,
                    borderColor: '#000',
                    color: '#000',
                    fontWeight: '600',
                    '&:hover': {
                      borderColor: '#333',
                      bgcolor: 'rgba(0,0,0,0.05)'
                    }
                  }}
                >
                  Réinitialiser
                </AnimatedButton>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Card>

      {/* Categories Table */}
      <Card sx={{
        borderRadius: 3,
        bgcolor: '#fff',
        border: '2px solid #000',
        overflow: 'hidden'
      }}>
        <Box sx={{
          p: 3,
          bgcolor: '#000',
          color: '#fff',
          borderBottom: '2px solid #d4af37'
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <CategoryIcon sx={{ color: '#d4af37' }} />
              <Typography variant="h6" sx={{ fontWeight: '600' }}>
                Liste des Packs
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<DownloadIcon />}
                sx={{
                  borderColor: '#d4af37',
                  color: '#d4af37',
                  fontWeight: '600',
                  borderRadius: 2
                }}
              >
                Exporter
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={fetchCategories}
                sx={{
                  borderColor: '#000',
                  color: '#000',
                  fontWeight: '600',
                  borderRadius: 2
                }}
              >
                Actualiser
              </Button>
            </Box>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: '#000' }}>
                {[
                  'Nom',
                  'Tarif HT',
                  'Durée',
                  'Activités',
                  'Séances',
                  'Personnes',
                  'Remise',
                  'Prix TTC',
                  'Actions',
                ].map((header) => (
                  <TableCell
                    key={header}
                    sx={{
                      color: '#fff',
                      fontWeight: 'bold',
                      fontSize: '0.95rem',
                      py: 2,
                      borderBottom: '2px solid #d4af37'
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCategories && filteredCategories.length > 0 ? (
                filteredCategories.map((category, index) => (
                  <TableRow
                    key={category.id}
                    hover
                    sx={{
                      '&:last-child td, &:last-child th': { border: 0 },
                      bgcolor: index % 2 === 0 ? '#fff' : 'rgba(0,0,0,0.02)',
                      '&:hover': { bgcolor: 'rgba(212,175,55,0.05)' }
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{
                          width: 40,
                          height: 40,
                          fontSize: 16,
                          bgcolor: '#000',
                          color: '#d4af37',
                          border: '2px solid #d4af37'
                        }}>
                          {category.nom.charAt(0)}
                        </Avatar>
                        <Typography variant="body1" sx={{ color: '#000', fontWeight: '500' }}>
                          {category.nom}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<EuroIcon sx={{ fontSize: 14, color: '#d4af37' }} />}
                        label={`${category.tarif} DT`}
                        sx={{
                          bgcolor: 'rgba(212,175,55,0.1)',
                          color: '#000',
                          border: '1px solid rgba(212,175,55,0.3)',
                          fontWeight: '500'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<CalendarIcon sx={{ fontSize: 14, color: '#000' }} />}
                        label={`${category.durer_mois} mois`}
                        sx={{
                          bgcolor: 'rgba(0,0,0,0.05)',
                          color: '#000',
                          border: '1px solid rgba(0,0,0,0.1)',
                          fontWeight: '500'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<FitnessCenterIcon sx={{ fontSize: 14, color: '#d4af37' }} />}
                        label={`${category.nombre_activiter} activités`}
                        sx={{
                          bgcolor: 'rgba(212,175,55,0.1)',
                          color: '#000',
                          border: '1px solid rgba(212,175,55,0.3)',
                          fontWeight: '500'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<EventSeatIcon sx={{ fontSize: 14, color: '#000' }} />}
                        label={`${category.nombre_seances || 0} séances`}
                        sx={{
                          bgcolor: 'rgba(0,0,0,0.05)',
                          color: '#000',
                          border: '1px solid rgba(0,0,0,0.1)',
                          fontWeight: '500'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<PeopleIcon sx={{ fontSize: 14, color: '#d4af37' }} />}
                        label={`${category.nombre_de_personne} pers.`}
                        sx={{
                          bgcolor: 'rgba(212,175,55,0.1)',
                          color: '#000',
                          border: '1px solid rgba(212,175,55,0.3)',
                          fontWeight: '500'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<PercentIcon sx={{ fontSize: 14, color: '#000' }} />}
                        label={`${category.remise}%`}
                        sx={{
                          bgcolor: 'rgba(0,0,0,0.05)',
                          color: '#000',
                          border: '1px solid rgba(0,0,0,0.1)',
                          fontWeight: '500'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={<ReceiptIcon sx={{ fontSize: 14, color: '#d4af37' }} />}
                        label={`${category.prix_ttc} DT`}
                        sx={{
                          bgcolor: 'rgba(212,175,55,0.2)',
                          color: '#000',
                          fontWeight: '600',
                          border: '2px solid #d4af37'
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {/* <Tooltip title="Modifier">
                          <IconButton
                            onClick={() => handleOpenModal(category)}
                            size="small"
                            sx={{
                              bgcolor: 'rgba(0,0,0,0.05)',
                              color: '#000',
                              border: '1px solid rgba(0,0,0,0.1)',
                              '&:hover': {
                                bgcolor: 'rgba(0,0,0,0.1)',
                                transform: 'scale(1.05)'
                              },
                              transition: 'all 0.2s'
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip> */}
                        <Tooltip title="Supprimer">
                          <IconButton
                            onClick={() => handleDelete(category.id)}
                            size="small"
                            sx={{
                              bgcolor: 'rgba(212,175,55,0.1)',
                              color: '#d4af37',
                              border: '1px solid rgba(212,175,55,0.3)',
                              '&:hover': {
                                bgcolor: 'rgba(212,175,55,0.2)',
                                transform: 'scale(1.05)'
                              },
                              transition: 'all 0.2s'
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <SearchIcon sx={{ fontSize: 60, color: '#d4af37', mb: 2, opacity: 0.7 }} />
                      <Typography variant="body1" sx={{ color: '#666' }}>
                        Aucun pack trouvé
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Modal */}
      <ModalPackCategorie
        open={modalOpen}
        onClose={handleCloseModal}
        category={editingCategory}
        onSuccess={handleSuccess}
        onError={setError}
      />

      {/* Notifications */}
      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity="success"
          onClose={() => setSuccess(false)}
          sx={{
            borderRadius: 2,
            bgcolor: '#d4af37',
            color: '#000',
            fontWeight: '600',
            border: '2px solid #000',
            '& .MuiAlert-icon': {
              color: '#000'
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CheckCircleIcon />
            {successMessage}
          </Box>
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity="error"
          onClose={() => setError(null)}
          sx={{
            borderRadius: 2,
            bgcolor: '#000',
            color: '#fff',
            fontWeight: '600',
            border: '2px solid #d4af37',
            '& .MuiAlert-icon': {
              color: '#d4af37'
            }
          }}
        >
          {error}
        </Alert>
      </Snackbar>

      {/* Note informative */}
      <Box sx={{
        mt: 4,
        p: 3,
        borderRadius: 2,
        bgcolor: 'rgba(212,175,55,0.05)',
        border: '1px solid rgba(212,175,55,0.2)',
        textAlign: 'center'
      }}>
        <Typography variant="body2" sx={{ color: '#666' }}>
          <strong> Conseil :</strong> Les packs permettent de créer des offres groupées pour plusieurs adhérents.
          Utilisez-les pour simplifier la gestion des abonnements familiaux ou de groupe.
        </Typography>
      </Box>
    </Container>
  );
};

export default PackCategorie;