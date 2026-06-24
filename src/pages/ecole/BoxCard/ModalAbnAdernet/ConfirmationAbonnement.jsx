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
  cours
}) => {
  const selectedPayment = paymentTypes.find(t => t.value === formData.type_paiement);
  const selectedAdherents = adherents.filter(a => formData.adherent_ids.includes(a.id));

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
              background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
              boxShadow: '0 8px 25px rgba(76, 175, 80, 0.3)'
            }}
          >
            <PaymentIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h4" gutterBottom fontWeight="700" color="success.main">
            Confirmation
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            Vérifiez les informations avant de finaliser
          </Typography>
          <Typography variant="body1" color="text.secondary">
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
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarIcon /> Période d'abonnement
              </Typography>
              
              <Stack spacing={2} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Date de début:</Typography>
                  <Chip 
                    label={formatDateForDisplay(formData.date_debut)} 
                    size="small"
                    sx={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Date de fin:</Typography>
                  <Chip 
                    label={formatDateForDisplay(formData.date_fin)} 
                    size="small"
                    sx={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Durée:</Typography>
                  <Chip 
                    label={`${formData.durer_mois} mois`} 
                    size="small"
                    sx={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}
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
                background: 'white',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
                <MoneyIcon /> Détails financiers
              </Typography>
              
              <Stack spacing={2} sx={{ mt: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Prix total:</Typography>
                  <Typography variant="h6" color="primary.main" fontWeight="600">
                    {formData.prix_ttc} DT
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Avance:</Typography>
                  <Typography variant="h6" color="success.main" fontWeight="600">
                    {formData.avance_paiement || '0'} DT
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" color="text.secondary">Méthode:</Typography>
                  <Chip 
                    label={selectedPayment?.label} 
                    color={selectedPayment?.color}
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
                background: 'white',
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PersonIcon /> Adhérents sélectionnés  ({selectedAdherents.length})
              </Typography>
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {selectedAdherents.map((adherent) => (
                  <Grid item xs={12} sm={6} key={adherent.id}>
                    <Paper
                      sx={{
                        p: 2,
                        background: 'rgba(103, 58, 183, 0.05)',
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Typography variant="subtitle2" fontWeight="600">
                        {adherent.nom} {adherent.prenom}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {adherent.telephone}
                      </Typography>
                      
                      {adherentSelections[adherent.id]?.cours && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary" display="block">
                            Cours sélectionnés:
                          </Typography>
                          {adherentSelections[adherent.id].cours.map((coursSel, index) => (
                            <Chip
                              key={index}
                              label={getCoursName(coursSel.cours_id)}
                              size="small"
                              sx={{ mt: 0.5, mr: 0.5 }}
                              color="primary"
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
                  background: 'white',
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <BankIcon /> Informations de paiement
                </Typography>
                
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {formData.nom && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Nom:</Typography>
                      <Typography variant="body1" fontWeight="500">
                        {formData.nom}
                      </Typography>
                    </Grid>
                  )}
                  
                  {formData.type_paiement === 'cheque' && formData.date_dechiance && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Date d'échéance:</Typography>
                      <Typography variant="body1" fontWeight="500">
                        {formatDateForDisplay(formData.date_dechiance)}
                      </Typography>
                    </Grid>
                  )}
                  
                  {(formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && formData.numero_compte && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Numéro de compte:</Typography>
                      <Typography variant="body1" fontWeight="500">
                        {formData.numero_compte}
                      </Typography>
                    </Grid>
                  )}
                  
                  {(formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && formData.banque && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Banque:</Typography>
                      <Typography variant="body1" fontWeight="500">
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
                background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
                color: 'white',
                borderRadius: 3,
                textAlign: 'center',
                boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)'
              }}
            >
              <Typography variant="h6" gutterBottom>
                Résumé final
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                {selectedAdherents.length} adhérent(s) • {formData.durer_mois} mois • {formData.nombre_activiter} activité(s)
              </Typography>
              <Typography variant="h5" sx={{ mt: 1, fontWeight: 700 }}>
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