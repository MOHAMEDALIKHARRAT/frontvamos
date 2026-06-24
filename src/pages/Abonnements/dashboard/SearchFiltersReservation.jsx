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
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  FilterList as FilterIcon,
  CalendarToday as CalendarIcon,
  DateRange as DateRangeIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  Place as PlaceIcon,
  Payments as PaymentsIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  People as PeopleIcon,
  Subscriptions as SubscriptionsIcon
} from "@mui/icons-material";

const SearchFiltersReservation = ({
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
  filteredReservations,
  onClearFilters,
  onRefresh,
  terrains, // Liste des terrains disponibles
  mainTab,
  onMainTabChange,
  reservationCount = 0,
  abonnementCount = 0,
  sx = {}
}) => {
  const theme = useTheme();
  const [sortAnchorEl, setSortAnchorEl] = useState(null);
  const [selectedTerrain, setSelectedTerrain] = useState("");
  const [selectedStatut, setSelectedStatut] = useState("");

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

  const handleTerrainChange = (event) => {
    setSelectedTerrain(event.target.value);
  };

  const handleStatutChange = (event) => {
    setSelectedStatut(event.target.value);
  };

  const handleClearAllFilters = () => {
    setSelectedTerrain("");
    setSelectedStatut("");
    onClearFilters();
  };

  const sortOptions = [
    { value: "recent", label: "Plus récents", icon: "🆕" },
    { value: "ancien", label: "Plus anciens", icon: "📅" },
    { value: "nom", label: "Par nom client", icon: "👤" },
    { value: "prix", label: "Par prix", icon: "💰" },
    { value: "date", label: "Par date", icon: "📆" },
  ];

  const statutOptions = [
    { value: "", label: "Tous les statuts" },
    { value: "réservé", label: "Réservé" },
    { value: "confirmé", label: "Confirmé" },
    { value: "en attente", label: "En attente" },
    { value: "annulé", label: "Annulé" },
  ];

  const typeOptions = [
    { value: "", label: "Tous les types" },
    { value: "passager", label: "Passager" },
    { value: "groupe", label: "Groupe" },
  ];

  const hasActiveFilters = searchTerm || dateDebut || dateFin || selectedTerrain || selectedStatut || activeTab !== 0;

  return (
    <Paper elevation={0} sx={{
      pt: 3,
      px: 3,
      pb: 0,
      borderRadius: 3,
      background: alpha(theme.palette.secondary.main, 0.03),
      ...sx
    }}>
      <Box sx={{ mt: 1 }}>
        <Grid container spacing={2}>
          {/* Recherche par nom client */}
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              label="Rechercher par nom client"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Entrez le nom d'un client..."
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                }
              }}
            />
          </Grid>

          {/* Filtre par terrain */}
          <Grid item xs={12} md={2}>
            <FormControl fullWidth sx={{ borderRadius: 2 }}>
              <InputLabel>Terrain</InputLabel>
              <Select
                value={selectedTerrain}
                onChange={handleTerrainChange}
                label="Terrain"
                startAdornment={
                  <InputAdornment position="start">
                    <PlaceIcon color="action" />
                  </InputAdornment>
                }
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">Tous les terrains</MenuItem>
                {terrains.map((terrain) => (
                  <MenuItem key={terrain} value={terrain}>
                    {terrain}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Filtre par statut */}
          <Grid item xs={12} md={2}>
            <FormControl fullWidth sx={{ borderRadius: 2 }}>
              <InputLabel>Statut</InputLabel>
              <Select
                value={selectedStatut}
                onChange={handleStatutChange}
                label="Statut"
                startAdornment={
                  <InputAdornment position="start">
                    <CheckCircleIcon color="action" />
                  </InputAdornment>
                }
                sx={{ borderRadius: 2 }}
              >
                {statutOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Date de début */}
          <Grid item xs={12} md={2.5}>
            <TextField
              fullWidth
              label="À partir du"
              type="date"
              value={dateDebut}
              onChange={(e) => setDateDebut(e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                }
              }}
            />
          </Grid>

          {/* Date de fin */}
          <Grid item xs={12} md={2.5}>
            <TextField
              fullWidth
              label="Jusqu'au"
              type="date"
              value={dateFin}
              onChange={(e) => setDateFin(e.target.value)}
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <DateRangeIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                }
              }}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Tabs pour les types de réservations */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{ mt: 3 }}
        indicatorColor="secondary"
        textColor="secondary"
        variant="fullWidth"
      >
        <Tab
          icon={<PaymentsIcon />}
          label="Toutes"
          sx={{ minHeight: 48, fontSize: '0.75rem' }}
        />
        <Tab
          icon={<PersonIcon />}
          label="Passagers"
          sx={{ minHeight: 48, fontSize: '0.75rem' }}
        />
        <Tab
          icon={<GroupIcon />}
          label="Groupes"
          sx={{ minHeight: 48, fontSize: '0.75rem' }}
        />
      </Tabs>

      {/* Onglets Principaux (Réservations / Abonnements) intégrés */}
      <Tabs
        value={mainTab}
        onChange={onMainTabChange}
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
        <Tab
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
        />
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

      {/* Chips des filtres actifs */}
      <Box sx={{ mt: 2, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>

        {searchTerm && (
          <Chip
            label={`Recherche: "${searchTerm}"`}
            color="primary"
            variant="outlined"
            onDelete={() => setSearchTerm("")}
            sx={{ borderRadius: 2 }}
          />
        )}

        {selectedTerrain && (
          <Chip
            label={`Terrain: ${selectedTerrain}`}
            color="info"
            variant="outlined"
            onDelete={() => setSelectedTerrain("")}
            sx={{ borderRadius: 2 }}
          />
        )}

        {selectedStatut && (
          <Chip
            label={`Statut: ${selectedStatut}`}
            color={selectedStatut === "annulé" ? "error" : "success"}
            variant="outlined"
            onDelete={() => setSelectedStatut("")}
            sx={{ borderRadius: 2 }}
          />
        )}

        {dateDebut && (
          <Chip
            label={`Début: ${new Date(dateDebut).toLocaleDateString('fr-FR')}`}
            color="warning"
            variant="outlined"
            onDelete={() => setDateDebut("")}
            sx={{ borderRadius: 2 }}
          />
        )}

        {dateFin && (
          <Chip
            label={`Fin: ${new Date(dateFin).toLocaleDateString('fr-FR')}`}
            color="warning"
            variant="outlined"
            onDelete={() => setDateFin("")}
            sx={{ borderRadius: 2 }}
          />
        )}


      </Box>
    </Paper >
  );
};

export default SearchFiltersReservation;