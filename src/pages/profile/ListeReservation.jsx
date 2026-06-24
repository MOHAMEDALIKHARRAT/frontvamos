import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Box,
    Chip,
    CircularProgress,
    Alert,
    Stack,
    Card,
    CardContent,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import {
    Schedule,
    SportsTennis,
    School,
    CheckCircle,
    Cancel,
    Groups,
    Today,
    Person
} from '@mui/icons-material';



export default function ListeReservation() {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem('authToken');
    const { id } = useParams();
    const [reservations, setReservations] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Styles pour les couleurs (based on other profile tabs)
    const styles = {
        primary: {
            color: "#D9D932",
            dark: "#A5A528",
            light: "#F0F0A3"
        },
        neutral: {
            white: "#FFFFFF",
            gray50: "#FAFAFA",
            gray200: "#E5E5E5",
            gray400: "#A3A3A3",
            gray600: "#525252",
            gray700: "#404040",
            gray800: "#262626",
        },
        state: {
            success: "#10B981",
            error: "#EF4444",
            warning: "#F59E0B",
        }
    };

    useEffect(() => {
        fetchReservations();
        fetchStats();
    }, [id]);

    const fetchStats = async () => {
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

    const parseDate = (dateStr) => {
        try {
            const parts = dateStr.split(' ');
            if (parts.length < 2) return new Date(0);
            const dateParts = parts[1].split('/');
            if (dateParts.length < 3) return new Date(0);
            return new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);
        } catch (e) {
            return new Date(0);
        }
    };

    const fetchReservations = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_BASE_URL}/adherents/${id}/reservations`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (response.ok) {
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const filteredAndSorted = (data || [])
                    .map(res => ({
                        ...res,
                        _parsedDate: parseDate(res.jour)
                    }))
                    .filter(res => res._parsedDate >= today)
                    .sort((a, b) => a._parsedDate - b._parsedDate);

                setReservations(filteredAndSorted);
            } else {
                throw new Error(data.message || 'Erreur lors du chargement des réservations');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Container maxWidth="lg" sx={{ py: 4, minHeight: '50vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <CircularProgress size={60} sx={{ color: styles.primary.color }} />
            </Container>
        );
    }

    if (error) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Alert severity="error">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4, backgroundColor: styles.neutral.gray50, minHeight: '100vh' }}>
            <Paper sx={{
                p: 4, mb: 4,
                background: `linear-gradient(135deg, ${styles.primary.color} 0%, ${styles.primary.dark} 100%)`,
                color: styles.neutral.white,
                borderRadius: '16px',
                boxShadow: '0 8px 32px rgba(217, 217, 50, 0.2)'
            }}>
                <Box textAlign="left">
                    <Typography variant="h3" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '1.75rem', md: '2.5rem' } }}>
                        Liste des Séances Prévues
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9, fontSize: { xs: '1rem', md: '1.25rem' } }}>
                        Toutes les séances prévues
                    </Typography>
                </Box>
            </Paper>

            {/* Statistiques de présence */}
            {/* {stats && (
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6}>
                        <Card sx={{
                            textAlign: 'center',
                            backgroundColor: styles.neutral.white,
                            border: `2px solid ${styles.primary.light}`,
                            borderRadius: '16px',
                            boxShadow: '0 4px 12px rgba(217, 217, 50, 0.1)',
                            transition: 'all 0.3s ease',
                            '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 8px 24px ${styles.primary.light}` }
                        }}>
                            <CardContent>
                                <Today sx={{ fontSize: 40, color: styles.primary.color, mb: 1 }} />
                                <Typography variant="h4" fontWeight="bold" sx={{ color: styles.primary.dark }}>
                                    {stats.total_sessions}
                                </Typography>
                                <Typography variant="subtitle1" sx={{ color: styles.neutral.gray600, fontWeight: '600' }}>
                                    Sessions Totales sss
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Card sx={{
                            textAlign: 'center',
                            backgroundColor: styles.neutral.white,
                            border: `2px solid ${styles.state.success}40`,
                            borderRadius: '16px',
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.1)',
                            transition: 'all 0.3s ease',
                            '&:hover': { transform: 'translateY(-4px)', boxShadow: `0 8px 24px ${styles.state.success}20` }
                        }}>
                            <CardContent>
                                <CheckCircle sx={{ fontSize: 40, color: styles.state.success, mb: 1 }} />
                                <Typography variant="h4" fontWeight="bold" sx={{ color: styles.state.success }}>
                                    {stats.present_count}
                                </Typography>
                                <Typography variant="subtitle1" sx={{ color: styles.neutral.gray600, fontWeight: '600' }}>
                                    Nombre de Présences
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )} */}

            {reservations.length === 0 ? (
                <Paper sx={{ p: 6, textAlign: 'center', borderRadius: '12px', border: `1px solid ${styles.neutral.gray200}` }}>
                    <Today sx={{ fontSize: 60, color: styles.neutral.gray400, mb: 2 }} />
                    <Typography variant="h5" color={styles.neutral.gray700}>Aucune réservation trouvée</Typography>
                </Paper>
            ) : (
                <Stack spacing={3}>
                    {reservations.map((reservation, index) => (
                        <Card
                            key={reservation.reservation_id || index}
                            sx={{
                                borderRadius: '12px',
                                border: `1px solid ${styles.neutral.gray200}`,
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
                                        <Typography variant="h6" gutterBottom color={styles.neutral.gray800}>
                                            {reservation.jour}
                                        </Typography>
                                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                            <Chip
                                                icon={<Schedule sx={{ color: styles.primary.color }} />}
                                                label={reservation.creneau}
                                                variant="outlined"
                                                size="small"
                                                sx={{ borderColor: styles.primary.light, backgroundColor: styles.primary.light, color: styles.primary.dark }}
                                            />
                                            <Chip
                                                icon={<SportsTennis sx={{ color: styles.primary.color }} />}
                                                label={`Terrain: ${reservation.terrain}`}
                                                variant="outlined"
                                                size="small"
                                                sx={{ borderColor: styles.primary.light, backgroundColor: styles.primary.light, color: styles.primary.dark }}
                                            />
                                            <Chip
                                                icon={<Person sx={{ color: styles.primary.color }} />}
                                                label={`Statut: ${reservation.statut}`}
                                                variant="outlined"
                                                size="small"
                                                sx={{ borderColor: styles.primary.light, backgroundColor: styles.primary.light, color: styles.primary.dark }}
                                            />
                                        </Stack>
                                    </Box>
                                    <Chip
                                        icon={
                                            reservation.statut_presence === 'Présent' ? <CheckCircle sx={{ color: styles.state.success }} /> :
                                                reservation.statut_presence === 'Absent' ? <Cancel sx={{ color: styles.state.error }} /> :
                                                    <Schedule sx={{ color: styles.state.warning }} />
                                        }
                                        label={reservation.statut_presence}
                                        sx={{
                                            backgroundColor:
                                                reservation.statut_presence === 'Présent' ? `${styles.state.success}20` :
                                                    reservation.statut_presence === 'Absent' ? `${styles.state.error}20` :
                                                        `${styles.state.warning}20`,
                                            color:
                                                reservation.statut_presence === 'Présent' ? styles.state.success :
                                                    reservation.statut_presence === 'Absent' ? styles.state.error :
                                                        styles.state.warning,
                                            fontWeight: '600',
                                            border: 'none',
                                            px: 2
                                        }}
                                        size="small"
                                    />
                                </Box>
                                <Divider sx={{ my: 2, borderColor: styles.neutral.gray200 }} />
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={6}>
                                        <List dense>
                                            <ListItem sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 40 }}><School sx={{ color: styles.primary.color }} /></ListItemIcon>
                                                <ListItemText
                                                    primary={<Typography sx={{ fontWeight: '600', color: styles.neutral.gray700, fontSize: '0.9rem' }}>École / Cours</Typography>}
                                                    secondary={<Typography sx={{ color: styles.neutral.gray600, fontSize: '0.85rem' }}>{reservation.cours_nom}</Typography>}
                                                />
                                            </ListItem>
                                            <ListItem sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 40 }}><Groups sx={{ color: styles.primary.color }} /></ListItemIcon>
                                                <ListItemText
                                                    primary={<Typography sx={{ fontWeight: '600', color: styles.neutral.gray700, fontSize: '0.9rem' }}>Groupe</Typography>}
                                                    secondary={<Typography sx={{ color: styles.neutral.gray600, fontSize: '0.85rem' }}>{reservation.groupe_nom}</Typography>}
                                                />
                                            </ListItem>
                                        </List>
                                    </Grid>
                                    <Grid item xs={12} md={6}>
                                        <List dense>
                                            <ListItem sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 40 }}><SportsTennis sx={{ color: styles.primary.color }} /></ListItemIcon>
                                                <ListItemText
                                                    primary={<Typography sx={{ fontWeight: '600', color: styles.neutral.gray700, fontSize: '0.9rem' }}>Emplacement</Typography>}
                                                    secondary={<Typography sx={{ color: styles.neutral.gray600, fontSize: '0.85rem' }}>{reservation.emplacement_nom}</Typography>}
                                                />
                                            </ListItem>
                                            <ListItem sx={{ px: 0 }}>
                                                <ListItemIcon sx={{ minWidth: 40 }}><Today sx={{ color: styles.primary.color }} /></ListItemIcon>
                                                <ListItemText
                                                    primary={<Typography sx={{ fontWeight: '600', color: styles.neutral.gray700, fontSize: '0.9rem' }}>Durée abonnement</Typography>}
                                                    secondary={<Typography sx={{ color: styles.neutral.gray600, fontSize: '0.85rem' }}>Du {new Date(reservation.date_debut).toLocaleDateString()} au {new Date(reservation.date_fin).toLocaleDateString()}</Typography>}
                                                />
                                            </ListItem>
                                        </List>
                                    </Grid>
                                </Grid>
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            )}
        </Container>
    );
}
