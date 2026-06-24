// ImprimerAbonnement.jsx
import React, { useRef, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  CircularProgress
} from '@mui/material';
import { Print as PrintIcon, PictureAsPdf as PdfIcon, Close as CloseIcon } from '@mui/icons-material';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import axios from 'axios';
import logoVamos from '../../../../../assets/logo.png';



const ImprimerAbonnement = ({
  open = true,
  onClose
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const receiptRef = useRef();
  const [abonnementsId, setAbonnementsId] = useState(null);
  const [abonnementDetails, setAbonnementDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Récupérer le dernier abonnement
  useEffect(() => {
    const fetchAbonnements = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/abnmts/abonnement/dernier-abonnement`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setAbonnementsId(response.data);
      } catch (err) {
        console.error('Fetch abonnements error:', err.response?.data?.message || err.message);
        setError('Erreur lors de la récupération de l\'abonnement');
      }
    };

    if (open) {
      fetchAbonnements();
    }
  }, [open]);

  // Récupérer les détails de l'abonnement une fois que l'ID est disponible
  useEffect(() => {
    const fetchAbonnementDetails = async () => {
      if (!abonnementsId || !abonnementsId.lastId) return;

      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(`${API_BASE_URL}/abnmtsPrint/${abonnementsId.lastId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success) {
          // S'assurer que data est toujours un tableau
          const data = Array.isArray(response.data.data) ? response.data.data : [response.data.data];
          setAbonnementDetails(data);
        } else {
          throw new Error('Erreur lors de la récupération des données');
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des données abonnement:', error);
        setError('Erreur lors du chargement des données');
      } finally {
        setLoading(false);
      }
    };

    fetchAbonnementDetails();
  }, [abonnementsId]);

  const generatePDF = async () => {
    if (!receiptRef.current) return;
    try {
      // Créer une copie du contenu pour le PDF
      const receiptClone = receiptRef.current.cloneNode(true);

      // Créer un conteneur temporaire pour html2canvas avec une largeur fixe A4
      const tempContainer = document.createElement('div');
      tempContainer.style.cssText = `
        position: absolute;
        left: -10000px;
        top: -10000px;
        width: 210mm;
        background: white;
        padding: 10px;
      `;
      tempContainer.appendChild(receiptClone);
      document.body.appendChild(tempContainer);

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: tempContainer.offsetWidth,
        height: tempContainer.offsetHeight
      });

      // Nettoyer le conteneur temporaire
      document.body.removeChild(tempContainer);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgHeight / imgWidth;

      let finalWidth = pdfWidth;
      let finalHeight = pdfWidth * ratio;

      // Si l'image est plus haute que la page, on réduit en fonction de la hauteur
      if (finalHeight > pdfHeight) {
        finalHeight = pdfHeight;
        finalWidth = finalHeight / ratio;
      }

      // Centre l'image si elle est plus étroite que la page (après réduction par hauteur)
      const xOffset = (pdfWidth - finalWidth) / 2;

      pdf.addImage(imgData, 'PNG', xOffset, 0, finalWidth, finalHeight);
      pdf.save(`reçu-abonnement-${abonnementsId?.lastId || 'unknown'}.pdf`);
    } catch (error) {
      console.error('Erreur génération PDF:', error);
    }
  };

  const handlePrint = () => {
    if (!receiptRef.current) return;

    const printContent = receiptRef.current.innerHTML;
    const originalContent = document.body.innerHTML;

    document.body.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reçu d'Abonnement - Vamos</title>
        <meta charset="UTF-8">
        <style>
          body { 
            font-family: 'Arial', sans-serif; 
            margin: 20px;
            background: white;
            color: #333;
            line-height: 1.4;
          }
          .receipt-container {
            max-width: 600px;
            margin: 0 auto;
            border: 1px solid #e0e0e0;
            padding: 30px;
            border-radius: 8px;
          }
          .receipt-header {
            text-align: center;
            margin-bottom: 25px;
            border-bottom: 2px solid #efae16;
            padding-bottom: 15px;
          }
          .receipt-header h1 {
            color: #efae16;
            margin: 0 0 10px 0;
            font-size: 28px;
          }
          .receipt-header h2 {
            color: #efae16;
            margin: 10px 0;
            font-size: 20px;
          }
          .section-title {
            color: #efae16;
            font-weight: bold;
            margin: 20px 0 15px 0;
            font-size: 16px;
            border-left: 4px solid #efae16;
            padding-left: 10px;
          }
          .detail-section {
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
            flex: 1;
          }
          .detail-value {
            color: #333;
            flex: 1;
            text-align: right;
          }
          .adherents-list {
            margin: 10px 0;
          }
          .adherent-item {
            background: #f8f9fa;
            padding: 10px;
            border-radius: 5px;
            margin-bottom: 8px;
            border-left: 3px solid #efae16;
          }
          .total-section {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
          }
          .note-box {
            background: #fff3e0;
            padding: 12px;
            border-radius: 6px;
            border-left: 4px solid #efae16;
            margin: 20px 0;
            font-style: italic;
          }
          .footer {
            text-align: center;
            margin-top: 25px;
            padding-top: 15px;
            border-top: 1px dashed #e0e0e0;
            color: #666;
            font-size: 14px;
          }
          .logo-container {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 15px;
          }
          .logo {
            width: 60px;
            height: 60px;
            margin-right: 15px;
          }
          @media print {
            body { 
              margin: 15px; 
              -webkit-print-color-adjust: exact;
            }
            .receipt-container {
              border: none;
              padding: 0;
            }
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
    // window.location.reload();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Regrouper les adhérents par école (exactement comme dans Imprimer)
  const groupedByEcole = abonnementDetails && Array.isArray(abonnementDetails) ? abonnementDetails.reduce((acc, item) => {
    const ecoleKey = item.ecole_id;
    if (!acc[ecoleKey]) {
      acc[ecoleKey] = {
        ecole_nom: item.ecole_nom,
        ecole_id: item.ecole_id,
        adherents: []
      };
    }
    acc[ecoleKey].adherents.push(item);
    return acc;
  }, {}) : {};

  // Calculer le prix total (prix_ttc)
  const prixTotal = abonnementDetails && abonnementDetails[0] ? parseFloat(abonnementDetails[0].prix_ttc || 0) : 0;

  // Calculer l'avance payée (avance_paiement)
  const avancePayee = abonnementDetails && abonnementDetails[0] ? parseFloat(abonnementDetails[0].avance_paiement || 0) : 0;

  // Calculer le reste à payer
  const resteAPayer = prixTotal - avancePayee;

  // Formater les montants en DT
  const formatMontant = (montant) => {
    return parseFloat(montant).toFixed(2) + ' DT';
  };

  if (loading) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogContent>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
            <CircularProgress />
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  if (error) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogContent>
          <Box textAlign="center" py={4}>
            <Typography color="error">{error}</Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  if (!abonnementDetails || !Array.isArray(abonnementDetails) || abonnementDetails.length === 0) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogContent>
          <Box textAlign="center" py={4}>
            <Typography>Aucune donnée disponible pour cet abonnement</Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Reçu d'Abonnement</Typography>
          <IconButton onClick={() => window.location.reload()} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box ref={receiptRef} sx={{ p: 3 }} id="receipt-content">
          {/* En-tête du reçu - Même style que Imprimer */}
          <Box sx={{ textAlign: 'center', mb: 3, pb: 2, borderBottom: '2px solid #efae16' }}>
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
                <Typography variant="body2" color="text.secondary">
                  Centre de sports et loisirs
                </Typography>
              </Box>
            </Box>
            <Typography variant="h6" fontWeight="bold" color="#db9a00ff" sx={{ mt: 1 }}>
              REÇU D'ABONNEMENT
            </Typography>
            <Typography variant="body2" color="text.secondary">
              N° {abonnementsId?.lastId || 'N/A'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Date: {formatDate(abonnementDetails[0]?.date_pack)}
            </Typography>
          </Box>

          {/* Informations des adhérents groupées par école - Même style que Imprimer */}
          {Object.values(groupedByEcole).map((ecole, ecoleIndex) => (
            <Box key={ecole.ecole_id} sx={{ mb: 4 }}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: '#db9a00ff' }}>
                ÉCOLE: {ecole.ecole_nom}
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                {ecole.adherents.map((adherent, index) => (
                  <Box
                    key={`${adherent.adherent_id}-${adherent.group_id}`}
                    sx={{
                      p: 2,
                      bgcolor: 'grey.50',
                      borderRadius: 1,
                      borderLeft: '3px solid',
                      borderLeftColor: 'primary.main'
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" fontWeight="bold">
                        Adhérent:
                      </Typography>
                      <Typography variant="body2" fontWeight="medium">
                        {adherent.adherent_nom} {adherent.adherent_prenom}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Email:</Typography>
                        <Typography variant="body2">{adherent.adherent_email}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Téléphone:</Typography>
                        <Typography variant="body2">{adherent.adherent_phone}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Groupe:</Typography>
                        <Typography variant="body2">{adherent.groupe_nom}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="body2" color="text.secondary">Description:</Typography>
                        <Typography variant="body2">{adherent.groupe_description}</Typography>
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}

          {/* Informations générales - Même style que Imprimer */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: '#db9a00ff' }}>
              INFORMATIONS GÉNÉRALES
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography variant="body2" fontWeight="medium">Date de création:</Typography>
                <Typography variant="body2">{formatDate(abonnementDetails[0]?.created_at)}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="medium">Date de mise à jour:</Typography>
                <Typography variant="body2">{formatDate(abonnementDetails[0]?.updated_at)}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="medium">Nombre total d'adhérents:</Typography>
                <Typography variant="body2">{[...new Set(abonnementDetails.map(item => item.adherent_id))].length}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="medium">Nombre d'écoles:</Typography>
                <Typography variant="body2">{Object.keys(groupedByEcole).length}</Typography>
              </Box>
            </Box>
          </Box>

          {/* Détails financiers - Même style que Imprimer */}
          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1, mb: 3 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              DÉTAILS FINANCIERS
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Prix total:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {formatMontant(prixTotal)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Avance payée:</Typography>
                <Typography variant="body2" color="success.main" fontWeight="bold">
                  {formatMontant(avancePayee)}
                </Typography>
              </Box>

              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1px solid #ccc',
                pt: 1,
                mt: 1
              }}>
                <Typography variant="body2" fontWeight="bold">Reste à payer:</Typography>
                <Typography variant="body2" fontWeight="bold" color="#db9a00ff">
                  {formatMontant(resteAPayer)}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Mode de paiement - Même style que Imprimer */}
          <Box sx={{ mb: 3 }}>
            {/* <Typography variant="subtitle1" fontWeight="bold" gutterBottom sx={{ color: '#db9a00ff' }}>
              MODE DE PAIEMENT
            </Typography> */}
            {/* <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontWeight="medium">Type:</Typography>
                <Typography variant="body2">
                  {abonnementDetails[0]?.type_paiement || 'Non spécifié'}
                </Typography>
              </Box>
              {abonnementDetails[0]?.banque && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontWeight="medium">Banque:</Typography>
                  <Typography variant="body2">{abonnementDetails[0]?.banque}</Typography>
                </Box>
              )}
              {abonnementDetails[0]?.numero_compte && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontWeight="medium">N° compte:</Typography>
                  <Typography variant="body2">{abonnementDetails[0]?.numero_compte}</Typography>
                </Box>
              )}
              {abonnementDetails[0]?.details_paiement && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontWeight="medium">Détails:</Typography>
                  <Typography variant="body2">{abonnementDetails[0]?.details_paiement}</Typography>
                </Box>
              )}
            </Box> */}
          </Box>

          {/* Remarque importante - Même style que Imprimer */}
          <Box sx={{
            p: 2,
            bgcolor: 'warning.light',
            borderRadius: 1,
            borderLeft: '4px solid #db9a00ff'
          }}>
            <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
              Conditions générales de l’abonnement <br />
              •	L’abonnement est strictement individuel et non transférable. Aucun remplacement de joueur n’est autorisé. <br />
              •	Le joueur doit se présenter à chaque séance avec son propre équipement : raquette, tenue sportive et accessoires nécessaires. <br />
              •	Aucune séance manquée pour absence du joueur ne sera remplacée. <br />
              •	En cas d’intempéries, les séances annulées ne seront pas rattrapées. <br />
              •	Les enfants doivent être accompagnés par leurs parents et restent sous leur responsabilité en dehors des séances d’entraînement. <br />
              •	L’abonnement doit être entièrement réglé avant l’accès au terrain et renouvelé avant sa date d’expiration. <br />
              •	En cas d’accident, le joueur (ou son représentant légal) doit informer l’administration dans un délai maximum de 24 heures afin de permettre la déclaration auprès de l’assurance. <br />
            </Typography>
          </Box>

          {/* Pied de page - Même style que Imprimer */}
          <Box sx={{ textAlign: 'center', mt: 3, pt: 2, borderTop: '1px dashed #e0e0e0' }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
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
          onClick={handlePrint}
          sx={{ borderRadius: 2 }}
        >
          Imprimer
        </Button>
        <Button
          variant="contained"
          startIcon={<PdfIcon />}
          onClick={generatePDF}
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

export default ImprimerAbonnement;