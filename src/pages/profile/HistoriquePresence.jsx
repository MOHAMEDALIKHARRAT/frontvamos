import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Chip,
  Button,
  CircularProgress,
  Alert,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  LinearProgress
} from '@mui/material';
import {
  Person,
  Schedule,
  SportsTennis,
  Groups,
  School,
  CheckCircle,
  Cancel,
  Refresh,
  EmojiEvents,
  BarChart,
  Today,
  FilterList,
  Print as PrintIcon,
  PictureAsPdf as PdfIcon
} from '@mui/icons-material';
import ImprimerPresence from './ImprimerPresence';


export default function HistoriquePresence() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const { id } = useParams();
  const [presences, setPresences] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [printDialogOpen, setPrintDialogOpen] = useState(false);

  // Styles pour les couleurs
  const styles = {
    primary: {
      color: "#D9D932", // Jaune principal
      hover: "#C4C42D", // Jaune plus foncé pour hover
      light: "#F0F0A3", // Jaune très clair pour arrière-plans
      dark: "#A5A528"   // Jaune foncé
    },
    neutral: {
      black: "#000000",
      white: "#FFFFFF",
      gray50: "#FAFAFA",
      gray100: "#F5F5F5",
      gray200: "#E5E5E5",
      gray300: "#D4D4D4",
      gray400: "#A3A3A3",
      gray500: "#737373",
      gray600: "#525252",
      gray700: "#404040",
      gray800: "#262626",
      gray900: "#171717"
    },
    state: {
      success: "#10B981", // Vert pour succès
      warning: "#F59E0B", // Orange pour avertissement
      error: "#EF4444",   // Rouge pour erreur
      info: "#3B82F6"     // Bleu pour info
    }
  };

  useEffect(() => {
    fetchPresenceData();
    fetchPresenceStats();
  }, [id]);

  const fetchPresenceData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/presence/adherent/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (response.ok) {
        setPresences(data.data || []);
      } else {
        throw new Error(data.message || 'Erreur lors du chargement des données');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPresenceStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/presence/adherent/${id}/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (response.ok) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Erreur stats:', err);
    }
  };

  const filteredPresences = presences.filter(presence => {
    if (filter === 'present') return presence.present === 1;
    if (filter === 'absent') return presence.present === 0;
    return true;
  }).sort((a, b) => {
    // Parser les dates du format jj/mm/aaaa
    const parseDate = (dateStr) => {
      if (!dateStr) return new Date(0);
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        // En supposant que le format est jj/mm/aaaa (et parfois avec nom du jour)
        const datePart = dateStr.includes(' ') ? dateStr.split(' ')[1] : dateStr;
        const [day, month, year] = datePart.split('/');
        return new Date(`${year}-${month}-${day}`);
      }
      return new Date(dateStr); // Fallback
    };

    // Convertir les chaînes de date et d'heure pour comparaison
    const dateA = parseDate(a.jour);
    const dateB = parseDate(b.jour);

    // Si les dates sont différentes, trier par date décroissante
    if (dateA.getTime() !== dateB.getTime()) {
      return dateB.getTime() - dateA.getTime();
    }

    // Si les dates sont identiques, trier par créneau (heure)
    const timeA = a.creneau ? a.creneau.split('-')[0] : '00:00';
    const timeB = b.creneau ? b.creneau.split('-')[0] : '00:00';
    return timeB.localeCompare(timeA);
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleFilterChange = (event, newFilter) => {
    if (newFilter !== null) {
      setFilter(newFilter);
    }
  };

  const handleOpenPrintDialog = () => {
    setPrintDialogOpen(true);
  };

  const handleClosePrintDialog = () => {
    setPrintDialogOpen(false);
  };

  // Informations de l'adhérent pour l'impression
  const adherentInfo = presences.length > 0 ? {
    id: id,
    nom: presences[0].adherent_nom,
    prenom: presences[0].adherent_prenom,
    email: presences[0].adherent_email,
    phone: presences[0].adherent_phone
  } : null;

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{
        py: 4,
        backgroundColor: styles.neutral.gray50,
        minHeight: '100vh'
      }}>
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" minHeight="60vh">
          <CircularProgress size={60} sx={{ color: styles.primary.color }} />
          <Typography variant="h6" sx={{ mt: 2, color: styles.neutral.gray700 }}>
            Chargement de l'historique...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert
          severity="warning"
          sx={{
            backgroundColor: `${styles.state.warning}20`,
            color: styles.state.warning,
            border: `1px solid ${styles.state.warning}40`
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: '600' }}>Pas de présence pour cet adhérent</Typography>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{
      py: 4,
      backgroundColor: styles.neutral.gray50,
      minHeight: '100vh'
    }}>
      {/* En-tête avec statistiques */}
      <Paper sx={{
        p: 4,
        mb: 4,
        background: `linear-gradient(135deg, ${styles.primary.color} 0%, ${styles.primary.dark} 100%)`,
        color: styles.neutral.white,
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(217, 217, 50, 0.2)'
      }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
          <Box textAlign="left">
            <Typography variant="h3" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '1.75rem', md: '2.5rem' } }}>
              Historique de Présence
            </Typography>
            <Typography variant="h6" sx={{ opacity: 0.9, fontSize: { xs: '1rem', md: '1.25rem' } }}>
              Adhérent : {presences[0]?.adherent_nom} {presences[0]?.adherent_prenom}
            </Typography>
          </Box>

          {/* Boutons d'impression */}
          <Box>
            <Button
              variant="contained"
              startIcon={<PrintIcon />}
              onClick={handleOpenPrintDialog}
              sx={{
                backgroundColor: styles.neutral.white,
                color: styles.primary.dark,
                fontWeight: '600',
                borderRadius: '8px',
                px: 3,
                py: 1,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                  backgroundColor: styles.neutral.gray100,
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)'
                },
                transition: 'all 0.2s ease'
              }}
            >
              Imprimer/PDF
            </Button>
          </Box>
        </Box>

        {stats && (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{
                textAlign: 'center',
                backgroundColor: styles.neutral.white,
                border: `1px solid ${styles.neutral.gray200}`,
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 8px 24px ${styles.primary.light}80`
                }
              }}>
                <CardContent>
                  <EmojiEvents sx={{
                    fontSize: 40,
                    color: styles.primary.color,
                    mb: 1
                  }} />
                  <Typography variant="h4" fontWeight="bold" sx={{ color: styles.primary.dark }}>
                    {stats.total_sessions}
                  </Typography>
                  <Typography variant="body2" sx={{ color: styles.neutral.gray600 }}>
                    Sessions totales
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{
                textAlign: 'center',
                backgroundColor: styles.neutral.white,
                border: `1px solid ${styles.neutral.gray200}`,
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 8px 24px ${styles.state.success}20`
                }
              }}>
                <CardContent>
                  <CheckCircle sx={{
                    fontSize: 40,
                    color: styles.state.success,
                    mb: 1
                  }} />
                  <Typography variant="h4" fontWeight="bold" sx={{ color: styles.state.success }}>
                    {stats.present_count}
                  </Typography>
                  <Typography variant="body2" sx={{ color: styles.neutral.gray600 }}>
                    Présences
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{
                textAlign: 'center',
                backgroundColor: styles.neutral.white,
                border: `1px solid ${styles.neutral.gray200}`,
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 8px 24px ${styles.state.error}20`
                }
              }}>
                <CardContent>
                  <Cancel sx={{
                    fontSize: 40,
                    color: styles.state.error,
                    mb: 1
                  }} />
                  <Typography variant="h4" fontWeight="bold" sx={{ color: styles.state.error }}>
                    {stats.absent_count}
                  </Typography>
                  <Typography variant="body2" sx={{ color: styles.neutral.gray600 }}>
                    Absences
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{
                textAlign: 'center',
                backgroundColor: styles.neutral.white,
                border: `1px solid ${styles.neutral.gray200}`,
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 8px 24px ${styles.state.warning}20`
                }
              }}>
                <CardContent>
                  <BarChart sx={{
                    fontSize: 40,
                    color: styles.state.warning,
                    mb: 1
                  }} />
                  <Typography variant="h4" fontWeight="bold" sx={{ color: styles.state.warning }}>
                    {stats.presence_rate}%
                  </Typography>
                  <Typography variant="body2" sx={{ color: styles.neutral.gray600 }}>
                    Taux de présence
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={stats.presence_rate}
                    sx={{
                      mt: 1,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: styles.neutral.gray200
                    }}
                    color={
                      stats.presence_rate >= 80 ? 'success' :
                        stats.presence_rate >= 60 ? 'warning' : 'error'
                    }
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        )}
      </Paper>

      {/* Filtres */}
      <Paper sx={{
        p: { xs: 0, md: 3 },
        mb: 3,
        backgroundColor: styles.neutral.white,
        border: `1px solid ${styles.neutral.gray200}`,
        borderRadius: '12px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
      }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center">
            <FilterList sx={{ mr: 1, color: styles.primary.color }} />
            <Typography variant="h6" sx={{ color: styles.neutral.gray800 }}>
              Filtrer les sessions
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: styles.neutral.gray600 }}>
            {filteredPresences.length} session(s) trouvée(s)
          </Typography>
        </Box>

        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={handleFilterChange}
          aria-label="filtre présence"
          sx={{
            '& .MuiToggleButton-root': {
              borderColor: styles.neutral.gray300,
              color: styles.neutral.gray700,
              '&.Mui-selected': {
                backgroundColor: styles.primary.color,
                color: styles.neutral.white,
                borderColor: styles.primary.color,
                '&:hover': {
                  backgroundColor: styles.primary.hover
                }
              },
              '&:hover': {
                backgroundColor: styles.primary.light
              }
            }
          }}
        >
          <ToggleButton value="all" aria-label="toutes les sessions">
            <Typography sx={{ fontWeight: '500' }}>Toutes ({presences.length})</Typography>
          </ToggleButton>
          <ToggleButton value="present" aria-label="sessions présentes">
            <CheckCircle sx={{ mr: 1, color: styles.state.success }} />
            <Typography sx={{ fontWeight: '500' }}>Présents ({presences.filter(p => p.present === 1).length})</Typography>
          </ToggleButton>
          <ToggleButton value="absent" aria-label="sessions absentes">
            <Cancel sx={{ mr: 1, color: styles.state.error }} />
            <Typography sx={{ fontWeight: '500' }}>Absents ({presences.filter(p => p.present === 0).length})</Typography>
          </ToggleButton>
        </ToggleButtonGroup>
      </Paper>

      {/* Liste des présences */}
      {filteredPresences.length === 0 ? (
        <Paper sx={{
          p: 6,
          textAlign: 'center',
          backgroundColor: styles.neutral.white,
          border: `1px solid ${styles.neutral.gray200}`,
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
        }}>
          <Today sx={{
            fontSize: 60,
            color: styles.neutral.gray400,
            mb: 2
          }} />
          <Typography variant="h5" gutterBottom sx={{ color: styles.neutral.gray700 }}>
            Aucune présence trouvée
          </Typography>
          <Typography variant="body1" sx={{ color: styles.neutral.gray600 }}>
            Aucun enregistrement de présence ne correspond aux critères sélectionnés.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={3}>
          {filteredPresences.map((presence, index) => (
            <Card
              key={index}
              sx={{
                backgroundColor: styles.neutral.white,
                border: `1px solid ${styles.neutral.gray200}`,
                borderRadius: '12px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: `0 12px 32px ${styles.primary.light}40`,
                  borderColor: styles.primary.color
                }
              }}
            >
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ color: styles.neutral.gray800 }}>
                      {presence.jour}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      <Chip
                        icon={<Schedule sx={{ color: styles.primary.color }} />}
                        label={presence.creneau}
                        variant="outlined"
                        size="small"
                        sx={{
                          borderColor: styles.primary.light,
                          backgroundColor: styles.primary.light,
                          color: styles.primary.dark
                        }}
                      />
                      <Chip
                        icon={<SportsTennis sx={{ color: styles.primary.color }} />}
                        label={`Terrain: ${presence.terrain}`}
                        variant="outlined"
                        size="small"
                        sx={{
                          borderColor: styles.primary.light,
                          backgroundColor: styles.primary.light,
                          color: styles.primary.dark
                        }}
                      />
                      <Chip
                        icon={<Groups sx={{ color: styles.primary.color }} />}
                        label={`Type: ${presence.type}`}
                        variant="outlined"
                        size="small"
                        sx={{
                          borderColor: styles.primary.light,
                          backgroundColor: styles.primary.light,
                          color: styles.primary.dark
                        }}
                      />
                    </Stack>
                  </Box>
                  <Chip
                    icon={presence.present === 1 ?
                      <CheckCircle sx={{ color: styles.state.success }} /> :
                      <Cancel sx={{ color: styles.state.error }} />
                    }
                    label={presence.present === 1 ? 'Présent' : 'Absent'}
                    sx={{
                      backgroundColor: presence.present === 1 ?
                        `${styles.state.success}20` :
                        `${styles.state.error}20`,
                      color: presence.present === 1 ?
                        styles.state.success :
                        styles.state.error,
                      fontWeight: '600',
                      border: 'none',
                      px: 2
                    }}
                    size="small"
                  />
                </Box>

                <Divider sx={{
                  my: 2,
                  borderColor: styles.neutral.gray200
                }} />

                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <List dense>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <School sx={{ color: styles.primary.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography sx={{
                              fontWeight: '600',
                              color: styles.neutral.gray700,
                              fontSize: '0.9rem'
                            }}>
                              École
                            </Typography>
                          }
                          secondary={
                            <Typography sx={{
                              color: styles.neutral.gray600,
                              fontSize: '0.85rem'
                            }}>
                              {presence.ecole_nom}
                            </Typography>
                          }
                        />
                      </ListItem>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <Groups sx={{ color: styles.primary.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography sx={{
                              fontWeight: '600',
                              color: styles.neutral.gray700,
                              fontSize: '0.9rem'
                            }}>
                              Groupe
                            </Typography>
                          }
                          secondary={
                            <Typography sx={{
                              color: styles.neutral.gray600,
                              fontSize: '0.85rem'
                            }}>
                              {presence.group_nom}
                            </Typography>
                          }
                        />
                      </ListItem>
                    </List>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <List dense>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <Person sx={{ color: styles.primary.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography sx={{
                              fontWeight: '600',
                              color: styles.neutral.gray700,
                              fontSize: '0.9rem'
                            }}>
                              Statut réservation
                            </Typography>
                          }
                          secondary={
                            <Typography sx={{
                              color: styles.neutral.gray600,
                              fontSize: '0.85rem'
                            }}>
                              {presence.statut}
                            </Typography>
                          }
                        />
                      </ListItem>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <Today sx={{ color: styles.primary.color }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography sx={{
                              fontWeight: '600',
                              color: styles.neutral.gray700,
                              fontSize: '0.9rem'
                            }}>
                              Enregistré le
                            </Typography>
                          }
                          secondary={
                            <Typography sx={{
                              color: styles.neutral.gray600,
                              fontSize: '0.85rem'
                            }}>
                              {formatDate(presence.presence_created_at)}
                            </Typography>
                          }
                        />
                      </ListItem>
                    </List>
                  </Grid>
                </Grid>

                {presence.remarque && (
                  <>
                    <Divider sx={{
                      my: 2,
                      borderColor: styles.neutral.gray200
                    }} />
                    <Typography variant="body2" sx={{
                      color: styles.neutral.gray700,
                      fontStyle: 'italic',
                      backgroundColor: styles.neutral.gray50,
                      p: 2,
                      borderRadius: '8px',
                      border: `1px solid ${styles.neutral.gray200}`
                    }}>
                      <strong style={{ color: styles.primary.dark }}>Remarque :</strong> {presence.remarque}
                    </Typography>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Dialog d'impression */}
      <ImprimerPresence
        open={printDialogOpen}
        onClose={handleClosePrintDialog}
        presences={presences}
        stats={stats}
        adherentInfo={adherentInfo}
      />
    </Container>
  );
}