import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Grid,
  Divider
} from '@mui/material';
import {
  Receipt,
  Payment,
  CalendarToday,
  AttachMoney,
  PendingActions
} from '@mui/icons-material';
import axios from 'axios';
import './HistoriquePaiment.css';

const HistoriquePaiment = () => {
  const [paiements, setPaiements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const token = localStorage.getItem('authToken');

  // Récupérer l'ID de l'adhérent depuis l'URL (ex: /profile/52)
  const { id } = useParams(); // Cela récupère le "52" depuis l'URL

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
    const fetchHistoriquePaiements = async () => {
      if (!id) {
        setError('ID adhérent non trouvé dans l\'URL');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.get(`${API_BASE_URL}/paiements/historique/${id}`
          , {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
          , {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        setPaiements(response.data);
      } catch (err) {
        console.error('Erreur lors du chargement des paiements:', err);
        setError('Erreur lors du chargement de l\'historique des paiements');
      } finally {
        setLoading(false);
      }
    };

    fetchHistoriquePaiements();
  }, [id]); // Dépendance sur l'ID de l'URL

  // Calcul des statistiques
  const stats = {
    totalPaiements: paiements.length,
    totalPaye: paiements.reduce((sum, p) => sum + parseFloat(p.avance_paiement || 0), 0),
    totalRestant: paiements.reduce((sum, p) => sum + parseFloat(p.reste_a_payer || 0), 0),
    completementPayes: paiements.filter(p => p.statut_paiement === 'Payé').length,
    avecAcompte: paiements.filter(p => p.statut_paiement === 'Acompte').length
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  // Fonction pour formater le montant
  const formatMontant = (montant) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'TND'
    }).format(montant);
  };

  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (statut) => {
    switch (statut) {
      case 'Payé': return 'success';
      case 'Acompte': return 'warning';
      case 'Impayé': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight={400}
        sx={{ backgroundColor: styles.neutral.white }}
      >
        <CircularProgress sx={{ color: styles.primary.color }} />
        <Typography variant="body1" sx={{ ml: 2, color: styles.neutral.gray700 }}>
          Chargement de l'historique pour l'adhérent #{id}...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert
        severity="error"
        sx={{
          mt: 2,
          backgroundColor: '#FEF2F2',
          color: styles.state.error,
          border: `1px solid ${styles.state.error}20`
        }}
      >
        {error}
      </Alert>
    );
  }

  return (
    <Box className='box-historique-paiements'>
      {/* En-tête avec ID adhérent */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={4}
        sx={{
          p: 3,
          backgroundColor: styles.neutral.white,
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          border: `1px solid ${styles.neutral.gray200}`
        }}
      >
        <Typography
          variant="h4"
          gutterBottom
          className='historique-paiements'
        >
          Historique des Paiements
        </Typography>
      </Box>

      {/* Cartes de statistiques */}
      <Grid container spacing={3} sx={{ mb: 4 }}>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{
            backgroundColor: styles.neutral.white,
            border: `1px solid ${styles.neutral.gray200}`,
            borderRadius: '12px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            transition: 'transform 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 8px 12px -1px ${styles.state.success}20`
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <PendingActions sx={{
                fontSize: 40,
                color: styles.state.success,
                mb: 1
              }} />
              <Typography
                variant="h5"
                fontWeight="bold"
                sx={{ color: styles.state.success }}
              >
                {formatMontant(stats.totalPaye)}
              </Typography>
              <Typography variant="body2" sx={{ color: styles.neutral.gray600, width: "110px", height: "40px" }}>
                Total Payé
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{
            backgroundColor: styles.neutral.white,
            border: `1px solid ${styles.neutral.gray200}`,
            borderRadius: '12px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            transition: 'transform 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 8px 12px -1px ${styles.state.warning}20`
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <PendingActions sx={{
                fontSize: 40,
                color: styles.state.warning,
                mb: 1
              }} />
              <Typography
                variant="h5"
                fontWeight="bold"
                sx={{ color: styles.state.warning }}
              >
                {formatMontant(stats.totalRestant)}
              </Typography>
              <Typography variant="body2" sx={{ color: styles.neutral.gray600, width: "110px", height: "40px" }}>
                Restant à Payer
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{
            backgroundColor: styles.neutral.white,
            border: `1px solid ${styles.neutral.gray200}`,
            borderRadius: '12px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            transition: 'transform 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 8px 12px -1px ${styles.state.success}20`
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Chip
                label={stats.completementPayes}
                sx={{
                  backgroundColor: styles.state.success,
                  color: styles.neutral.white,
                  fontWeight: '600'
                }}
                size="small"
              />
              <Typography variant="body2" sx={{ color: styles.neutral.gray600, mt: 1, width: "140px", height: "87px" }}>
                Complètement <br /> Payés
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{
            backgroundColor: styles.neutral.white,
            border: `1px solid ${styles.neutral.gray200}`,
            borderRadius: '12px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            transition: 'transform 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 8px 12px -1px ${styles.state.warning}20`
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Chip
                label={stats.avecAcompte}
                sx={{
                  backgroundColor: styles.state.warning,
                  color: styles.neutral.white,
                  fontWeight: '600'
                }}
                size="small"
              />
              <Typography variant="body2" sx={{ color: styles.neutral.gray600, mt: 1, width: "140px", height: "87px" }}>
                Avec Acompte
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card sx={{
            backgroundColor: styles.neutral.white,
            border: `1px solid ${styles.neutral.gray200}`,
            borderRadius: '12px',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
            transition: 'transform 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 8px 12px -1px ${styles.primary.light}80`
            }
          }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Payment sx={{
                fontSize: 40,
                color: styles.primary.color,
                mb: 1
              }} />
              <Typography
                variant="h5"
                fontWeight="bold"
                sx={{ color: styles.primary.dark }}
              >
                {stats.totalPaiements}
              </Typography>
              <Typography variant="body2" sx={{ color: styles.neutral.gray600, width: "140px", height: "40px" }}>
                Total Paiements
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Divider sx={{
        mb: 3,
        borderColor: styles.neutral.gray300,
        borderWidth: '1px'
      }} />

      {/* Tableau des paiements */}
      {paiements.length === 0 ? (
        <Paper sx={{
          p: 4,
          textAlign: 'center',
          backgroundColor: styles.neutral.white,
          border: `1px solid ${styles.neutral.gray200}`,
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
        }}>
          <Typography variant="h6" sx={{ color: styles.neutral.gray600 }}>
            Aucun paiement trouvé pour l'adhérent
          </Typography>
          <Typography variant="body2" sx={{ color: styles.neutral.gray500, mt: 1 }}>
            Cet adhérent n'a effectué aucun paiement pour le moment.
          </Typography>
        </Paper>
      ) : (
        <TableContainer
          component={Paper}
          sx={{
            backgroundColor: styles.neutral.white,
            border: `1px solid ${styles.neutral.gray200}`,
            borderRadius: '12px',
            overflowX: 'auto',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
          }}
        >
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{
              backgroundColor: styles.primary.color
            }}>
              <TableRow>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Date Paiement
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Cours/Groupe
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Période
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Montant Total
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Avance Payée
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Reste à payer
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Type Paiement
                </TableCell>
                <TableCell sx={{
                  color: styles.neutral.white,
                  fontWeight: 'bold',
                  fontSize: '0.875rem',
                  py: 2
                }}>
                  Statut
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paiements.map((paiement, index) => (
                <TableRow
                  key={paiement.id}
                  sx={{
                    backgroundColor: index % 2 === 0 ? styles.neutral.white : styles.neutral.gray50,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: styles.primary.light
                    },
                    borderBottom: `1px solid ${styles.neutral.gray200}`
                  }}
                >
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <CalendarToday sx={{
                        fontSize: 16,
                        color: styles.neutral.gray500
                      }} />
                      <Typography sx={{ color: styles.neutral.gray800 }}>
                        {formatDate(paiement.date_paiement)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold" sx={{ color: styles.neutral.gray800 }}>
                        {paiement.cours_nom || 'N/A'}
                      </Typography>
                      {paiement.groupe_nom && (
                        <Typography variant="caption" sx={{ color: styles.neutral.gray600 }}>
                          {paiement.groupe_nom}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" sx={{ color: styles.neutral.gray700 }}>
                        Du {formatDate(paiement.date_debut)}
                      </Typography>
                      <Typography variant="body2" sx={{ color: styles.neutral.gray700 }}>
                        Au {formatDate(paiement.date_fin)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: styles.neutral.gray500 }}>
                        {paiement.durer_mois} mois
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" sx={{ color: styles.primary.dark }}>
                      {formatMontant(paiement.prix_ttc)}
                    </Typography>
                    {paiement.remise > 0 && (
                      <Typography variant="caption" sx={{ color: styles.state.success }}>
                        -{paiement.remise}% remise
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {(() => {
                      try {
                        const versements = JSON.parse(paiement.details_versements || '[]');
                        if (versements && versements.length > 0) {
                          return (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: '220px' }}>
                              {versements.map((v, i) => (
                                <Box 
                                  key={v.id || i} 
                                  sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'space-between',
                                    gap: 1, 
                                    fontSize: '0.75rem',
                                    color: styles.neutral.gray700,
                                    backgroundColor: styles.neutral.gray100,
                                    border: `1px solid ${styles.neutral.gray200}`,
                                    borderRadius: '6px',
                                    px: 1,
                                    py: 0.4
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <Typography variant="caption" sx={{ fontWeight: '700', color: styles.neutral.gray800 }}>
                                      {v.date_versement}
                                    </Typography>
                                    <Chip 
                                      label={v.type_paiement} 
                                      size="small" 
                                      sx={{ 
                                        height: '14px', 
                                        fontSize: '0.6rem', 
                                        fontWeight: '600',
                                        backgroundColor: styles.primary.light,
                                        color: styles.primary.dark,
                                        px: 0.5
                                      }} 
                                    />
                                  </Box>
                                  <Typography variant="caption" sx={{ color: styles.state.success, fontWeight: '800' }}>
                                    {formatMontant(v.montant)}
                                  </Typography>
                                </Box>
                              ))}
                              
                              <Typography variant="caption" fontWeight="bold" sx={{ color: styles.state.success, mt: 0.5, alignSelf: 'flex-end' }}>
                                Total payé: {formatMontant(paiement.avance_paiement || 0)}
                              </Typography>
                            </Box>
                          );
                        }
                      } catch (e) {
                        console.error('Error parsing versements', e);
                      }
                      
                      return (
                        <Typography variant="body2" fontWeight="bold" sx={{ color: styles.state.success }}>
                          {formatMontant(paiement.avance_paiement || 0)}
                        </Typography>
                      );
                    })()}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold" sx={{ color: parseFloat(paiement.reste_a_payer) > 0 ? styles.state.warning : styles.neutral.gray600 }}>
                      {formatMontant(paiement.reste_a_payer || 0)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={paiement.type_paiement}
                      size="small"
                      variant="outlined"
                      sx={{
                        borderColor: styles.primary.color,
                        color: styles.primary.dark,
                        backgroundColor: styles.primary.light,
                        fontWeight: '500'
                      }}
                    />
                    {paiement.banque && (
                      <Typography
                        variant="caption"
                        display="block"
                        sx={{ color: styles.neutral.gray600, mt: 0.5 }}
                      >
                        {paiement.banque}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={paiement.statut_paiement}
                      sx={{
                        backgroundColor:
                          paiement.statut_paiement === 'Payé' ? `${styles.state.success}20` :
                            paiement.statut_paiement === 'Acompte' ? `${styles.state.warning}20` :
                              `${styles.state.error}20`,
                        color:
                          paiement.statut_paiement === 'Payé' ? styles.state.success :
                            paiement.statut_paiement === 'Acompte' ? styles.state.warning :
                              styles.state.error,
                        fontWeight: '600',
                        border: 'none'
                      }}
                      size="small"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Détails supplémentaires */}
      {paiements.some(p => p.details_paiement) && (
        <Paper sx={{
          p: 3,
          mt: 3,
          backgroundColor: styles.neutral.white,
          border: `1px solid ${styles.neutral.gray200}`,
          borderRadius: '12px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
        }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{
              color: styles.primary.dark,
              borderBottom: `2px solid ${styles.primary.light}`,
              pb: 1,
              mb: 2
            }}
          >
            Détails des Paiements - Adhérent #{id}
          </Typography>
          {paiements
            .filter(p => p.details_paiement)
            .map((paiement) => (
              <Box
                key={paiement.id}
                sx={{
                  mb: 2,
                  p: 2,
                  backgroundColor: styles.neutral.gray50,
                  borderRadius: '8px',
                  border: `1px solid ${styles.neutral.gray200}`
                }}
              >
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  sx={{ color: styles.primary.dark }}
                >
                  Paiement du {formatDate(paiement.date_paiement)} - {paiement.cours_nom}
                </Typography>
                <Typography variant="body2" sx={{ color: styles.neutral.gray700, mt: 0.5 }}>
                  {paiement.details_paiement}
                </Typography>
              </Box>
            ))
          }
        </Paper>
      )}
    </Box>
  );
};

export default HistoriquePaiment;