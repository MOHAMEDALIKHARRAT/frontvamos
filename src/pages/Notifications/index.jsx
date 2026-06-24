import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Search,
  Calendar,
  User,
  Clock,
  Check,
  CheckCheck,
  ArrowRight,
} from 'lucide-react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  InputAdornment,
  Chip,
  CircularProgress,
  Avatar,
  IconButton,
  Button,
  Grid,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination
} from '@mui/material';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#F0D060';
const GOLD_DARK = '#b8941f';

const COLORS = {
  primary: { main: GOLD, light: 'rgba(212,175,55,0.15)', dark: GOLD_DARK },
  neutral: {
    white: '#ffffff',
    gray50: '#fafafa',
    gray100: '#f5f5f5',
    gray200: '#eeeeee',
    gray300: '#e0e0e0',
    gray400: '#bdbdbd',
    gray500: '#9e9e9e',
    gray600: '#757575',
    gray700: '#616161',
    gray800: '#424242',
    gray900: '#212121'
  },
  state: { success: '#4caf50', warning: '#ff9800', error: '#f44336', info: '#2196f3' }
};

const NotificationsPage = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all', 'unread', 'read'
  const [urgencyFilter, setUrgencyFilter] = useState('all'); // 'all', 'critical', 'warning', 'info'
  
  // Table Pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  
  const navigate = useNavigate();

  // Charger les notifications depuis le backend et croiser avec localStorage
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/abnmts/near_expiry/expiry`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur de chargement');
      }

      const data = await response.json();

      if (data.success) {
        const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');

        const abonnementNotifications = data.data.map(abonnement => {
          const joursRestants = abonnement.jours_restants;
          const notificationId = `abonnement-${abonnement.id}`;

          return {
            id: notificationId,
            abonnement_id: abonnement.id,
            adherent_id: abonnement.adherent_id,
            adherent_nom: abonnement.adherent_nom,
            adherent_prenom: abonnement.adherent_prenom,
            title: `Expire dans ${joursRestants} jour${joursRestants > 1 ? 's' : ''}`,
            message: `${abonnement.adherent_nom} ${abonnement.adherent_prenom}`,
            time: formatDate(abonnement.date_fin),
            jours_restants: joursRestants,
            date_debut: abonnement.date_debut,
            date_fin: abonnement.date_fin,
            statut_paiement: abonnement.statut_paiement,
            reste_a_payer: abonnement.reste_a_payer,
            read: readIds.includes(notificationId)
          };
        });

        // Trier par urgence (jours restants croissants)
        abonnementNotifications.sort((a, b) => a.jours_restants - b.jours_restants);

        setNotifications(abonnementNotifications);
      }
    } catch (error) {
      console.error('Erreur:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  useEffect(() => {
    fetchNotifications();

    const handleSync = () => {
      const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');
      setNotifications(prev =>
        prev.map(notif => ({
          ...notif,
          read: readIds.includes(notif.id)
        }))
      );
    };

    window.addEventListener('notifications-updated', handleSync);
    return () => window.removeEventListener('notifications-updated', handleSync);
  }, []);

  // Marquer une seule notification comme lue
  const markAsRead = (notificationId) => {
    const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');
    if (!readIds.includes(notificationId)) {
      readIds.push(notificationId);
      localStorage.setItem('read_notifications', JSON.stringify(readIds));
    }

    setNotifications(prev =>
      prev.map(notif =>
        notif.id === notificationId ? { ...notif, read: true } : notif
      )
    );

    window.dispatchEvent(new CustomEvent('notifications-updated'));
  };

  // Tout marquer comme lu
  const markAllAsRead = () => {
    const readIds = JSON.parse(localStorage.getItem('read_notifications') || '[]');
    
    notifications.forEach(notif => {
      if (!readIds.includes(notif.id)) {
        readIds.push(notif.id);
      }
    });

    localStorage.setItem('read_notifications', JSON.stringify(readIds));
    
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );

    window.dispatchEvent(new CustomEvent('notifications-updated'));
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);
    if (notification.adherent_id) {
      navigate(`/profile/${notification.adherent_id}`);
    }
  };

  // Filtrage combiné (Recherche + Onglets + Niveau d'urgence)
  const filteredNotifications = notifications.filter(notif => {
    const matchesSearch = searchQuery === '' || 
      `${notif.adherent_nom} ${notif.adherent_prenom}`.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterTab === 'unread' && notif.read) return false;
    if (filterTab === 'read' && !notif.read) return false;

    if (urgencyFilter === 'critical' && notif.jours_restants > 3) return false;
    if (urgencyFilter === 'warning' && (notif.jours_restants <= 3 || notif.jours_restants > 7)) return false;
    if (urgencyFilter === 'info' && notif.jours_restants <= 7) return false;

    return true;
  });

  const paginatedNotifications = filteredNotifications.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
      
      {/* ── HEADER DE LA PAGE ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: COLORS.primary.main, width: 56, height: 56 }}>
            <Bell size={28} color="#000" />
          </Avatar>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: '800', color: COLORS.neutral.gray900, letterSpacing: '-0.02em' }}>
              Centre de Notification
            </Typography>
            <Typography variant="body2" sx={{ color: COLORS.neutral.gray500, fontWeight: '500' }}>
              Suivi des abonnements arrivant à expiration
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Chip
            label={`${filteredNotifications.length} Notifications`}
            sx={{
              background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.primary.dark})`,
              color: COLORS.neutral.white, fontWeight: '800', borderRadius: '10px',
              boxShadow: `0 4px 15px ${COLORS.primary.light}`
            }}
          />
          {unreadCount > 0 && (
            <Button
              variant="outlined"
              onClick={markAllAsRead}
              startIcon={<CheckCheck size={16} />}
              sx={{
                borderColor: COLORS.primary.main,
                color: COLORS.primary.main,
                borderRadius: '10px',
                fontWeight: '700',
                textTransform: 'none',
                '&:hover': {
                  borderColor: COLORS.primary.dark,
                  backgroundColor: COLORS.primary.light
                }
              }}
            >
              Tout marquer comme lu
            </Button>
          )}
        </Box>
      </Box>

      {/* ── FILTRES ET RECHERCHE ── */}
      <Grid container spacing={2} sx={{ mb: 3 }} alignItems="center">
        
        {/* Recherche */}
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Rechercher par nom d'adhérent..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color={COLORS.neutral.gray400} />
                </InputAdornment>
              )
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                backgroundColor: COLORS.neutral.white,
                '& fieldset': { borderColor: COLORS.neutral.gray200 },
                '&:hover fieldset': { borderColor: COLORS.primary.main },
                '&.Mui-focused fieldset': { borderColor: COLORS.primary.main, borderWidth: '2px' }
              }
            }}
          />
        </Grid>

        {/* Filtre de Statut & Urgence */}
        <Grid item xs={12} md={8}>
          <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', justifyContent: { md: 'flex-end' } }}>
            
            {/* Statut Tabs */}
            <Box sx={{ display: 'flex', gap: 0.5, backgroundColor: COLORS.neutral.white, p: 0.5, borderRadius: '12px', border: `1px solid ${COLORS.neutral.gray200}` }}>
              {[
                { value: 'all', label: 'Tous' },
                { value: 'unread', label: `Non lus (${unreadCount})` },
                { value: 'read', label: 'Lus' }
              ].map(tab => (
                <Button
                  key={tab.value}
                  onClick={() => { setFilterTab(tab.value); setPage(0); }}
                  sx={{
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontSize: '0.8rem',
                    fontWeight: filterTab === tab.value ? 700 : 500,
                    px: 2,
                    py: 0.5,
                    color: filterTab === tab.value ? '#000' : COLORS.neutral.gray600,
                    background: filterTab === tab.value ? COLORS.primary.main : 'transparent',
                    '&:hover': {
                      background: filterTab === tab.value ? COLORS.primary.dark : COLORS.neutral.gray100,
                    }
                  }}
                >
                  {tab.label}
                </Button>
              ))}
            </Box>

            {/* Urgence Filtres */}
            <Box sx={{ display: 'flex', gap: 0.5, backgroundColor: COLORS.neutral.white, p: 0.5, borderRadius: '12px', border: `1px solid ${COLORS.neutral.gray200}` }}>
              {[
                { value: 'all', label: 'Urgence' },
                { value: 'critical', label: '≤ 3j', color: COLORS.state.error },
                { value: 'warning', label: '4-7j', color: COLORS.state.warning },
                { value: 'info', label: '> 7j', color: COLORS.state.info }
              ].map(urgency => (
                <Button
                  key={urgency.value}
                  onClick={() => { setUrgencyFilter(urgency.value); setPage(0); }}
                  sx={{
                    borderRadius: '8px',
                    textTransform: 'none',
                    fontSize: '0.8rem',
                    fontWeight: urgencyFilter === urgency.value ? 700 : 500,
                    px: 1.5,
                    py: 0.5,
                    color: urgencyFilter === urgency.value 
                      ? '#000' 
                      : (urgency.color || COLORS.neutral.gray600),
                    background: urgencyFilter === urgency.value 
                      ? (urgency.color || COLORS.primary.main) 
                      : 'transparent',
                    '&:hover': {
                      background: urgencyFilter === urgency.value 
                        ? (urgency.color || COLORS.primary.dark) 
                        : COLORS.neutral.gray100,
                    }
                  }}
                >
                  {urgency.label}
                </Button>
              ))}
            </Box>

          </Box>
        </Grid>
      </Grid>

      {/* ── TABLE DES NOTIFICATIONS ── */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: COLORS.primary.main }} />
        </Box>
      ) : filteredNotifications.length > 0 ? (
        <>
          <TableContainer component={Paper} elevation={0} sx={{
            border: `1px solid ${COLORS.neutral.gray200}`, borderRadius: '16px',
            overflow: 'hidden', backgroundColor: COLORS.neutral.white
          }}>
            <Table sx={{ minWidth: 750 }}>
              <TableHead>
                <TableRow sx={{ backgroundColor: COLORS.neutral.gray50 }}>
                  {['#', 'Adhérent', 'Date de début', 'Date de fin', 'Paiement', 'Reste à payer', 'Jours restants', 'Statut', 'Actions'].map((head) => (
                    <TableCell key={head} sx={{
                      color: COLORS.neutral.gray700, fontWeight: '700', fontSize: '0.75rem',
                      textTransform: 'uppercase', letterSpacing: '0.05em', py: 2.5
                    }}>
                      {head}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedNotifications.map((notif, index) => {
                  let urgencyColor = COLORS.state.info;
                  let urgencyBg = 'rgba(33, 150, 243, 0.1)';
                  let urgencyLabel = 'Attention';

                  if (notif.jours_restants <= 3) {
                    urgencyColor = COLORS.state.error;
                    urgencyBg = 'rgba(244, 67, 54, 0.1)';
                    urgencyLabel = 'Critique';
                  } else if (notif.jours_restants <= 7) {
                    urgencyColor = COLORS.state.warning;
                    urgencyBg = 'rgba(255, 152, 0, 0.1)';
                    urgencyLabel = 'Imminent';
                  }

                  return (
                    <TableRow 
                      key={notif.id} 
                      sx={{ 
                        transition: 'all 0.2s', 
                        backgroundColor: !notif.read ? 'rgba(212,175,55,0.03)' : 'transparent',
                        '&:hover': { backgroundColor: COLORS.neutral.gray50 } 
                      }}
                    >
                      
                      {/* # ID */}
                      <TableCell>
                        <Typography sx={{ fontWeight: '600', color: COLORS.neutral.gray500, fontSize: '0.85rem' }}>
                          {notif.abonnement_id}
                        </Typography>
                      </TableCell>
                      
                      {/* Adhérent */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{
                            width: 36, height: 36, bgcolor: COLORS.primary.light,
                            color: COLORS.primary.dark, fontSize: '0.8rem', fontWeight: '800'
                          }}>
                            {notif.adherent_prenom?.charAt(0).toUpperCase()}{notif.adherent_nom?.charAt(0).toUpperCase()}
                          </Avatar>
                          <Typography sx={{ fontWeight: '700', fontSize: '0.85rem', color: COLORS.neutral.gray900 }}>
                            {notif.adherent_nom || '-'} {notif.adherent_prenom || ''}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Date de début */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Calendar size={15} style={{ color: COLORS.neutral.gray400 }} />
                          <Typography sx={{ color: COLORS.neutral.gray700, fontSize: '0.85rem', fontWeight: '600' }}>
                            {formatDate(notif.date_debut)}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Date de fin */}
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Calendar size={15} style={{ color: COLORS.neutral.gray400 }} />
                          <Typography sx={{ color: COLORS.neutral.gray700, fontSize: '0.85rem', fontWeight: '600' }}>
                            {formatDate(notif.date_fin)}
                          </Typography>
                        </Box>
                      </TableCell>

                      {/* Paiement */}
                      <TableCell>
                        <Chip
                          label={
                            notif.statut_paiement === 'Payé'
                              ? 'Totalement Payé'
                              : notif.statut_paiement === 'Acompte'
                                ? 'Partiellement Payé'
                                : 'Impayé'
                          }
                          size="small"
                          sx={{
                            backgroundColor: notif.statut_paiement === 'Payé'
                              ? 'rgba(76, 175, 80, 0.1)'
                              : notif.statut_paiement === 'Acompte'
                                ? 'rgba(255, 152, 0, 0.1)'
                                : 'rgba(244, 67, 54, 0.1)',
                            color: notif.statut_paiement === 'Payé'
                              ? COLORS.state.success
                              : notif.statut_paiement === 'Acompte'
                                ? COLORS.state.warning
                                : COLORS.state.error,
                            fontWeight: '700', fontSize: '0.7rem', borderRadius: '6px'
                          }}
                        />
                      </TableCell>

                      {/* Reste à payer */}
                      <TableCell>
                        <Typography sx={{ 
                          color: notif.reste_a_payer > 0 ? COLORS.state.error : COLORS.state.success, 
                          fontSize: '0.85rem', 
                          fontWeight: '700' 
                        }}>
                          {notif.reste_a_payer > 0 ? `${parseFloat(notif.reste_a_payer).toFixed(2)} dt` : '0.00 dt'}
                        </Typography>
                      </TableCell>

                      {/* Jours restants */}
                      <TableCell>
                        <Typography sx={{ color: urgencyColor, fontSize: '0.85rem', fontWeight: '700' }}>
                          Expire dans {notif.jours_restants} jour{notif.jours_restants > 1 ? 's' : ''}
                        </Typography>
                      </TableCell>



                      {/* Statut (Lu / Non lu) */}
                      <TableCell>
                        <Chip
                          label={notif.read ? 'Lu' : 'Non lu'}
                          size="small"
                          sx={{
                            backgroundColor: notif.read ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                            color: notif.read ? COLORS.state.success : COLORS.state.error,
                            fontWeight: '700', fontSize: '0.7rem', borderRadius: '6px'
                          }}
                        />
                      </TableCell>

                      {/* Actions */}
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          
                          {/* Mark as Read Checkmark */}
                          {!notif.read && (
                            <Tooltip title="Marquer comme lu">
                              <IconButton
                                size="small"
                                onClick={() => markAsRead(notif.id)}
                                sx={{
                                  color: COLORS.neutral.gray400,
                                  border: `1px solid ${COLORS.neutral.gray200}`,
                                  borderRadius: '6px',
                                  '&:hover': {
                                    color: COLORS.state.success,
                                    borderColor: COLORS.state.success,
                                    backgroundColor: 'rgba(76, 175, 80, 0.05)'
                                  }
                                }}
                              >
                                <Check size={16} />
                              </IconButton>
                            </Tooltip>
                          )}

                          {/* Profile Redirection */}
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => handleNotificationClick(notif)}
                            endIcon={<ArrowRight size={12} />}
                            sx={{
                              borderColor: COLORS.neutral.gray300,
                              color: COLORS.neutral.gray700,
                              borderRadius: '8px',
                              textTransform: 'none',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              '&:hover': {
                                borderColor: COLORS.primary.main,
                                color: '#000',
                                backgroundColor: COLORS.primary.main
                              }
                            }}
                          >
                            Profil
                          </Button>

                        </Box>
                      </TableCell>

                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={filteredNotifications.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            labelRowsPerPage="Lignes par page"
            sx={{ mt: 2, borderTop: `1px solid ${COLORS.neutral.gray100}` }}
          />
        </>
      ) : (
        /* ── ETAT VIDE ── */
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 3, bgcolor: COLORS.neutral.gray100 }}>
            <Bell size={40} color={COLORS.neutral.gray400} />
          </Avatar>
          <Typography variant="h6" sx={{ color: COLORS.neutral.gray900, fontWeight: '700' }}>
            Aucune notification en cours
          </Typography>
          <Typography sx={{ color: COLORS.neutral.gray500, maxWidth: 300, mx: 'auto', mt: 1 }}>
            {filterTab === 'unread' 
              ? "Toutes vos notifications ont été lues. Bon travail !"
              : "Il n'y a pas d'abonnement proche de l'expiration pour les filtres sélectionnés."}
          </Typography>
        </Box>
      )}

    </Box>
  );
};

export default NotificationsPage;
