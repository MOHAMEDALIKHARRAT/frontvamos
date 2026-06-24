import React, { useState } from "react";
import {
  Paper,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Button,
  Tabs,
  Tab,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Chip,
  alpha,
  useTheme,
  Grid,
  IconButton,
  Badge
} from "@mui/material";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  CalendarToday as CalendarIcon,
  DateRange as DateRangeIcon,
  Refresh as RefreshIcon,
  Receipt as ReceiptIcon,
  Group as GroupIcon,
  AccessTime as AccessTimeIcon,
  Sort as SortIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  TrendingDown as TrendingDownIcon,
  TrendingUp as TrendingUpIcon,
  Person as PersonIcon,
  People as PeopleIcon,
  Subscriptions as SubscriptionsIcon
} from "@mui/icons-material";

const SearchFilters = ({
  searchTerm,
  setSearchTerm,
  dateDebut,
  setDateDebut,
  dateFin,
  setDateFin,
  activeTab,
  setActiveTab,
  sortBy,
  setSortBy,
  filteredAbonnements,
  onClearFilters,
  onRefresh,
  mainTab,
  onMainTabChange,
  reservationCount = 0,
  abonnementCount = 0,
  sx = {}
}) => {
  const theme = useTheme();
  const [sortAnchorEl, setSortAnchorEl] = useState(null);

  const handleSortOpen = (event) => {
    setSortAnchorEl(event.currentTarget);
  };

  const handleSortClose = () => {
    setSortAnchorEl(null);
  };

  const handleSortSelect = (sortType) => {
    setSortBy(sortType);
    handleSortClose();
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const sortOptions = [
    { value: "recent", label: "Plus récents", icon: <TrendingUpIcon /> },
    { value: "ancien", label: "Plus anciens", icon: <TrendingDownIcon /> },
    { value: "nom", label: "Par nom", icon: <PersonIcon /> },
    { value: "prix", label: "Par prix", icon: <ReceiptIcon /> },
  ];

  const hasActiveFilters = searchTerm || dateDebut || dateFin || activeTab !== 0;
  const hasAdvancedFilters = searchTerm || dateDebut || dateFin;

  // Fonction pour obtenir le label du tri
  const getSortLabel = () => {
    const option = sortOptions.find(opt => opt.value === sortBy);
    return option ? option.label : "Trier";
  };

  return (
    <Paper
      elevation={0}
      sx={{
        pt: 4,
        px: 4,
        pb: 0,
        borderRadius: 3,
        background: '#fff',
        position: 'relative',
        overflow: 'hidden',
        ...sx
      }}
    >
      {/* Effet décoratif */}
      <Box sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 4,
        background: 'linear-gradient(90deg, #d4af37 0%, #000 100%)',
      }} />

      <Box sx={{ mt: 1 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Rechercher par nom d'adhérent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nom, prénom..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#d4af37' }} />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onClick={() => setSearchTerm("")}
                      sx={{ color: '#666' }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                )
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  borderColor: '#000',
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#d4af37',
                  }
                },
                "& .MuiInputLabel-root": {
                  color: '#000',
                  '&.Mui-focused': {
                    color: '#d4af37',
                  }
                }
              }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="À partir du"
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              InputLabelProps={{
                shrink: true,
                sx: { color: '#000' }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarIcon sx={{ color: '#d4af37' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  borderColor: '#000',
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#d4af37',
                  }
                },
                "& .MuiInputLabel-root": {
                  color: '#000',
                  '&.Mui-focused': {
                    color: '#d4af37',
                  }
                }
              }}
            />
          </Grid>

          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Jusqu'au"
              type="date"
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
              InputLabelProps={{
                shrink: true,
                sx: { color: '#000' }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <DateRangeIcon sx={{ color: '#d4af37' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  borderColor: '#000',
                  '&:hover fieldset': {
                    borderColor: '#d4af37',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#d4af37',
                  }
                },
                "& .MuiInputLabel-root": {
                  color: '#000',
                  '&.Mui-focused': {
                    color: '#d4af37',
                  }
                }
              }}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Tabs avec style personnalisé */}
      <Paper
        elevation={0}
        sx={{
          mt: 4,
          borderRadius: 2,
          bgcolor: '#f5f5f5',
          border: '1px solid rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}
      >
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          sx={{
            '& .MuiTabs-indicator': {
              backgroundColor: '#d4af37',
              height: 3
            },
            '& .MuiTab-root': {
              color: '#000',
              fontWeight: 500,
              minHeight: 48,
              '&.Mui-selected': {
                color: '#d4af37',
                fontWeight: 600,
                backgroundColor: 'rgba(212,175,55,0.05)'
              },
              '&:hover': {
                backgroundColor: 'rgba(212,175,55,0.1)'
              }
            }
          }}
          variant="fullWidth"
        >
          <Tab
            icon={<ReceiptIcon />}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Tous</span>
              </Box>
            }
          />
          <Tab
            icon={<GroupIcon />}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Actifs</span>
              </Box>
            }
          />
          <Tab
            icon={<AccessTimeIcon />}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span>Expirés</span>
              </Box>
            }
          />
        </Tabs>
      </Paper>

      {/* Onglets Principaux (Réservations / Abonnements) intégrés */}
      <Tabs
        value={mainTab}
        // onChange={onMainTabChange}
        sx={{
          mt: 2,
          borderBottom: '1px solid rgba(0,0,0,0.1)',
          '& .MuiTabs-indicator': {
            backgroundColor: '#d4af37',
            height: 3
          },
          '& .MuiTab-root': {
            color: '#000',
            fontWeight: 600,
            fontSize: '0.85rem',
            minHeight: 48,
            '&.Mui-selected': {
              color: '#d4af37',
              backgroundColor: 'rgba(212,175,55,0.05)'
            },
            '&:hover': {
              backgroundColor: 'rgba(212,175,55,0.1)'
            }
          }
        }}
        variant="fullWidth"
      >
        {/* <Tab
          icon={<PeopleIcon sx={{ fontSize: 20 }} />}
          iconPosition="start"
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <span>Réservations</span>
              <Chip
                label={reservationCount}
                size="small"
                sx={{
                  bgcolor: mainTab === 0 ? '#000' : '#eee',
                  color: mainTab === 0 ? '#fff' : '#666',
                  fontWeight: '700',
                  height: 20,
                  fontSize: '0.7rem'
                }}
              />
            </Box>
          }
        /> */}
        <Tab
          icon={<SubscriptionsIcon sx={{ fontSize: 20 }} />}
          iconPosition="start"
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <span>Abonnements</span>
              <Chip
                label={abonnementCount}
                size="small"
                sx={{
                  bgcolor: mainTab === 1 ? '#d4af37' : '#eee',
                  color: mainTab === 1 ? '#000' : '#666',
                  fontWeight: '700',
                  height: 20,
                  fontSize: '0.7rem'
                }}
              />
            </Box>
          }
        />
      </Tabs>

      {/* Résumé des filtres */}
      <Box sx={{
        mt: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>

          {hasAdvancedFilters && (
            <Typography variant="caption" sx={{ color: '#666', fontStyle: 'italic' }}>
              Résultats filtrés
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {searchTerm && (
            <Chip
              label={`Recherche: "${searchTerm}"`}
              onDelete={() => setSearchTerm("")}
              deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: 2,
                bgcolor: 'rgba(212,175,55,0.1)',
                color: '#000',
                border: '1px solid rgba(212,175,55,0.3)',
                fontWeight: 500,
                '& .MuiChip-deleteIcon': {
                  color: '#666',
                  '&:hover': {
                    color: '#d4af37'
                  }
                }
              }}
            />
          )}

          {dateDebut && (
            <Chip
              label={`Début: ${new Date(dateDebut).toLocaleDateString('fr-FR')}`}
              onDelete={() => setDateDebut("")}
              deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: 2,
                bgcolor: 'rgba(0,0,0,0.05)',
                color: '#000',
                border: '1px solid rgba(0,0,0,0.1)',
                fontWeight: 500,
                '& .MuiChip-deleteIcon': {
                  color: '#666',
                  '&:hover': {
                    color: '#000'
                  }
                }
              }}
            />
          )}

          {dateFin && (
            <Chip
              label={`Fin: ${new Date(dateFin).toLocaleDateString('fr-FR')}`}
              onDelete={() => setDateFin("")}
              deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
              sx={{
                borderRadius: 2,
                bgcolor: 'rgba(0,0,0,0.05)',
                color: '#000',
                border: '1px solid rgba(0,0,0,0.1)',
                fontWeight: 500,
                '& .MuiChip-deleteIcon': {
                  color: '#666',
                  '&:hover': {
                    color: '#000'
                  }
                }
              }}
            />
          )}


        </Box>
      </Box>

      {/* Indicateur de filtrage advanced */}
      {hasAdvancedFilters && (
        <Box sx={{
          mt: 2,
          p: 1.5,
          borderRadius: 2,
          bgcolor: 'rgba(212,175,55,0.05)',
          border: '1px solid rgba(212,175,55,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 1
        }}>
          <FilterIcon sx={{ fontSize: 16, color: '#d4af37' }} />
          <Typography variant="caption" sx={{ color: '#666' }}>
            <strong>Filtrage actif</strong> • Modifiez les filtres pour affiner vos résultats
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default SearchFilters;