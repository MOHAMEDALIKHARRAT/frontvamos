import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Fade,
  Chip,
  Divider,
  Avatar,
  Stack
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  AccessTime as DurationIcon,
  FitnessCenter as ActivityIcon,
  AttachMoney as MoneyIcon,
  Payment as PaymentIcon,
  AccountBalance as BankIcon
} from '@mui/icons-material';

// Fonction pour formater la date
const formatDateForDisplay = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const ConfirmationAbonnement = ({
  formData,
  paymentTypes,
  adherents,
  adherentSelections,
  cours,
  pricing
}) => {
  const selectedPayment = paymentTypes.find(t => t.value === formData.type_paiement);
  const selectedAdherents = adherents.filter(a => formData.adherent_ids.includes(a.id));
  const displayPrixTtc = pricing ? pricing.finalPrice : formData.prix_ttc;

  const getCoursName = (coursId) => {
    const coursItem = cours.find(c => c.id === coursId);
    return coursItem ? coursItem.nom : 'Non spécifié';
  };

  return (
    <Fade in={true}>
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        {/* En-tête de confirmation */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              mx: 'auto',
              mb: 2,
              background: '#000000',
              color: '#ffffff',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)'
            }}
          >
            <PaymentIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h4" gutterBottom fontWeight="700" color="#000000">
            Confirmation
          </Typography>
          <Typography variant="h6" color="#666666" sx={{ mb: 1 }}>
            Vérifiez les informations avant de finaliser
          </Typography>
          <Typography variant="body1" color="#666666">
            Tous les détails de l'abonnement sont affichés ci-dessous
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Colonne gauche - Informations principales */}
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                height: '100%',
                background: '#000000',
                color: '#ffffff',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                border: '1px solid #d4af37'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#d4af37' }}>
                <CalendarIcon /> Période d'abonnement 
              </Typography>
              
              <Stack spacing={2} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Date de début:</Typography>
                  <Chip 
                    label={formatDateForDisplay(formData.date_debut)} 
                    size="small"
                    sx={{ 
                      background: 'rgba(212, 175, 55, 0.2)', 
                      color: '#ffffff',
                      border: '1px solid #d4af37'
                    }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Date de fin:</Typography>
                  <Chip 
                    label={formatDateForDisplay(formData.date_fin)} 
                    size="small"
                    sx={{ 
                      background: 'rgba(212, 175, 55, 0.2)', 
                      color: '#ffffff',
                      border: '1px solid #d4af37'
                    }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Durée:</Typography>
                  <Chip 
                    label={`${formData.durer_mois} mois`} 
                    size="small"
                    sx={{ 
                      background: 'rgba(212, 175, 55, 0.2)', 
                      color: '#ffffff',
                      border: '1px solid #d4af37'
                    }}
                  />
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Colonne droite - Détails financiers */}
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                height: '100%',
                background: '#ffffff',
                borderRadius: 3,
                border: '2px solid',
                borderColor: '#000000',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#000000' }}>
                <MoneyIcon /> Détails financiers
              </Typography>
              
              <Stack spacing={2} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="#666666">Prix total:</Typography>
                  <Typography variant="h6" color="#000000" fontWeight="600">
                    {displayPrixTtc} DT
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="#666666">Avance:</Typography>
                  <Typography variant="h6" color="#2e7d32" fontWeight="600">
                    {formData.avance_paiement || '0'} DT
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="#666666">Méthode:</Typography>
                  <Chip 
                    label={selectedPayment?.label} 
                    sx={{
                      backgroundColor: '#000000',
                      color: '#ffffff',
                      border: '1px solid #d4af37'
                    }}
                    variant="filled"
                    size="small"
                  />
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Section Adhérents */}
          <Grid item xs={12}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                background: '#ffffff',
                borderRadius: 3,
                border: '2px solid',
                borderColor: '#000000',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#000000' }}>
                <PersonIcon sx={{ color: '#000000' }} /> Adhérents sélectionnés ({selectedAdherents.length})
              </Typography>
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {selectedAdherents.map((adherent) => (
                  <Grid item xs={12} sm={6} key={adherent.id}>
                    <Paper
                      sx={{
                        p: 2,
                        background: 'rgba(0, 0, 0, 0.03)',
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: '#000000'
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight="600" color="#000000">
                        {adherent.nom} {adherent.prenom}
                      </Typography>
                      <Typography variant="body2" color="#666666">
                        {adherent.telephone}
                      </Typography>
                      
                      {adherentSelections[adherent.id]?.cours && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="#666666" display="block">
                            Cours sélectionnés:
                          </Typography>
                          {adherentSelections[adherent.id].cours.map((coursSel, index) => (
                            <Chip
                              key={index}
                              label={getCoursName(coursSel.cours_id)}
                              size="small"
                              sx={{ 
                                mt: 0.5, 
                                mr: 0.5,
                                color: '#000000',
                                borderColor: '#000000',
                                backgroundColor: 'transparent'
                              }}
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      )}
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* Section Informations de paiement détaillées */}
          {(formData.type_paiement === 'cheque' || formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && (
            <Grid item xs={12}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 3, 
                  background: '#ffffff',
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: '#000000',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#000000' }}>
                  <BankIcon sx={{ color: '#000000' }} /> Informations de paiement
                </Typography>
                
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {formData.nom && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="#666666">Nom:</Typography>
                      <Typography variant="body1" fontWeight="500" color="#000000">
                        {formData.nom}
                      </Typography>
                    </Grid>
                  )}
                  
                  {formData.type_paiement === 'cheque' && formData.date_dechiance && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="#666666">Date d'échéance:</Typography>
                      <Typography variant="body1" fontWeight="500" color="#000000">
                        {formatDateForDisplay(formData.date_dechiance)}
                      </Typography>
                    </Grid>
                  )}
                  
                  {(formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && formData.numero_compte && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="#666666">Numéro de compte:</Typography>
                      <Typography variant="body1" fontWeight="500" color="#000000">
                        {formData.numero_compte}
                      </Typography>
                    </Grid>
                  )}
                  
                  {(formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && formData.banque && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="#666666">Banque:</Typography>
                      <Typography variant="body1" fontWeight="500" color="#000000">
                        {formData.banque}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            </Grid>
          )}

          {/* Section Résumé final */}
          <Grid item xs={12}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                background: '#000000',
                color: '#ffffff',
                borderRadius: 3,
                textAlign: 'center',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                border: '1px solid #d4af37'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ color: '#d4af37' }}>
                Résumé final
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                {selectedAdherents.length} adhérent(s) • {formData.durer_mois} mois • {formData.nombre_activiter} activité(s)
              </Typography>
              <Typography variant="h5" sx={{ mt: 1, fontWeight: 700, color: '#ffffff' }}>
                Total: {formData.prix_ttc} DT
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Fade>
  );
};

export default ConfirmationAbonnement;