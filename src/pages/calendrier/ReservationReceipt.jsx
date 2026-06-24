import { useRef, useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Chip,
  Stack,
  Paper,
  CircularProgress
} from "@mui/material";
import {
  Print as PrintIcon,
  PictureAsPdf as PdfIcon,
  Close as CloseIcon,
  Payment as PaymentIcon
} from "@mui/icons-material";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import logoVamos from '../../assets/logo.png';

// Fonction pour formater la date (définie en dehors du composant)
const formatDate = (dateString) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    return "";
  }
};

// Fonction pour obtenir le libellé du type de paiement
const getTypePaiementLabel = (type) => {
  const types = {
    'espece': 'Espèce',
    'cheque': 'Chèque',
    'TPE': 'TPE',
    'virement': 'Virement',
    'carte': 'Carte'
  };
  return types[type] || type;
};

// Fonction pour masquer partiellement le numéro de compte (sécurité)
const maskNumeroCompte = (numero) => {
  if (!numero) return "";
  const cleaned = numero.replace(/\D/g, '');
  if (cleaned.length <= 4) return cleaned;
  return '****' + cleaned.slice(-4);
};

// Composant séparé pour l'historique des versements
const PaymentHistorySection = ({ reservationId }) => {
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    const loadPaymentHistory = async () => {
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL;
        const response = await fetch(`${API_BASE_URL}/api/reservation/versements/${reservationId}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
        if (response.ok) {
          const data = await response.json();
          setPaymentHistory(data);
        }
      } catch (err) {
        console.error('Erreur lors du chargement de l\'historique des versements:', err);
      } finally {
        setLoading(false);
      }
    };

    if (reservationId) {
      loadPaymentHistory();
    }
  }, [reservationId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (!paymentHistory || paymentHistory.length === 0) {
    return null;
  }

  const totalVersements = paymentHistory.reduce((sum, payment) => sum + parseFloat(payment.montant_verse), 0);

  return (
    <Box sx={{ p: 2, bgcolor: '#fff3cd', borderRadius: 1, mb: 3, borderLeft: '4px solid #ffc107' }}>
      <Typography variant="subtitle1" fontWeight="bold" gutterBottom color="#856404">
        <PaymentIcon sx={{ mr: 1, fontSize: 20 }} />
        HISTORIQUE DES VERSEMENTS
      </Typography>

      <Typography variant="body2" color="#856404" sx={{ mb: 2 }}>
        Total des versements: <strong>{totalVersements.toFixed(2)} DT</strong>
      </Typography>

      <Stack spacing={1}>
        {paymentHistory.map((payment, index) => (
          <Paper
            key={payment.id || index}
            elevation={1}
            sx={{
              p: 1.5,
              backgroundColor: 'white',
              borderLeft: '3px solid #28a745',
              borderRadius: 1
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
              <Box>
                <Typography variant="body2" fontWeight="bold">
                  {parseFloat(payment.montant_verse).toFixed(2)} DT
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {payment.date_versement ? formatDate(payment.date_versement) : 'Date non spécifiée'}
                </Typography>
              </Box>
              <Chip
                label={getTypePaiementLabel(payment.type_paiement_verse)}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Box>

            {/* Informations de paiement spécifiques */}
            {(payment.type_paiement_verse === 'cheque' || payment.type_paiement_verse === 'virement') && (
              <Box sx={{ mt: 1 }}>
                {payment.numero_compte && (
                  <Typography variant="caption" display="block">
                    <strong>N°:</strong> {payment.numero_compte}
                  </Typography>
                )}
                {payment.banque && (
                  <Typography variant="caption" display="block">
                    <strong>Banque:</strong> {payment.banque}
                  </Typography>
                )}
              </Box>
            )}

            {/* Détails du versement */}
            {payment.details_versement && (
              <Box sx={{ mt: 1, pt: 1, borderTop: '1px dashed #e0e0e0' }}>
                <Typography variant="caption" color="text.secondary">
                  <strong>Détails:</strong> {payment.details_versement}
                </Typography>
              </Box>
            )}
          </Paper>
        ))}
      </Stack>

      {paymentHistory.length > 0 && (
        <Box sx={{ mt: 2, pt: 1, borderTop: '1px solid #ffc107' }}>
          <Typography variant="body2" fontWeight="bold" color="#856404" textAlign="center">
            {paymentHistory.length} versement(s) effectué(s)
          </Typography>
        </Box>
      )}
    </Box>
  );
};

const ReservationReceipt = ({ reservation, onClose, open }) => {
  const receiptRef = useRef();

  // Fonction pour récupérer l'historique des versements
  const fetchPaymentHistory = async (reservationId) => {
    if (!reservationId) return [];
    
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_BASE_URL}/api/reservation/versements/${reservationId}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch (err) {
      console.error('Erreur lors du chargement de l\'historique des versements:', err);
    }
    return [];
  };

  const generateReservationPDF = async () => {
    if (!receiptRef.current) return;

    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgWidth / imgHeight;
      const pdfImgHeight = pdfWidth / ratio;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfImgHeight);
      
      // En-tête du PDF
      pdf.setFontSize(16);
      pdf.setTextColor(40, 40, 40);
      pdf.text('REÇU DE RÉSERVATION - VAMOS', pdfWidth / 2, 15, { align: 'center' });
      
      pdf.save(`reservation-${reservation.terrain}-${reservation.jour.replace(/\//g, '-')}.pdf`);
    } catch (error) {
      console.error('Erreur génération PDF:', error);
    }
  };

  const handlePrintReceipt = async () => {
    // Charger l'historique des versements avant l'impression
    if (reservation.id) {
      const paymentHistory = await fetchPaymentHistory(reservation.id);
      reservation.paymentHistory = paymentHistory;
    }

    const printContent = receiptRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    document.body.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reçu de Réservation - Vamos</title>
        <meta charset="UTF-8">
        <style>
          body { 
            font-family: 'Arial', sans-serif; 
            margin: 20px;
            background: white;
            color: #333;
          }
          .receipt-header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #efae16;
            padding-bottom: 15px;
          }
          .receipt-header h1 {
            color: #efae16;
            margin: 0 0 10px 0;
          }
          .receipt-details {
            margin: 20px 0;
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
            padding: 5px 0;
            border-bottom: 1px solid #f0f0f0;
          }
          .detail-label {
            font-weight: bold;
            color: #666;
          }
          .detail-value {
            color: #333;
          }
          .total-section {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .payment-info {
            background: #f0f8ff;
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
            border-left: 4px solid #db9a00;
          }
          .payment-history {
            background: #fff3cd;
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
            border-left: 4px solid #ffc107;
          }
          .payment-item {
            background: white;
            padding: 10px;
            margin: 8px 0;
            border-radius: 6px;
            border-left: 3px solid #28a745;
          }
          .payment-type {
            background: #007bff;
            color: white;
            padding: 2px 8px;
            border-radius: 12px;
            font-size: 12px;
            display: inline-block;
            margin-left: 10px;
          }
          @media print {
            body { margin: 15px; }
          }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
      </html>
    `;
    
    window.print();
    document.body.innerHTML = originalContent;
    location.reload();
  };

  if (!reservation) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Reçu de Réservation</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Box ref={receiptRef} sx={{ p: 3 }}>
          {/* En-tête du reçu */}
          <Box sx={{ textAlign: 'center', mb: 3, pb: 2, borderBottom: '2px solid #db9a00ff' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Box sx={{ width: 60, height: 60, mr: 2 }}>
                <img 
                  src={logoVamos} 
                  alt="Vamos Sfax Logo" 
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'contain'
                  }}
                />
              </Box>
              <Box>
                <Typography variant="h5" fontWeight="bold" >
                  VAMOS
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Centre de sports et loisirs
            </Typography>
            <Typography variant="h6" fontWeight="bold" color="#db9a00ff" sx={{ mt: 1 }}>
              REÇU DE RÉSERVATION
            </Typography>
            <Typography variant="body2" color="text.secondary">
              N° {reservation.id || new Date().getTime().toString().slice(-6)}
            </Typography>
          </Box>

          {/* Détails de la réservation */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" color="#db9a00ff" gutterBottom>
              DÉTAILS DE LA RÉSERVATION
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="medium">Terrain:</Typography>
                <Typography variant="body2">{reservation.terrain}</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="medium">Date:</Typography>
                <Typography variant="body2">{reservation.jour}</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="medium">Créneau:</Typography>
                <Typography variant="body2">{reservation.creneau}</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="medium">Client:</Typography>
                <Typography variant="body2">{reservation.client || "Non spécifié"}</Typography>
              </Box>
              
              {reservation.telephone && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontWeight="medium">Téléphone:</Typography>
                  <Typography variant="body2">{reservation.telephone}</Typography>
                </Box>
              )}
            </Box>
          </Box>

          {/* Détails financiers */}
          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom >
              DÉTAILS FINANCIERS
            </Typography>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Prix Total:</Typography>
                <Typography variant="body2">{parseFloat(reservation.prixTotal || 0).toFixed(2)} DT</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Avance Totale:</Typography>
                <Typography variant="body2" >{parseFloat(reservation.avance || 0).toFixed(2)} DT</Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #ccc', pt: 1, mt: 1 }}>
                <Typography variant="body2" fontWeight="bold">Reste à Payer:</Typography>
                <Typography variant="body2" fontWeight="bold" color="#db9a00ff">
                  {parseFloat((reservation.prixTotal || 0) - (reservation.avance || 0)).toFixed(2)} DT
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Historique des versements */}
          {reservation.id && (
            <PaymentHistorySection reservationId={reservation.id} />
          )}

          {/* Informations de paiement principale */}
          {(reservation.type_paiement && reservation.type_paiement !== 'espece') && (
            <Box sx={{ p: 2, bgcolor: '#f0f8ff', borderRadius: 1, mb: 3, borderLeft: '4px solid #db9a00' }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom color="#db9a00ff">
                INFORMATIONS DE PAIEMENT PRINCIPAL
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontWeight="medium">Méthode de paiement:</Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {getTypePaiementLabel(reservation.type_paiement)}
                  </Typography>
                </Box>

                {/* Informations spécifiques au chèque */}
                {reservation.type_paiement === 'cheque' && (
                  <>
                    {reservation.numero_compte && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">N° de chèque:</Typography>
                        <Typography variant="body2">{reservation.numero_compte}</Typography>
                      </Box>
                    )}
                    
                    {reservation.date_dechiance && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Date d'échéance:</Typography>
                        <Typography variant="body2">{formatDate(reservation.date_dechiance)}</Typography>
                      </Box>
                    )}
                    
                    {reservation.nom && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Titulaire:</Typography>
                        <Typography variant="body2">{reservation.nom}</Typography>
                      </Box>
                    )}
                    
                    {reservation.banque && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Banque:</Typography>
                        <Typography variant="body2">{reservation.banque}</Typography>
                      </Box>
                    )}
                  </>
                )}

                {/* Informations spécifiques au TPE */}
                {reservation.type_paiement === 'TPE' && (
                  <>
                    {reservation.numero_compte && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">N° de compte:</Typography>
                        <Typography variant="body2">{maskNumeroCompte(reservation.numero_compte)}</Typography>
                      </Box>
                    )}
                    
                    {reservation.nom && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Titulaire de la carte:</Typography>
                        <Typography variant="body2">{reservation.nom}</Typography>
                      </Box>
                    )}
                    
                    {reservation.banque && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Banque:</Typography>
                        <Typography variant="body2">{reservation.banque}</Typography>
                      </Box>
                    )}
                  </>
                )}

                {/* Informations spécifiques au virement */}
                {reservation.type_paiement === 'virement' && (
                  <>
                    {reservation.numero_compte && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">N° de compte:</Typography>
                        <Typography variant="body2">{maskNumeroCompte(reservation.numero_compte)}</Typography>
                      </Box>
                    )}
                    
                    {reservation.nom && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Bénéficiaire:</Typography>
                        <Typography variant="body2">{reservation.nom}</Typography>
                      </Box>
                    )}
                    
                    {reservation.banque && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2" fontWeight="medium">Banque:</Typography>
                        <Typography variant="body2">{reservation.banque}</Typography>
                      </Box>
                    )}
                  </>
                )}
              </Box>
            </Box>
          )}

          {/* Méthode de paiement Espèce */}
          {/* {(!reservation.type_paiement || reservation.type_paiement === 'espece') && (
            <Box sx={{ p: 2, bgcolor: '#f0f8ff', borderRadius: 1, mb: 3, borderLeft: '4px solid #db9a00' }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom color="#db9a00ff">
                INFORMATIONS DE PAIEMENT PRINCIPAL
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="medium">Méthode de paiement:</Typography>
                <Typography variant="body2" fontWeight="bold">Espèce</Typography>
              </Box>
            </Box>
          )} */}

          {/* Remarque */}
          {reservation.remarque && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom color="#db9a00ff">
                REMARQUE
              </Typography>
              <Typography variant="body2">{reservation.remarque}</Typography>
            </Box>
          )}

          {/* Pied de page */}
          <Box sx={{ textAlign: 'center', pt: 2, borderTop: '1px dashed #e0e0e0' }}>
            <Typography variant="body2" color="text.secondary">
              Merci pour votre confiance !
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              📞 +216 98 510 150 • 📧 contact@vamossport.net
            </Typography>
          </Box>
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ justifyContent: 'center', gap: 2, p: 3 }}>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={handlePrintReceipt}
          sx={{ borderRadius: 2 }}
        >
          Imprimer
        </Button>
        <Button
          variant="contained"
          startIcon={<PdfIcon />}
          onClick={generateReservationPDF}
          sx={{ borderRadius: 2 }}
        >
          Télécharger PDF
        </Button>
        <Button
          variant="text"
          onClick={onClose}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReservationReceipt;