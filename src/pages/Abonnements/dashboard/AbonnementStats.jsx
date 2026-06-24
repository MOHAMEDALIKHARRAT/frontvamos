import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  TextField,
  Button,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  IconButton,
  Chip,
  alpha
} from "@mui/material";
import {
  Receipt as ReceiptIcon,
  Group as GroupIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarIcon,
  EventSeat as ReservationIcon,
  TrendingDown as ExpenseTotalIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Payment as PaymentIcon,
  AccountBalance as BankIcon,
  CreditCard as CreditCardIcon,
  SwapHoriz as TransferIcon,
  Add as AddIcon,
  AccountBalanceWallet as AvanceIcon,
  TrendingUp as TrendingUpIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  CheckCircle as CheckCircleIcon
} from "@mui/icons-material";


const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const AbonnementStats = ({ abonnements, handleOpenDepensesDialog }) => {
  const token = localStorage.getItem('authToken');
  const [reservations, setReservations] = useState([]);
  const [depenses, setDepenses] = useState([]);
  const [depensesTotal, setDepensesTotal] = useState(0);
  const [versementsStats, setVersementsStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // États pour le filtrage
  const [filterType, setFilterType] = useState("today");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showFilters, setShowFilters] = useState(false);

  

  // Fonction pour récupérer les statistiques de versements
  const fetchVersementsStats = async () => {
    try {
      let url = `${API_BASE_URL}/versements/stats?filterType=${filterType}`;

      if (filterType === 'month' && selectedMonth && selectedYear) {
        url += `&month=${selectedMonth}&year=${selectedYear}`;
      } else if (filterType === 'year' && selectedYear) {
        url += `&year=${selectedYear}`;
      } else if (filterType === 'custom' && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }

      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data.data || {};
    } catch (err) {
      console.error('Erreur lors du chargement des statistiques de versements:', err);
      return {};
    }
  };

  // Fonction pour convertir le format de date
  const parseReservationDate = (dateString) => {
    if (!dateString) return new Date();

    const datePart = dateString.split(' ')[1];
    const [day, month, year] = datePart.split('/');
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  };

  // Fonction pour formater les dates pour les requêtes
  const formatDateForQuery = (dateString) => {
    return dateString;
  };

  // Fonction pour construire les paramètres de requête
  const buildQueryParams = () => {
    const params = {};

    if (filterType === "today") {
      const today = new Date().toISOString().split('T')[0];
      params.start_date = formatDateForQuery(today);
    }
    else if (filterType === "month" && selectedMonth) {
      const monthStart = new Date(selectedYear, parseInt(selectedMonth) - 1, 1);
      const monthEnd = new Date(selectedYear, parseInt(selectedMonth), 0);
      params.start_date = formatDateForQuery(monthStart.toISOString().split('T')[0]);
      params.end_date = formatDateForQuery(monthEnd.toISOString().split('T')[0]);
    }
    else if (filterType === "year") {
      const yearStart = new Date(selectedYear, 0, 1);
      const yearEnd = new Date(selectedYear, 11, 31);
      params.start_date = formatDateForQuery(yearStart.toISOString().split('T')[0]);
      params.end_date = formatDateForQuery(yearEnd.toISOString().split('T')[0]);
    }
    else if (filterType === "custom" && startDate && endDate) {
      params.start_date = formatDateForQuery(startDate);
      params.end_date = formatDateForQuery(endDate);
    }

    return params;
  };

  // Charger les données avec filtrage
  const fetchData = async () => {
    try {
      setLoading(true);
      const queryParams = buildQueryParams();

      const [
        reservationsResponse,
        depensesResponse,
        depensesTotalResponse,
        versementsStatsResponse
      ] = await Promise.all([
        axios.get(`${API_BASE_URL}/reservation/res`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        axios.get(`${API_BASE_URL}/depenses`, {
          params: queryParams,
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        axios.get(`${API_BASE_URL}/depenses/total`, {
          params: queryParams,
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        fetchVersementsStats()
      ]);

      setReservations(reservationsResponse.data);
      setDepenses(depensesResponse.data);
      setDepensesTotal(depensesTotalResponse.data.total_depenses || 0);
      setVersementsStats(versementsStatsResponse.parTypePaiement || {});
      setError(null);

    } catch (err) {
      setError(err.response?.data?.message || err.message || "Erreur de chargement des données");
      setReservations([]);
      setDepenses([]);
      setDepensesTotal(0);
      setVersementsStats({});
    } finally {
      setLoading(false);
    }
  };

  // Recharger les données quand les filtres changent
  useEffect(() => {
    fetchData();
  }, [filterType, startDate, endDate, selectedMonth, selectedYear]);

  // Fonction appelée quand une dépense est ajoutée
  const handleDepenseAdded = () => {
    setSuccessMessage("Dépense enregistrée avec succès!");
    fetchData();
  };

  // Fonction pour filtrer les données par date
  const filterByDate = (data, dateField) => {
    if (filterType === "all") return data;

    const now = new Date();

    if (filterType === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return data.filter(item => {
        let itemDate;
        if (dateField === 'jour') {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = new Date(item[dateField]);
        }
        itemDate.setHours(0, 0, 0, 0);
        return itemDate.getTime() === today.getTime();
      });
    }

    if (filterType === "month") {
      if (!selectedMonth) return data;
      const monthStart = new Date(selectedYear, parseInt(selectedMonth) - 1, 1);
      const monthEnd = new Date(selectedYear, parseInt(selectedMonth), 0);
      monthEnd.setHours(23, 59, 59, 999);

      return data.filter(item => {
        let itemDate;
        if (dateField === 'jour') {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = new Date(item[dateField]);
        }
        return itemDate >= monthStart && itemDate <= monthEnd;
      });
    }

    if (filterType === "year") {
      const yearStart = new Date(selectedYear, 0, 1);
      const yearEnd = new Date(selectedYear, 11, 31);
      yearEnd.setHours(23, 59, 59, 999);

      return data.filter(item => {
        let itemDate;
        if (dateField === 'jour') {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = new Date(item[dateField]);
        }
        return itemDate >= yearStart && itemDate <= yearEnd;
      });
    }

    if (filterType === "custom" && startDate && endDate) {
      const customStart = new Date(startDate);
      customStart.setDate(customStart.getDate() - 1);
      const customEnd = new Date(endDate);
      customEnd.setHours(23, 59, 59, 999);

      return data.filter(item => {
        let itemDate;
        if (dateField === 'jour') {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = new Date(item[dateField]);
        }
        return itemDate >= customStart && itemDate <= customEnd;
      });
    }

    return data;
  };

  // Filtrer les abonnements
  const filteredAbonnements = filterByDate(abonnements, 'updated_at');

  // Filtrer les réservations
  const filteredReservations = filterByDate(reservations, 'updated_at');

  // Filtrer les dépenses
  const filteredDepenses = filterByDate(depenses, 'created_at');

  // Filtrer les abonnements actifs et expirés
  const abonnementsActifs = filteredAbonnements.filter(a => new Date(a.date_fin) >= new Date());
  const abonnementsExpires = filteredAbonnements.filter(a => new Date(a.date_fin) < new Date());

  // Calculer les chiffres d'affaires par type de paiement
  const calculatePaymentStats = (data) => {
    const stats = {
      espece: { total: 0, count: 0 },
      cheque: { total: 0, count: 0 },
      TPE: { total: 0, count: 0 },
      virement: { total: 0, count: 0 }
    };

    data.forEach(item => {
      const type = item.type_paiement;
      const amount = Number(item.prixTotal) || Number(item.prix_ttc) || 0;

      if (stats[type]) {
        stats[type].total += amount;
        stats[type].count += 1;
      }
    });

    return stats;
  };

  // Statistiques de paiement pour les réservations
  const reservationPaymentStats = calculatePaymentStats(
    filteredReservations.filter(r => r.type !== "groupe")
  );

  // Statistiques de paiement pour les abonnements
  const abonnementPaymentStats = calculatePaymentStats(filteredAbonnements);

  // Statistiques de paiement combinées
  const totalPaymentStats = {
    espece: {
      total: versementsStats.espece?.total || 0,
      count: versementsStats.espece?.count || 0
    },
    cheque: {
      total: versementsStats.cheque?.total || 0,
      count: versementsStats.cheque?.count || 0
    },
    carte: {
      total: versementsStats.carte?.total || 0,
      count: versementsStats.carte?.count || 0
    },
    virement: {
      total: versementsStats.virement?.total || 0,
      count: versementsStats.virement?.count || 0
    }
  };

  // Calculer les chiffres d'affaires totaux
  const caAbonnements = filteredAbonnements.reduce((sum, a) => Number(sum) + (Number(a.prix_ttc) || 0), 0);
  const caAbonnementsActifs = abonnementsActifs.reduce((sum, a) => Number(sum) + (Number(a.prix_ttc) || 0), 0);
  const caAbonnementsExpires = abonnementsExpires.reduce((sum, a) => Number(sum) + (Number(a.prix_ttc) || 0), 0);

  // Calculer la somme des avances
  const totalAvancesAbonnements = filteredAbonnements.reduce((sum, a) => {
    const avance = Number(a.avance_paiement) || 0;
    return sum + avance;
  }, 0);

  const totalAvancesReservations = filteredReservations
    .filter(r => r.type !== "groupe")
    .reduce((sum, r) => sum + (Number(r.avance) || 0), 0);

  const totalAvances = totalAvancesAbonnements + totalAvancesReservations;

  // Calculer le chiffre d'affaires total des réservations
  const caReservations = filteredReservations
    .filter(r => r.type !== "groupe")
    .reduce((sum, r) => Number(sum) + (Number(r.prixTotal) || 0), 0);

  // Chiffre d'affaires total
  const caTotal = caAbonnements + caReservations;

  // Bénéfice net
  const beneficeNet = totalAvances - depensesTotal;

  // Statistiques principales avec couleurs personnalisées
  const mainStats = [
    {
      title: "Réservations Passagers",
      value: filteredReservations.filter(r => r.type !== "groupe").length,
      icon: <ReservationIcon />,
      color: "#000000",
      secondaryColor: "#1a1a1a",
      description: `CA: ${caReservations.toFixed(2)} dt`,
      trend: caReservations > 0 ? "up" : "neutral"
    },
    {
      title: "Total Abonnements",
      value: filteredAbonnements.length,
      icon: <ReceiptIcon />,
      color: "#d4af37",
      secondaryColor: "#b8941f",
      description: `CA: ${caAbonnements.toFixed(2)} dt`,
      trend: caAbonnements > 0 ? "up" : "neutral"
    },
    {
      title: "Abonnements Actifs",
      value: abonnementsActifs.length,
      icon: <GroupIcon />,
      color: "#000000",
      secondaryColor: "#333333",
      description: `CA: ${caAbonnementsActifs.toFixed(2)} dt`,
      trend: "up"
    },
    {
      title: "Chiffre d'Affaires Total",
      value: `${caTotal.toFixed(2)} dt`,
      icon: <AttachMoneyIcon />,
      color: "#d4af37",
      secondaryColor: "#b8941f",
      description: `Abonnements + Réservations`,
      trend: caTotal > 0 ? "up" : "neutral"
    },
    {
      title: "Abonnements Expirés",
      value: abonnementsExpires.length,
      icon: <CalendarIcon />,
      color: "#000000",
      secondaryColor: "#333333",
      description: `CA: ${caAbonnementsExpires.toFixed(2)} dt`,
      trend: "neutral"
    },
    {
      title: "Total Dépenses",
      value: `${depensesTotal.toFixed(2)} dt`,
      icon: <ExpenseTotalIcon />,
      color: depensesTotal > 0 ? "#d4af37" : "#000000",
      secondaryColor: depensesTotal > 0 ? "#b8941f" : "#1a1a1a",
      description: `${filteredDepenses.length} dépenses`,
      trend: "down"
    },
    {
      title: "Bénéfice Net",
      value: `${beneficeNet.toFixed(2)} dt`,
      icon: <TrendingUpIcon />,
      color: beneficeNet >= 0 ? "#000000" : "#d4af37",
      secondaryColor: beneficeNet >= 0 ? "#1a1a1a" : "#b8941f",
      description: `Avances - Dépenses`,
      trend: beneficeNet >= 0 ? "up" : "down"
    },
    {
      title: "Total Avances",
      value: `${totalAvances.toFixed(2)} dt`,
      icon: <AvanceIcon />,
      color: "#d4af37",
      secondaryColor: "#b8941f",
      description: `Abonnements + Réservations`,
      trend: totalAvances > 0 ? "up" : "neutral"
    }
  ];

  // Statistiques de paiement
  const paymentStats = [
    {
      title: "Total Espèces",
      value: `${totalPaymentStats.espece.total.toFixed(2)} dt`,
      icon: <PaymentIcon />,
      color: "#000000",
      secondaryColor: "#1a1a1a",
      description: `${totalPaymentStats.espece.count} versements`,
      trend: "up"
    },
    {
      title: "Total Chèques",
      value: `${totalPaymentStats.cheque.total.toFixed(2)} dt`,
      icon: <BankIcon />,
      color: "#d4af37",
      secondaryColor: "#b8941f",
      description: `${totalPaymentStats.cheque.count} versements`,
      trend: "up"
    },
    {
      title: "Total Carte",
      value: `${totalPaymentStats.carte.total.toFixed(2)} dt`,
      icon: <CreditCardIcon />,
      color: "#000000",
      secondaryColor: "#1a1a1a",
      description: `${totalPaymentStats.carte.count} versements`,
      trend: "up"
    },
    {
      title: "Total Virements",
      value: `${totalPaymentStats.virement.total.toFixed(2)} dt`,
      icon: <TransferIcon />,
      color: "#d4af37",
      secondaryColor: "#b8941f",
      description: `${totalPaymentStats.virement.count} versements`,
      trend: "up"
    }
  ];

  const handleFilterTypeChange = (event, newFilterType) => {
    if (newFilterType !== null) {
      setFilterType(newFilterType);
    }
  };


  const handleCloseSnackbar = () => {
    setSuccessMessage("");
  };

  // Générer les options pour les mois et années
  const months = [
    { value: "1", label: "Janvier" },
    { value: "2", label: "Février" },
    { value: "3", label: "Mars" },
    { value: "4", label: "Avril" },
    { value: "5", label: "Mai" },
    { value: "6", label: "Juin" },
    { value: "7", label: "Juillet" },
    { value: "8", label: "Août" },
    { value: "9", label: "Septembre" },
    { value: "10", label: "Octobre" },
    { value: "11", label: "Novembre" },
    { value: "12", label: "Décembre" }
  ];

  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);

  // Fonction pour obtenir l'icône de tendance
  const getTrendIcon = (trend) => {
    switch (trend) {
      case "up":
        return <ArrowUpwardIcon sx={{ fontSize: 12, color: "#000" }} />;
      case "down":
        return <ArrowDownwardIcon sx={{ fontSize: 12, color: "#d4af37" }} />;
      default:
        return null;
    }
  };

  return (
    <>
      {loading && (
        <Box display="flex" justifyContent="center" my={3}>
          <CircularProgress sx={{ color: "#d4af37" }} />
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 2,
            borderRadius: 2,
            bgcolor: '#000',
            color: '#fff',
            border: '2px solid #d4af37',
            '& .MuiAlert-icon': {
              color: '#d4af37'
            }
          }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}


      {/* Section Filtres */}
      <Card sx={{
        mb: 0,
        borderRadius: 3,
        bgcolor: '#fff',
        border: '2px solid',
        borderColor: '#000',
        overflow: 'hidden'
      }}>
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box display="flex" alignItems="center" gap={1}>
              <FilterIcon sx={{ color: '#d4af37' }} />
              <Typography variant="h6" sx={{ color: '#000', fontWeight: '600' }}>
                Filtres des statistiques
              </Typography>
            </Box>
            <IconButton
              onClick={() => setShowFilters(!showFilters)}
              sx={{
                bgcolor: '#000',
                color: '#d4af37',
                '&:hover': {
                  bgcolor: '#333'
                }
              }}
            >
              {showFilters ? <ExpandLessIcon /> : <ExpandMoreIcon />}
            </IconButton>
          </Box>

          <Box sx={{ display: showFilters ? 'block' : 'none', mt: 2 }}>
            <ToggleButtonGroup
              value={filterType}
              exclusive
              onChange={handleFilterTypeChange}
              aria-label="type de filtre"
              sx={{
                mb: 2,
                '& .MuiToggleButton-root': {
                  borderColor: '#d4af37',
                  color: '#000',
                  '&.Mui-selected': {
                    bgcolor: '#d4af37',
                    color: '#000',
                    '&:hover': {
                      bgcolor: '#b8941f'
                    }
                  },
                  '&:hover': {
                    bgcolor: 'rgba(212,175,55,0.1)'
                  }
                }
              }}
            >
              <ToggleButton value="all" aria-label="toutes les données">
                Toutes
              </ToggleButton>
              <ToggleButton value="today" aria-label="aujourd'hui">
                Aujourd'hui
              </ToggleButton>
              <ToggleButton value="month" aria-label="par mois">
                Par mois
              </ToggleButton>
              <ToggleButton value="year" aria-label="par année">
                Par année
              </ToggleButton>
              <ToggleButton value="custom" aria-label="période personnalisée">
                Période
              </ToggleButton>
            </ToggleButtonGroup>

            <Grid container spacing={2}>
              {filterType === "month" && (
                <>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel sx={{ color: '#000' }}>Mois</InputLabel>
                      <Select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        label="Mois"
                        sx={{
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000'
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#d4af37'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#d4af37'
                          }
                        }}
                      >
                        {months.map(month => (
                          <MenuItem key={month.value} value={month.value}>
                            {month.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel sx={{ color: '#000' }}>Année</InputLabel>
                      <Select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        label="Année"
                        sx={{
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#000'
                          },
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#d4af37'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#d4af37'
                          }
                        }}
                      >
                        {years.map(year => (
                          <MenuItem key={year} value={year}>
                            {year}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </>
              )}

              {filterType === "year" && (
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel sx={{ color: '#000' }}>Année</InputLabel>
                    <Select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      label="Année"
                      sx={{
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#000'
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#d4af37'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#d4af37'
                        }
                      }}
                    >
                      {years.map(year => (
                        <MenuItem key={year} value={year}>
                          {year}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}

              {filterType === "custom" && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Date de début"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      InputLabelProps={{
                        shrink: true,
                        sx: { color: '#000' }
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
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
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Date de fin"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      InputLabelProps={{
                        shrink: true,
                        sx: { color: '#000' }
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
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
                </>
              )}
            </Grid>

            {filterType !== "all" && (
              <Box mt={2} p={2} sx={{
                bgcolor: 'rgba(212,175,55,0.1)',
                borderRadius: 2,
                border: '1px solid rgba(212,175,55,0.3)'
              }}>
                <Typography variant="body2" sx={{ color: '#000', fontWeight: '500' }}>
                  <CheckCircleIcon sx={{ fontSize: 16, color: '#d4af37', mr: 1, verticalAlign: 'middle' }} />
                  Affichage des données pour: {filterType === "today" ? "Aujourd'hui" :
                    filterType === "month" ? `${months.find(m => m.value === selectedMonth)?.label} ${selectedYear}` :
                      filterType === "year" ? `Année ${selectedYear}` :
                        filterType === "custom" ? `Du ${startDate} au ${endDate}` : "Toutes les données"}
                </Typography>
              </Box>
            )}

            {/* Statistiques principales */}
            <Typography variant="h5" gutterBottom sx={{
              mt: 6,
              mb: 3,
              fontWeight: '800',
              color: '#000',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <AttachMoneyIcon sx={{ color: '#d4af37' }} />
              Statistiques Générales
            </Typography>

            <Grid container spacing={3} sx={{ mb: 6 }}>
              {mainStats.map((stat, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.secondaryColor} 100%)`,
                      color: stat.color === "#000000" || stat.color === "#333333" ? "#fff" : "#000",
                      position: "relative",
                      overflow: "hidden",
                      minHeight: 140,
                      border: '2px solid',
                      borderColor: stat.color === "#d4af37" ? '#000' : '#d4af37',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 12px 30px rgba(0,0,0,0.15)'
                      }
                    }}
                  >
                    {/* Effet de brillance */}
                    <Box sx={{
                      position: 'absolute',
                      top: -20,
                      right: -20,
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      background: "rgba(255, 255, 255, 0.1)",
                    }} />

                    <CardContent sx={{ position: "relative", zIndex: 1, p: 3 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                        <Box>
                          <Typography variant="subtitle2" sx={{
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            opacity: 0.9,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            {stat.title}
                          </Typography>
                          <Typography variant="h4" component="div" sx={{
                            fontWeight: "800",
                            fontSize: '1.8rem',
                            mt: 0.5
                          }}>
                            {stat.value}
                          </Typography>
                        </Box>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}>
                          {getTrendIcon(stat.trend)}
                          <Box sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            borderRadius: '50%',
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {React.cloneElement(stat.icon, {
                              sx: {
                                fontSize: '1.2rem',
                                color: stat.color === "#000000" || stat.color === "#333333" ? "#d4af37" : "#000"
                              }
                            })}
                          </Box>
                        </Box>
                      </Box>

                      <Box sx={{
                        mt: 2,
                        pt: 1.5,
                        borderTop: '1px solid',
                        borderColor: 'rgba(255,255,255,0.2)'
                      }}>
                        <Typography variant="caption" sx={{
                          fontSize: '0.7rem',
                          opacity: 0.9,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}>
                          {stat.description}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Statistiques de paiement */}
            <Typography variant="h5" gutterBottom sx={{
              mb: 3,
              fontWeight: '800',
              color: '#000',
              display: 'flex',
              alignItems: 'center',
              gap: 1
            }}>
              <PaymentIcon sx={{ color: '#d4af37' }} />
              Statistiques par Type de Paiement
            </Typography>

            <Grid container spacing={3} sx={{ mb: 2 }}>
              {paymentStats.map((stat, index) => (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Card
                    sx={{
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.secondaryColor} 100%)`,
                      color: stat.color === "#000000" || stat.color === "#333333" ? "#fff" : "#000",
                      position: "relative",
                      overflow: "hidden",
                      minHeight: 140,
                      border: '2px solid',
                      borderColor: stat.color === "#d4af37" ? '#000' : '#d4af37',
                      boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 12px 30px rgba(0,0,0,0.15)'
                      }
                    }}
                  >
                    {/* Effet de brillance */}
                    <Box sx={{
                      position: 'absolute',
                      top: -20,
                      right: -20,
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      background: "rgba(255, 255, 255, 0.1)",
                    }} />

                    <CardContent sx={{ position: "relative", zIndex: 1, p: 3 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1 }}>
                        <Box>
                          <Typography variant="subtitle2" sx={{
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            opacity: 0.9,
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>
                            {stat.title}
                          </Typography>
                          <Typography variant="h4" component="div" sx={{
                            fontWeight: "800",
                            fontSize: '1.8rem',
                            mt: 0.5
                          }}>
                            {stat.value}
                          </Typography>
                        </Box>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}>
                          {getTrendIcon(stat.trend)}
                          <Box sx={{
                            bgcolor: 'rgba(255,255,255,0.2)',
                            borderRadius: '50%',
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {React.cloneElement(stat.icon, {
                              sx: {
                                fontSize: '1.2rem',
                                color: stat.color === "#000000" || stat.color === "#333333" ? "#d4af37" : "#000"
                              }
                            })}
                          </Box>
                        </Box>
                      </Box>

                      <Box sx={{
                        mt: 2,
                        pt: 1.5,
                        borderTop: '1px solid',
                        borderColor: 'rgba(255,255,255,0.2)'
                      }}>
                        <Typography variant="caption" sx={{
                          fontSize: '0.7rem',
                          opacity: 0.9,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5
                        }}>
                          {stat.description}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </CardContent>
      </Card>



      {/* Snackbar de succès */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          sx={{
            width: '100%',
            bgcolor: '#d4af37',
            color: '#000',
            fontWeight: '600',
            border: '2px solid #000',
            borderRadius: 2,
            '& .MuiAlert-icon': {
              color: '#000'
            }
          }}
        >
          {successMessage}
        </Alert>
      </Snackbar>

    </>
  );
};

export default AbonnementStats;