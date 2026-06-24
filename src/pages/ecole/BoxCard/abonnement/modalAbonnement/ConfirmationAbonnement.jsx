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
  Stack,
  Alert
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  AccessTime as DurationIcon,
  FitnessCenter as ActivityIcon,
  AttachMoney as MoneyIcon,
  Payment as PaymentIcon,
  AccountBalance as BankIcon,
  Percent as PercentIcon,
  TrendingDown as DiscountIcon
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

// Fonction pour calculer le prix avant remise
const calculerPrixAvantRemise = (prixApresRemise, remisePourcentage) => {
  if (!prixApresRemise || parseFloat(prixApresRemise) <= 0) return '0.00';
  if (!remisePourcentage || parseFloat(remisePourcentage) <= 0) return parseFloat(prixApresRemise).toFixed(2);
  
  const prixFinal = parseFloat(prixApresRemise);
  const remise = parseFloat(remisePourcentage);
  
  // Formule: prixFinal = prixInitial - (prixInitial * remise / 100)
  // Donc: prixInitial = prixFinal / (1 - remise/100)
  const prixInitial = prixFinal / (1 - remise/100);
  
  return Math.max(0, prixInitial).toFixed(2);
};

// Fonction pour calculer le montant de la remise en valeur
const calculerMontantRemise = (prixInitial, prixFinal) => {
  const prixInit = parseFloat(prixInitial);
  const prixFin = parseFloat(prixFinal);
  
  if (prixInit <= 0 || prixFin <= 0) return '0.00';
  
  const montantRemise = prixInit - prixFin;
  return Math.max(0, montantRemise).toFixed(2);
};

const ConfirmationAbonnement = ({
  formData,
  paymentTypes,
  adherents,
  adherentSelections
}) => {
  const selectedPayment = paymentTypes.find(t => t.value === formData.type_paiement);
  const selectedAdherents = adherents.filter(a => formData.adherent_ids.includes(a.id));
  
  // Calculer les prix
  const prixApresRemise = formData.prix_ttc || '0.00';
  const remisePourcentage = formData.remise || '0';
  const prixAvantRemise = calculerPrixAvantRemise(prixApresRemise, remisePourcentage);
  const montantRemise = calculerMontantRemise(prixAvantRemise, prixApresRemise);
  const remiseActive = parseFloat(remisePourcentage) > 0;

  // Fonction sécurisée pour obtenir le nom du cours
  const getCoursName = (coursSelection) => {
    if (!coursSelection) return 'Non spécifié';
    
    // Essayer d'abord avec cours_nom (si disponible dans la sélection)
    if (coursSelection.cours_nom) {
      return coursSelection.cours_nom;
    }
    
    // Ensuite avec ecole_nom
    if (coursSelection.ecole_nom) {
      return coursSelection.ecole_nom;
    }
    
    // En dernier recours, afficher l'ID
    return coursSelection.cours_id ? `Cours ${coursSelection.cours_id}` : 'Non spécifié';
  };

  // Fonction pour obtenir le nom de l'école
  const getEcoleName = (coursSelection) => {
    if (!coursSelection) return 'Non spécifié';
    
    if (coursSelection.ecole_nom) {
      return coursSelection.ecole_nom;
    }
    
    return coursSelection.ecole_id ? `École ${coursSelection.ecole_id}` : 'Non spécifié';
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
              background: 'linear-gradient(135deg, #d4af37 0%, #b8941f 100%)',
              boxShadow: '0 8px 25px rgba(212, 175, 55, 0.3)'
            }}
          >
            <PaymentIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography variant="h4" gutterBottom fontWeight="700" sx={{ color: '#d4af37' }}>
            Confirmation
          </Typography>
          <Typography variant="h6" sx={{ color: '#000', mb: 1 }}>
            Vérifiez les informations avant de finaliser
          </Typography>
          <Typography variant="body1" sx={{ color: '#000' }}>
            Tous les détails de l'abonnement sont affichés ci-dessous
          </Typography>
        </Box>
        

        <Grid container spacing={3}>
          {/* Colonne gauche - Informations principales */}


          {/* Colonne droite - Détails financiers */}
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                height: '100%',
                background: '#fff',
                borderRadius: 3,
                border: '2px solid',
                borderColor: '#d4af37',
                boxShadow: '0 8px 32px rgba(212, 175, 55, 0.1)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#d4af37' }}>
                <MoneyIcon /> Détails financiers
              </Typography>
              
              <Stack spacing={2} sx={{ mt: 2 }}>
                {/* Prix avant remise */}
                {remiseActive && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#000' }}>
                      <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <MoneyIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                        Prix avant remise:
                      </Box>
                    </Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        textDecoration: 'line-through',
                        color: '#666',
                        fontWeight: '500'
                      }}
                    >
                      {prixAvantRemise} DT
                    </Typography>
                  </Box>
                )}
                
                {/* Remise en pourcentage et montant */}
                {remiseActive && (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: '#000' }}>
                        <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PercentIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                          Remise:
                        </Box>
                      </Typography>
                      <Chip 
                        label={`${remisePourcentage}%`}
                        size="small"
                        sx={{ 
                          background: '#d4af37', 
                          color: '#000',
                          fontWeight: '600',
                          border: '1px solid #000'
                        }}
                      />
                    </Box>
                    
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ color: '#000' }}>
                        <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <DiscountIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                          Économie:
                        </Box>
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#d4af37', fontWeight: '600' }}>
                        -{montantRemise} DT
                      </Typography>
                    </Box>
                    
                    <Divider sx={{ my: 1, borderColor: '#d4af37' }} />
                  </>
                )}
                
                
                {/* Prix après remise */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ color: '#000' }}>
                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <MoneyIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                      Prix final:
                    </Box>
                  </Typography>
                  <Typography variant="h6" sx={{ color: '#d4af37', fontWeight: '600' }}>
                    {prixApresRemise} DT
                  </Typography>
                </Box>
                
                {/* Avance */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ color: '#000' }}>
                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PaymentIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                      Avance:
                    </Box>
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#d4af37', fontWeight: '600' }}>
                    {formData.avance_paiement || '0'} DT
                  </Typography>
                </Box>
                
                {/* Méthode de paiement */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ color: '#000' }}>
                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <PaymentIcon sx={{ fontSize: 16, color: '#d4af37' }} />
                      Méthode:
                    </Box>
                  </Typography>
                  <Chip 
                    label={selectedPayment?.label || 'Non spécifié'} 
                    sx={{ 
                      background: '#d4af37', 
                      color: '#000',
                      fontWeight: '600'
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
                background: '#fff',
                borderRadius: 3,
                border: '2px solid',
                borderColor: '#000',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
              }}
            >
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#000' }}>
                <PersonIcon sx={{ color: '#d4af37' }} /> Adhérents sélectionnés ({selectedAdherents.length})
              </Typography>
              
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {selectedAdherents.map((adherent) => {
                  const adherentSelection = adherentSelections[adherent.id];
                  const coursSelections = adherentSelection?.cours || [];
                  
                  return (
                    <Grid item xs={12} sm={6} key={adherent.id}>
                      <Paper
                        sx={{
                          p: 2,
                          background: 'rgba(212, 175, 55, 0.05)',
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: '#d4af37'
                        }}
                      >
                        <Typography variant="subtitle2" fontWeight="600" sx={{ color: '#000' }}>
                          {adherent.nom} {adherent.prenom}
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#666' }}>
                          Tél: {adherent.phone || adherent.telephone || 'Non spécifié'}
                        </Typography>
                        
                        {coursSelections.length > 0 ? (
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" sx={{ color: '#666' }} display="block" gutterBottom>
                              Écoles et cours sélectionnés:
                            </Typography>
                            {coursSelections.map((coursSel, index) => (
                              <Box key={index} sx={{ mb: 1, p: 1, bgcolor: 'rgba(212, 175, 55, 0.02)', borderRadius: 1 }}>
                                <Typography variant="caption" fontWeight="600" display="block" sx={{ color: '#000' }}>
                                  Cours {index + 1}:
                                </Typography>
                                <Chip
                                  label={getEcoleName(coursSel)}
                                  size="small"
                                  sx={{ 
                                    mt: 0.5, 
                                    mr: 0.5,
                                    background: '#000',
                                    color: '#fff'
                                  }}
                                />
                                <Chip
                                  label={getCoursName(coursSel)}
                                  size="small"
                                  sx={{ 
                                    mt: 0.5,
                                    background: '#d4af37',
                                    color: '#000'
                                  }}
                                />
                              </Box>
                            ))}
                          </Box>
                        ) : (
                          <Typography variant="caption" sx={{ color: '#d4af37', mt: 1, display: 'block' }}>
                            Aucun cours sélectionné
                          </Typography>
                        )}
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Paper>
          </Grid>

                    <Grid item xs={12} md={6}>
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                height: '100%',
                background: 'linear-gradient(135deg, #000000 0%, #333333 100%)',
                color: '#fff',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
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
                    sx={{ 
                      background: 'rgba(212, 175, 55, 0.2)', 
                      color: '#d4af37',
                      border: '1px solid rgba(212, 175, 55, 0.3)'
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
                      color: '#d4af37',
                      border: '1px solid rgba(212, 175, 55, 0.3)'
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Nombre de Séances</Typography>
                  <Chip 
                    label={`${formData.nombre_seances} séances`} 
                    size="small"
                    sx={{ 
                      background: 'rgba(212, 175, 55, 0.2)', 
                      color: '#d4af37',
                      border: '1px solid rgba(212, 175, 55, 0.3)'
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
                      color: '#d4af37',
                      border: '1px solid rgba(212, 175, 55, 0.3)'
                    }}
                  />
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>Activités par adhérent:</Typography>
                  <Chip 
                    label={`${formData.nombre_activiter} cours`} 
                    size="small"
                    sx={{ 
                      background: 'rgba(212, 175, 55, 0.2)', 
                      color: '#d4af37',
                      border: '1px solid rgba(212, 175, 55, 0.3)'
                    }}
                  />
                </Box>
              </Stack>
            </Paper>
          </Grid>

          {/* Section Informations de paiement détaillées */}
          {(formData.type_paiement === 'cheque' || formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && (
            <Grid item xs={12}>
              <Paper 
                elevation={0}
                sx={{ 
                  p: 3, 
                  background: '#fff',
                  borderRadius: 3,
                  border: '2px solid',
                  borderColor: '#d4af37',
                  boxShadow: '0 8px 32px rgba(212, 175, 55, 0.1)'
                }}
              >
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#000' }}>
                  <BankIcon sx={{ color: '#d4af37' }} /> Informations de paiement
                </Typography>
                
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {formData.nom && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" sx={{ color: '#666' }}>Nom:</Typography>
                      <Typography variant="body1" fontWeight="500" sx={{ color: '#000' }}>
                        {formData.nom}
                      </Typography>
                    </Grid>
                  )}
                  
                  {formData.type_paiement === 'cheque' && formData.date_dechiance && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" sx={{ color: '#666' }}>Date d'échéance:</Typography>
                      <Typography variant="body1" fontWeight="500" sx={{ color: '#000' }}>
                        {formatDateForDisplay(formData.date_dechiance)}
                      </Typography>
                    </Grid>
                  )}
                  
                  {(formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && formData.numero_compte && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" sx={{ color: '#666' }}>Numéro de compte:</Typography>
                      <Typography variant="body1" fontWeight="500" sx={{ color: '#000' }}>
                        {formData.numero_compte}
                      </Typography>
                    </Grid>
                  )}
                  
                  {(formData.type_paiement === 'carte' || formData.type_paiement === 'virement') && formData.banque && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" sx={{ color: '#666' }}>Banque:</Typography>
                      <Typography variant="body1" fontWeight="500" sx={{ color: '#000' }}>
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
                background: 'linear-gradient(135deg, #000000 0%, #333333 100%)',
                color: '#fff',
                borderRadius: 3,
                textAlign: 'center',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                border: '1px solid #d4af37'
              }}
            >
              <Typography variant="h6" gutterBottom>
                Résumé final
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                {selectedAdherents.length} adhérent(s) • {formData.durer_mois} mois • {formData.nombre_activiter} activité(s) par adhérent
              </Typography>
              
              {/* Affichage du prix avec/sans remise */}
              <Box sx={{ mt: 2 }}>
                {remiseActive ? (
                  <>
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mb: 1 }}>
                      <Typography 
                        variant="body1" 
                        sx={{ 
                          textDecoration: 'line-through',
                          opacity: 0.8
                        }}
                      >
                        {prixAvantRemise} DT
                      </Typography>
                      <Chip 
                        label={`-${remisePourcentage}%`}
                        size="small"
                        sx={{ 
                          background: '#d4af37', 
                          color: '#000',
                          fontWeight: '600' 
                        }}
                      />
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#d4af37' }}>
                      Total après remise: {prixApresRemise} DT
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5, opacity: 0.9 }}>
                      Économie: {montantRemise} DT
                    </Typography>
                  </>
                ) : (
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#d4af37' }}>
                    Total: {prixApresRemise} DT
                  </Typography>
                )}
              </Box>
              
              {formData.avance_paiement && parseFloat(formData.avance_paiement) > 0 && (
                <Typography variant="body1" sx={{ mt: 2, opacity: 0.9 }}>
                  Avance: {formData.avance_paiement} DT
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Fade>
  );
};

export default ConfirmationAbonnement;