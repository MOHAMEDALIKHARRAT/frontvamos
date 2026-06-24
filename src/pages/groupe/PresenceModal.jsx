import {
  Box,
  Typography,
  Modal,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Chip,
  Switch,
  Button,
  IconButton,
  CircularProgress,
  Alert,
  Grid,
  Paper,
  Stack,
  useTheme,
  useMediaQuery
} from '@mui/material';
import { useState } from "react"
import {
  People,
  SportsTennis,
  Close,
  CalendarMonth,
  Place,
  Star,
  StarBorder,
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// Styles tokens
const styles = {
  glass: {
    background: 'rgba(255, 255, 255, 0.7)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.1)',
  },
  primary: {
    color: "#D9D932",
    light: "#F2F2A1",
    dark: "#252501",
    hover: "#C4C42D",
    gradient: 'linear-gradient(135deg, #D9D932 0%, #B8B82A 100%)'
  },
  neutral: {
    white: "#FFFFFF",
    gray50: "#F9FAFB",
    gray100: "#F3F4F6",
    gray200: "#E5E7EB",
    gray300: "#D1D5DB",
    gray400: "#9CA3AF",
    gray500: "#6B7280",
    gray600: "#4B5563",
    gray700: "#374151",
    gray800: "#1F2937",
    gray900: "#111827",
  },
  state: {
    success: "#10B981",
    error: "#EF4444",
    warning: "#F59E0B",
    info: "#3B82F6",
  }
};

export default function PresenceModal({
  open,
  onClose,
  presences,
  currentReservation,
  onTogglePresence,
  onToggleCoachPresence,
  onSavePresences,
  idGroupe,
  idCour,
  groupeCoach
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('authToken');

  // Fonction pour déterminer la couleur de fond d'un adhérent selon son statut de paiement
  const getAdherentBackgroundColor = (member) => {
    const avancePaiement = parseFloat(member.avance_paiement);
    const prixTtc = parseFloat(member.prix_ttc);

    if (Number.isFinite(prixTtc) && prixTtc > 0 && Number.isFinite(avancePaiement)) {
      if (avancePaiement === 0) {
        return 'rgba(239, 68, 68, 0.35)'; // Rouge pour impayé
      }
      if (avancePaiement > 0 && avancePaiement < prixTtc) {
        return 'rgba(245, 158, 11, 0.35)'; // Orange pour partiel
      }
    }

    if (member.statut_paiement_abonnement === 'impaye') {
      return 'rgba(239, 68, 68, 0.35)'; // Rouge pour impayé
    }
    if (member.statut_paiement_abonnement === 'partiel') {
      return 'rgba(245, 158, 11, 0.35)'; // Orange pour partiel
    }
    if (member.statut_paiement_abonnement === 'paye') {
      return 'rgba(16, 185, 129, 0.15)'; // Vert très clair pour payé
    }
    return styles.neutral.white; // Blanc par défaut
  };

  // Fonction pour obtenir la couleur du badge
  const getBadgeColor = (member) => {
    if (member.statut_paiement_abonnement === 'paye') return styles.state.success;
    if (member.statut_paiement_abonnement === 'partiel') return styles.state.warning;
    if (member.statut_paiement_abonnement === 'impaye') return styles.state.error;
    return styles.neutral.gray500;
  };

  // Fonction pour obtenir le libellé du statut
  const getStatusLabel = (member) => {
    if (member.statut_paiement_abonnement === 'paye') return 'Payé';
    if (member.statut_paiement_abonnement === 'partiel') return `Partiel (${member.pourcentage_paye || 0}%)`;
    if (member.statut_paiement_abonnement === 'impaye') return 'Impayé';
    return 'Sans abonnement';
  };

  const handleSaveAllPresences = async () => {
    setLoading(true);
    setError(null);

    try {
      const adherentPromises = presences.map(member =>
        axios.put(
          `${API_BASE_URL}/api/reservation/${currentReservation.id}/adherents/${member.id}/groupId/${idGroupe}/courId/${idCour}`,
          { present: member.present ? 1 : 0 },
          { headers: { 'Authorization': `Bearer ${token}` } }
        )
      );

      const coachPromises = groupeCoach.map(coach =>
        axios.put(
          `${API_BASE_URL}/api/reservation/${currentReservation.id}/coaches/${coach.id}/groupId/${idGroupe}/courId/${idCour}`,
          { present: coach.present ? 1 : 0 },
          { headers: { 'Authorization': `Bearer ${token}` } }
        )
      );

      await Promise.all([...adherentPromises, ...coachPromises]);
      onSavePresences();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  // Calcul des présences (present est un booléen true/false)
  const adherentsPresents = presences.filter(m => m.present === true).length;
  const coachsPresents = groupeCoach.filter(c => c.present === true).length;
  const totalPresents = adherentsPresents + coachsPresents;
  const totalPersonnes = presences.length + groupeCoach.length;

  // Compter les adhérents par statut de paiement
  const impayesCount = presences.filter(m => m.statut_paiement_abonnement === 'impaye').length;
  const partielsCount = presences.filter(m => m.statut_paiement_abonnement === 'partiel').length;
  const payesCount = presences.filter(m => m.statut_paiement_abonnement === 'paye').length;
  const sansAbonnementCount = presences.filter(m => m.statut_paiement_abonnement === 'sans_abonnement').length;

  // Compter les présents par statut
  const presentesPayes = presences.filter(m => m.present === true && m.statut_paiement_abonnement === 'paye').length;
  const presentesPartiels = presences.filter(m => m.present === true && m.statut_paiement_abonnement === 'partiel').length;
  const presentesImpayes = presences.filter(m => m.present === true && m.statut_paiement_abonnement === 'impaye').length;
  const presentesSansAbonnement = presences.filter(m => m.present === true && m.statut_paiement_abonnement === 'sans_abonnement').length;

  return (
    <Modal open={open} onClose={onClose} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: isMobile ? 1 : 3 }}>
      <Box sx={{
        ...styles.glass,
        width: '100%',
        maxWidth: 1200,
        maxHeight: '95vh',
        bgcolor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '28px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        outline: 'none',
        boxShadow: '0 24px 80px rgba(0,0,0,0.15)'
      }}>
        {/* Header Section */}
        <Box sx={{ p: { xs: 3, md: 4 }, pb: 2, background: styles.neutral.gray50, borderBottom: `1px solid ${styles.neutral.gray200}` }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ background: styles.primary.gradient, width: 48, height: 48 }}>
                <People sx={{ color: styles.neutral.white }} />
              </Avatar>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: '800', color: styles.neutral.gray900, letterSpacing: '-0.02em' }}>
                  Gestion des Présences
                </Typography>
                <Typography variant="body2" sx={{ color: styles.neutral.gray500, fontWeight: '500' }}>
                  Groupe {idGroupe} • Cours {idCour}
                </Typography>
              </Box>
            </Box>
            <IconButton onClick={onClose} sx={{ bgcolor: styles.neutral.gray100, '&:hover': { bgcolor: styles.state.error + '15', color: styles.state.error } }}>
              <Close />
            </IconButton>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Place sx={{ color: styles.primary.color, fontSize: 18 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: '700', color: styles.neutral.gray700 }}>{currentReservation?.terrain}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CalendarMonth sx={{ color: styles.primary.color, fontSize: 18 }} />
              <Typography variant="subtitle2" sx={{ fontWeight: '700', color: styles.neutral.gray700 }}>{currentReservation?.jour} • {currentReservation?.creneau}</Typography>
            </Box>
          </Stack>
        </Box>

        <Box sx={{ p: { xs: 2, md: 4 }, overflowY: 'auto', flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.4)' }}>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{error}</Alert>}

          {/* Global Summary Chips */}
          <Box sx={{ display: 'flex', gap: 1.5, mb: 4, flexWrap: 'wrap' }}>
            <Chip
              icon={<SportsTennis sx={{ color: styles.neutral.white + ' !important' }} />}
              label={`Coachs: ${coachsPresents}/${groupeCoach.length}`}
              sx={{ bgcolor: styles.neutral.gray800, color: styles.neutral.white, fontWeight: '700', py: 2.5, px: 1 }}
            />
            <Chip
              icon={<People sx={{ color: styles.neutral.white + ' !important' }} />}
              label={`Adhérents: ${adherentsPresents}/${presences.length}`}
              sx={{ bgcolor: styles.primary.color, color: styles.neutral.white, fontWeight: '700', py: 2.5, px: 1 }}
            />
            <Chip
              label={`Total présents: ${totalPresents}/${totalPersonnes}`}
              sx={{ bgcolor: styles.neutral.gray700, color: styles.neutral.white, fontWeight: '700', py: 2.5, px: 1 }}
            />
            <Chip
              label={`Taux: ${Math.round((totalPresents / (totalPersonnes || 1)) * 100)}%`}
              sx={{ bgcolor: styles.neutral.gray100, color: styles.neutral.gray700, fontWeight: '700', py: 2.5, px: 1 }}
            />
          </Box>

          {/* Affichage du nombre d'adhérents présents en grand */}
          <Box sx={{ 
            textAlign: 'center', 
            mb: 4, 
            p: 3, 
            borderRadius: '20px',
            background: `linear-gradient(135deg, ${styles.primary.color}10 0%, ${styles.primary.color}05 100%)`,
            border: `1px solid ${styles.primary.color}30`
          }}>
            <Typography variant="subtitle2" sx={{ color: styles.neutral.gray600, fontWeight: '600', mb: 1, letterSpacing: '1px' }}>
              ADHÉRENTS PRÉSENTS
            </Typography>
            <Typography variant="h2" sx={{ 
              fontWeight: '800', 
              color: styles.primary.color,
              fontSize: { xs: '3rem', md: '4rem' }
            }}>
              {adherentsPresents} <span style={{ fontSize: '1.5rem', color: styles.neutral.gray500 }}>sur {presences.length}</span>
            </Typography>
          </Box>

          {/* Statistiques des présents par statut */}
          {(presentesPayes > 0 || presentesPartiels > 0 || presentesImpayes > 0 || presentesSansAbonnement > 0) && (
            <Box sx={{ display: 'flex', gap: 1.5, mb: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
              {presentesPayes > 0 && (
                <Chip
                  label={`✅ Payés: ${presentesPayes}`}
                  size="small"
                  sx={{ bgcolor: styles.state.success + '20', color: styles.state.success, fontWeight: '600' }}
                />
              )}
              {presentesPartiels > 0 && (
                <Chip
                  label={`🟠 Partiels: ${presentesPartiels}`}
                  size="small"
                  sx={{ bgcolor: styles.state.warning + '20', color: styles.state.warning, fontWeight: '600' }}
                />
              )}
              {presentesImpayes > 0 && (
                <Chip
                  label={`⚠️ Impayés: ${presentesImpayes}`}
                  size="small"
                  sx={{ bgcolor: styles.state.error + '20', color: styles.state.error, fontWeight: '600' }}
                />
              )}
              {presentesSansAbonnement > 0 && (
                <Chip
                  label={`📋 Sans abonnement: ${presentesSansAbonnement}`}
                  size="small"
                  sx={{ bgcolor: styles.neutral.gray200, color: styles.neutral.gray700, fontWeight: '600' }}
                />
              )}
            </Box>
          )}

          <Grid container spacing={4}>
            {/* COACHES SECTION */}
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" sx={{ fontWeight: '800', mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: styles.neutral.gray800 }}>
                <SportsTennis sx={{ color: styles.primary.color }} /> COACHS
              </Typography>
              <Paper elevation={0} sx={{ p: 1, borderRadius: '20px', bgcolor: styles.neutral.gray50, border: `1px solid ${styles.neutral.gray200}` }}>
                <List sx={{ p: 0 }}>
                  {groupeCoach.map((coach) => (
                    <ListItem key={`coach-${coach.id}`} sx={{
                      borderRadius: '16px',
                      mb: 1,
                      transition: 'all 0.2s',
                      backgroundColor: styles.neutral.white,
                      '&:hover': { transform: 'translateX(4px)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }
                    }}>
                      <Avatar
                        src={coach.image}
                        sx={{
                          background: coach.present ? styles.primary.gradient : styles.neutral.gray200,
                          color: coach.present ? styles.neutral.white : styles.neutral.gray600,
                          width: 70,
                          height: 70,
                          fontSize: '1.3rem',
                          fontWeight: '800',
                          mr: 2,
                          border: coach.present ? `2px solid ${styles.primary.color}` : 'none',
                        }}
                      >
                        {coach.prenom?.charAt(0)}{coach.nom?.charAt(0)}
                      </Avatar>
                      <ListItemText
                        primary={<Typography sx={{ fontWeight: '700', color: styles.neutral.gray900 }}>{coach.prenom} {coach.nom}</Typography>}
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Switch
                          checked={!!coach.present}
                          onChange={() => onToggleCoachPresence(coach.id)}
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': { color: styles.primary.color },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: styles.primary.color }
                          }}
                        />
                        <Chip
                          label={coach.present ? "Pr" : "Ab"}
                          size="small"
                          sx={{
                            fontSize: '0.65rem', fontWeight: '800', height: 20,
                            bgcolor: coach.present ? styles.state.success + '15' : styles.state.error + '15',
                            color: coach.present ? styles.state.success : styles.state.error
                          }}
                        />
                      </Box>
                    </ListItem>
                  ))}
                  {groupeCoach.length === 0 && (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                      <Typography variant="body2" sx={{ color: styles.neutral.gray400 }}>Aucun coach assigné</Typography>
                    </Box>
                  )}
                </List>
              </Paper>
            </Grid>

            {/* ADHERENTS SECTION */}
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" sx={{ fontWeight: '800', mb: 2, display: 'flex', alignItems: 'center', gap: 1, color: styles.neutral.gray800 }}>
                <People sx={{ color: styles.primary.color }} /> ADHÉRENTS
              </Typography>
              <Paper elevation={0} sx={{ p: 1, borderRadius: '20px', bgcolor: styles.neutral.gray50, border: `1px solid ${styles.neutral.gray200}` }}>
                <List sx={{ p: 0 }}>
                  {[...presences].sort((a, b) => (b.favorie || 0) - (a.favorie || 0)).map((member) => (
                    <ListItem key={member.id} sx={{
                      borderRadius: '16px',
                      mb: 1,
                      transition: 'all 0.2s',
                      backgroundColor: getAdherentBackgroundColor(member),
                      '&:hover': { transform: 'translateX(4px)', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }
                    }}>
                      <Avatar
                        onClick={() => navigate(`/profile/${member.id}`)}
                        src={member.image}
                        sx={{
                          background: member.present ? styles.primary.gradient : styles.neutral.gray200,
                          color: member.present ? styles.neutral.white : styles.neutral.gray600,
                          width: 70,
                          height: 70,
                          fontSize: '1.3rem',
                          fontWeight: '800',
                          mr: 2,
                          cursor: 'pointer',
                          border: member.present ? `2px solid ${styles.primary.color}` : 'none',
                          '&:hover': {
                            transform: 'scale(1.05)',
                          },
                          transition: 'all 0.2s'
                        }}
                      >
                        {member.prenom?.charAt(0)}{member.nom?.charAt(0)}
                      </Avatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                              {member.favorie ? (
                                <Star sx={{ color: '#FACC15', fontSize: 18 }} />
                              ) : (
                                <StarBorder sx={{ color: styles.neutral.gray300, fontSize: 18 }} />
                              )}
                              <Typography sx={{ fontWeight: '700', color: styles.neutral.gray900 }}>
                                {member.prenom} {member.nom}
                              </Typography>
                            </Box>
                          </Box>
                        }
                      />
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Switch
                          checked={!!member.present}
                          onChange={() => onTogglePresence(member.id)}
                          sx={{
                            '& .MuiSwitch-switchBase.Mui-checked': { color: styles.primary.color },
                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: styles.primary.color }
                          }}
                        />
                        <Chip
                          label={member.present ? "Pr" : "Ab"}
                          size="small"
                          sx={{
                            fontSize: '0.65rem', fontWeight: '800', height: 20,
                            bgcolor: member.present ? styles.state.success + '15' : styles.state.error + '15',
                            color: member.present ? styles.state.success : styles.state.error
                          }}
                        />
                      </Box>
                    </ListItem>
                  ))}
                  {presences.length === 0 && (
                    <Box sx={{ p: 4, textAlign: 'center' }}>
                      <Typography variant="body2" sx={{ color: styles.neutral.gray400 }}>Aucun adhérent dans ce groupe</Typography>
                    </Box>
                  )}
                </List>
              </Paper>
            </Grid>
          </Grid>
        </Box>

        {/* Footer Actions */}
        <Box sx={{ p: { xs: 3, md: 4 }, background: styles.neutral.gray50, borderTop: `1px solid ${styles.neutral.gray200}`, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="text"
            onClick={onClose}
            disabled={loading}
            sx={{ fontWeight: '700', color: styles.neutral.gray600 }}
          >
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveAllPresences}
            disabled={loading}
            sx={{
              background: styles.primary.gradient,
              color: styles.neutral.white,
              fontWeight: '800',
              px: { xs: 3, md: 5 },
              py: 1.5,
              borderRadius: '12px',
              textTransform: 'none',
              '&:hover': { transform: 'scale(1.02)' }
            }}
          >
            {loading ? <CircularProgress size={24} sx={{ color: styles.neutral.white }} /> : 'Enregistrer'}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}