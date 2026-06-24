// ImprimerAbonnement.jsx - Version mise à jour avec style cohérent
import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  CircularProgress,
  Chip,
  Stack,
  Divider
} from '@mui/material';
import {
  Print as PrintIcon,
  PictureAsPdf as PdfIcon,
  Close as CloseIcon,
  AttachMoney as MoneyIcon,
  Percent as PercentIcon,
  TrendingDown as DiscountIcon
} from '@mui/icons-material';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import axios from 'axios';
import logoVamos from '../../../../../assets/logo.png';



// Fonction pour formater le type de paiement
const formatTypePaiement = (type) => {
  const types = {
    'espece': 'Espèce',
    'cheque': 'Chèque',
    'virement': 'Virement',
    'carte': 'Carte'
  };
  return types[type] || type;
};

// Fonction pour obtenir la couleur du chip selon le type de paiement
const getPaiementColor = (type) => {
  const colors = {
    'espece': 'success',
    'cheque': 'info',
    'virement': 'primary',
    'carte': 'secondary'
  };
  return colors[type] || 'default';
};

// Fonction pour calculer le prix avant remise
const calculerPrixAvantRemise = (prixApresRemise, remisePourcentage) => {
  if (!prixApresRemise || parseFloat(prixApresRemise) <= 0) return 0;
  if (!remisePourcentage || parseFloat(remisePourcentage) <= 0) return parseFloat(prixApresRemise);

  const prixFinal = parseFloat(prixApresRemise);
  const remise = parseFloat(remisePourcentage);

  // Formule: prixFinal = prixInitial - (prixInitial * remise / 100)
  // Donc: prixInitial = prixFinal / (1 - remise/100)
  const prixInitial = prixFinal / (1 - remise / 100);

  return Math.max(0, prixInitial);
};

// Fonction pour calculer le montant de la remise en valeur
const calculerMontantRemise = (prixInitial, prixFinal) => {
  const prixInit = parseFloat(prixInitial);
  const prixFin = parseFloat(prixFinal);

  if (prixInit <= 0 || prixFin <= 0) return 0;

  const montantRemise = prixInit - prixFin;
  return Math.max(0, montantRemise);
};

const ImprimerAbonnement = ({
  open = true,
  onClose
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const navigate = useNavigate();
  const receiptRef = useRef();
  const [abonnementsId, setAbonnementsId] = useState(null);
  const [abonnementDetails, setAbonnementDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [printTime, setPrintTime] = useState('');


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

  const getCurrentDateTime = () => {
    const now = new Date();
    const date = now.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    const time = now.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    return { date, time, full: `${date} ${time}` };
  };

  const generatePDF = async () => {
    if (!receiptRef.current) return;

    try {
      // Mettre à jour l'heure d'impression
      const currentTime = getCurrentDateTime();
      setPrintTime(currentTime.full);

      // Créer une copie du contenu avec l'heure d'impression pour le PDF
      const receiptClone = receiptRef.current.cloneNode(true);

      // Ajouter l'heure d'impression dans le clone
      const headerElement = receiptClone.querySelector('.receipt-header');
      if (headerElement) {
        const printTimeElement = document.createElement('div');
        printTimeElement.style.cssText = `
          font-size: 7px;
          color: #666;
          text-align: center;
          margin-top: 2px;
          font-style: italic;
          font-family: Arial, sans-serif;
        `;
        printTimeElement.textContent = `Extrait le: ${currentTime.full}`;
        headerElement.appendChild(printTimeElement);
      }

      // Remplacer les conditions abrégées par les conditions complètes dans le clone
      const conditionsBox = receiptClone.querySelector('.conditions-box');
      if (conditionsBox) {
        conditionsBox.innerHTML = `
          <div style="font-size: 6px; line-height: 1; font-family: Arial, sans-serif;">
            <div style="font-weight: bold; margin-bottom: 2px; font-size: 7px; color: #db9a00ff;">
              CONDITIONS GÉNÉRALES DE L'ABONNEMENT:
            </div>
            <div style="font-style: italic; font-size: 6px;">
              • L'abonnement est strictement individuel et non transférable. Aucun remplacement de joueur n'est autorisé.<br/>
              • Le joueur doit se présenter à chaque séance avec son propre équipement : raquette, tenue sportive et accessoires nécessaires.<br/>
              • Aucune séance manquée pour absence du joueur ne sera remplacée.<br/>
              • En cas d'intempéries, les séances annulées ne seront pas rattrapées.<br/>
              • Les enfants doivent être accompagnés par leurs parents et restent sous leur responsabilité en dehors des séances d'entraînement.<br/>
              • L'abonnement doit être entièrement réglé avant l'accès au terrain et renouvelé avant sa date d'expiration.<br/>
              • En cas d'accident, le joueur (ou son représentant légal) doit informer l'administration dans un délai maximum de 24 heures afin de permettre la déclaration auprès de l'assurance.
            </div>
          </div>
        `;
      }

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

    // Mettre à jour l'heure d'impression
    const currentTime = getCurrentDateTime();
    setPrintTime(currentTime.full);

    const printContent = receiptRef.current.innerHTML;
    const originalContent = document.body.innerHTML;

    document.body.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reçu d'Abonnement - Vamos</title>
        <meta charset="UTF-8">
        <style>
          @page {
            size: A4;
            margin: 5mm !important;
            margin-top: 10mm !important;
            margin-bottom: 10mm !important;
          }
          
          @media print {
            @page {
              size: A4;
              margin: 5mm !important;
              margin-top: 10mm !important;
              margin-bottom: 10mm !important;
            }
            
            body { 
              margin: 0 !important;
              padding: 0 !important;
              width: 210mm !important;
              height: 297mm !important;
              font-family: 'Arial', sans-serif !important;
              color: #333;
              line-height: 1 !important;
              font-size: 8pt !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            
            /* Supprimer l'en-tête d'URL */
            @page :first {
              margin-top: 10mm !important;
            }
            
            /* Supprimer les numéros de page et l'en-tête */
            @page {
              @top-left { content: '' !important; }
              @top-center { content: '' !important; }
              @top-right { content: '' !important; }
              @bottom-left { content: '' !important; }
              @bottom-center { content: '' !important; }
              @bottom-right { content: '' !important; }
            }
            
            /* Supprimer l'en-tête de navigation du navigateur */
            header, nav, footer, .no-print {
              display: none !important;
            }
            
            /* Empêcher le débordement sur plusieurs pages */
            .receipt-container {
              page-break-inside: avoid !important;
              page-break-after: avoid !important;
              page-break-before: avoid !important;
            }
            
            /* Assurer que tout tient sur une page */
            body * {
              overflow: hidden !important;
              max-height: 277mm !important; /* 297mm - 20mm de marges */
            }
          }
          
          body { 
            font-family: 'Arial', sans-serif; 
            margin: 10px !important;
            padding: 0 !important;
            background: white;
            color: #333;
            line-height: 1 !important;
            font-size: 8pt !important;
            width: 210mm;
            height: 297mm;
          }
          
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          .receipt-container {
            width: 100% !important;
            max-width: 190mm !important; /* 210mm - 20mm de marges */
            margin: 0 auto !important;
            padding: 0 !important;
            page-break-inside: avoid;
          }
          
          .receipt-header {
            text-align: center;
            margin-bottom: 4px !important;
            padding-bottom: 4px !important;
            border-bottom: 2px solid #efae16;
          }
          
          .receipt-header h1 {
            color: #efae16;
            margin: 0 0 1px 0 !important;
            font-size: 12pt !important;
          }
          
          .receipt-header h2 {
            color: #efae16;
            margin: 1px 0 !important;
            font-size: 9pt !important;
          }
          
          .section-title {
            color: #efae16;
            font-weight: bold;
            margin: 6px 0 3px 0 !important;
            font-size: 8pt !important;
            padding-left: 3px !important;
          }
          
          .detail-section {
            margin: 4px 0 !important;
          }
          
          .detail-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 1px !important;
            padding: 0.5px 0 !important;
            font-size: 7pt !important;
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
            margin: 2px 0 !important;
          }
          
          .adherent-item {
            background: #f8f9fa;
            padding: 3px !important;
            margin-bottom: 1px !important;
            font-size: 7pt !important;
            page-break-inside: avoid;
          }
          
          .total-section {
            background: #f8f9fa;
            padding: 4px !important;
            margin: 4px 0 !important;
            font-size: 7pt !important;
            page-break-inside: avoid;
          }
          
          .note-box {
            background: #fff3e0;
            padding: 3px !important;
            margin: 4px 0 !important;
            font-size: 6pt !important;
            line-height: 1 !important;
            page-break-inside: avoid;
          }
          
          .footer {
            text-align: center;
            margin-top: 6px !important;
            padding-top: 4px !important;
            font-size: 6pt !important;
          }
          
          .logo-container {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 4px !important;
          }
          
          .logo {
            width: 25px !important;
            height: 25px !important;
            margin-right: 6px !important;
          }
          
          .compact-grid {
            display: grid;
            gridTemplateColumns: 1fr 1fr;
            gap: 1px !important;
            font-size: 7pt !important;
          }
          
          .compact-info {
            margin: 1px 0 !important;
            font-size: 7pt !important;
          }
          
          /* Force une seule page */
          html, body {
            height: 100% !important;
            overflow: hidden !important;
          }
          
          .single-page {
            height: 277mm !important;
            overflow: hidden !important;
          }
          
          /* Style pour l'heure d'impression */
          .print-time {
            font-size: 6pt !important;
            color: #666 !important;
            text-align: center;
            margin-top: 1px !important;
            font-style: italic;
          }
          
          /* Style pour les conditions générales complètes - TRÈS PETIT */
          .conditions-completes {
            font-size: 5.5pt !important;
            line-height: 1 !important;
            font-style: italic;
            margin-top: 1px !important;
          }
          
          .conditions-title {
            font-weight: bold !important;
            color: #db9a00ff !important;
            margin-bottom: 1px !important;
            font-size: 6.5pt !important;
          }
          
          /* Chips de paiement réduits */
          .chip {
            display: inline-block;
            padding: 1px 3px !important;
            border-radius: 4px !important;
            font-size: 6pt !important;
            margin: 0 2px !important;
          }
          
          /* Supprimer les puces et réduire l'espacement */
          ul {
            padding-left: 10px !important;
            margin: 2px 0 !important;
          }
          
          li {
            margin-bottom: 1px !important;
            font-size: 7pt !important;
            line-height: 1 !important;
          }
          
          /* Réduire les bordures et ombres */
          .border-box {
            border-width: 1px !important;
            padding: 2px !important;
            margin: 2px 0 !important;
          }
          
          /* Réduire les espaces entre les sections */
          .section-spacing {
            margin-bottom: 4px !important;
          }
        </style>
      </head>
      <body>
        <div class="receipt-container single-page">
          ${printContent}
        </div>
        <script>
          // Supprimer toute URL ou titre qui pourrait apparaître
          document.title = 'Reçu d\\'Abonnement Vamos';
          
          // Fonction pour ajouter l'heure d'impression
          function addPrintTime() {
            const now = new Date();
            const printTime = now.toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            }) + ' ' + now.toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            });
            
            // Ajouter l'heure d'impression dans l'en-tête
            const receiptHeader = document.querySelector('.receipt-header');
            if (receiptHeader) {
              const timeElement = document.createElement('div');
              timeElement.className = 'print-time';
              timeElement.textContent = 'Imprimé le: ' + printTime;
              receiptHeader.appendChild(timeElement);
            }
          }
          
          // Fonction pour remplacer les conditions abrégées par les conditions complètes
          function replaceConditions() {
            const conditionsBox = document.querySelector('.conditions-box');
            if (conditionsBox) {
              conditionsBox.innerHTML = '
                <div class="conditions-title">CONDITIONS GÉNÉRALES DE L\\'ABONNEMENT:</div>
                <div class="conditions-completes">
                  • L\\'abonnement est strictement individuel et non transférable. Aucun remplacement de joueur n\\'est autorisé.<br/>
                  • Le joueur doit se présenter à chaque séance avec son propre équipement : raquette, tenue sportive et accessoires nécessaires.<br/>
                  • Aucune séance manquée pour absence du joueur ne sera remplacée.<br/>
                  • En cas d\\'intempéries, les séances annulées ne seront pas rattrapées.<br/>
                  • Les enfants doivent être accompagnés par leurs parents et restent sous leur responsabilité en dehors des séances d\\'entraînement.<br/>
                  • L\\'abonnement doit être entièrement réglé avant l\\'accès au terrain et renouvelé avant sa date d\\'expiration.<br/>
                  • En cas d\\'accident, le joueur (ou son représentant légal) doit informer l\\'administration dans un délai maximum de 24 heures afin de permettre la déclaration auprès de l\\'assurance.
                </div>
              ';
            }
          }
          
          // Fonction pour rendre tout plus compact
          function makeCompact() {
            // Réduire toutes les tailles de texte
            document.querySelectorAll('*').forEach(el => {
              const currentFontSize = window.getComputedStyle(el).fontSize;
              const size = parseFloat(currentFontSize);
              if (!isNaN(size) && size > 6) {
                el.style.fontSize = Math.max(5, size * 0.7) + 'px';
              }
            });
            
            // Réduire les paddings et marges
            document.querySelectorAll('div, p, section, article').forEach(el => {
              const style = window.getComputedStyle(el);
              ['padding', 'margin', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
               'marginTop', 'marginBottom', 'marginLeft', 'marginRight'].forEach(prop => {
                const value = style[prop];
                if (value && value !== '0px') {
                  const num = parseFloat(value);
                  if (!isNaN(num) && num > 0) {
                    el.style[prop] = Math.max(1, num * 0.5) + 'px';
                  }
                }
              });
            });
          }
          
          // Appliquer les modifications
          addPrintTime();
          replaceConditions();
          makeCompact();
          
          window.onbeforeprint = function() {
            // Masquer toute URL
            document.querySelectorAll('header, nav, .print-hide').forEach(el => el.style.display = 'none');
            // S'assurer que l'heure est ajoutée et les conditions remplacées
            addPrintTime();
            replaceConditions();
            makeCompact();
          };
        </script>
      </body>
      </html>
    `;

    // Délai pour assurer le chargement des styles avant l'impression
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        document.body.innerHTML = originalContent;
        window.location.reload();
      }, 500);
    }, 100);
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

  // Fonction pour formater les montants en DT
  const formatMontant = (montant) => {
    const num = parseFloat(montant);
    return isNaN(num) ? '0.00 DT' : num.toFixed(2) + ' DT';
  };

  // Regrouper les adhérents par école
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

  // Calculer les prix avant/après remise
  const calculsFinanciers = (() => {
    if (!abonnementDetails || !abonnementDetails[0]) {
      return {
        prixAvantRemise: 0,
        remisePourcentage: 0,
        prixApresRemise: 0,
        avancePayee: 0,
        resteAPayer: 0,
        montantRemise: 0
      };
    }

    const prixApresRemise = parseFloat(abonnementDetails[0].prix_ttc || 0);
    const remisePourcentage = parseFloat(abonnementDetails[0].remise || 0);
    const avancePayee = parseFloat(abonnementDetails[0].avance_paiement || 0);

    // Calculer le prix avant remise
    const prixAvantRemise = calculerPrixAvantRemise(prixApresRemise, remisePourcentage);

    // Calculer le montant de la remise
    const montantRemise = calculerMontantRemise(prixAvantRemise, prixApresRemise);

    const resteAPayer = prixApresRemise - avancePayee;

    return {
      prixAvantRemise: prixAvantRemise,
      remisePourcentage: remisePourcentage,
      montantRemise: montantRemise,
      prixApresRemise: prixApresRemise,
      avancePayee: avancePayee,
      resteAPayer: resteAPayer
    };
  })();

  const {
    prixAvantRemise,
    remisePourcentage,
    montantRemise,
    prixApresRemise,
    avancePayee,
    resteAPayer
  } = calculsFinanciers;

  const remiseActive = remisePourcentage > 0;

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

  // Obtenir l'heure actuelle pour l'affichage
  const currentTime = getCurrentDateTime();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ py: 1.5 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontSize="1.1rem">Reçu d'Abonnement</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 2 }}>
        <Box ref={receiptRef} sx={{
          p: 2,
          fontSize: '0.875rem',
          maxWidth: '210mm',
          margin: '0 auto',
          maxHeight: 'calc(297mm - 100px)',
          overflow: 'hidden'
        }} id="receipt-content">
          {/* En-tête compact avec heure d'impression */}
          <Box sx={{
            textAlign: 'center',
            mb: 1.5,
            pb: 1,
            borderBottom: '2px solid #efae16'
          }}>
            <Box sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Box sx={{ width: 100, height: 100 }}>
                <img
                  src={logoVamos}
                  alt="Logo Vamos"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    marginBottom: 10
                  }}
                />
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" fontSize="1.2rem">
                  Centre de sports et loisirs
                </Typography>
              </Box>
            </Box>
            <Typography variant="subtitle1" fontWeight="bold" fontSize="0.9rem" sx={{ mt: 0.5 }}>
              REÇU D'ABONNEMENT
            </Typography>
            <Typography variant="caption" color="text.secondary" fontSize="0.7rem">
              N° {abonnementsId?.lastId || 'N/A'} • Date: {formatDate(abonnementDetails[0]?.date_pack)}
            </Typography>


            {/* Heure d'impression - visible dans le PDF */}
            <Box sx={{ mt: 0.5 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                fontSize="0.65rem"
                sx={{
                  fontStyle: 'italic',
                  visibility: printTime ? 'visible' : 'hidden'
                }}
              >
                {printTime ? `Extrait le: ${printTime}` : `Prêt à extraire`}
              </Typography>
            </Box>
          </Box>

          {/* Adhérents groupés par école - version ultra compacte */}
          {Object.values(groupedByEcole).map((ecole, ecoleIndex) => (
            <Box key={ecole.ecole_id} sx={{ mb: 1.5 }}>
              <Typography variant="subtitle2" fontWeight="bold" fontSize="0.8rem" gutterBottom>
                ÉCOLE: {ecole.ecole_nom}
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 0.5 }}>
                {ecole.adherents.map((adherent, index) => (
                  <Box
                    key={`${adherent.adherent_id}-${adherent.group_id}`}
                    sx={{
                      p: 0.75,
                      bgcolor: 'grey.50',
                      borderRadius: 0.3,
                      borderLeft: '2px solid',
                      borderLeftColor: 'primary.main',
                      fontSize: '0.75rem'
                    }}
                  >
                    <Typography variant="body2" fontWeight="bold" fontSize="0.8rem" gutterBottom>
                      {index + 1}. {adherent.adherent_nom} {adherent.adherent_prenom}
                    </Typography>

                    <Box sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: 0.3,
                      fontSize: '0.75rem'
                    }}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Email:</Typography>
                        <Typography variant="caption" display="block" fontSize="0.7rem">{adherent.adherent_email}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Tél:</Typography>
                        <Typography variant="caption" display="block" fontSize="0.7rem">{adherent.adherent_phone}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">École:</Typography>
                        <Typography variant="caption" display="block" fontSize="0.7rem">{adherent.ecole_nom}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">Groupe:</Typography>
                        <Typography variant="caption" display="block" fontSize="0.7rem">{adherent.groupe_nom}</Typography>
                      </Box>

                      {/* Assurance et paiement ultra compact */}
                      {adherent.adherent_assurance && (
                        <Box sx={{ gridColumn: '1 / -1', mt: 0.3 }}>
                          <Box sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 0.2
                          }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="caption" fontWeight="medium" fontSize="0.75rem">
                                Frais inscription:
                              </Typography>
                              <Typography variant="caption" fontSize="0.75rem" fontWeight="bold">
                                {formatMontant(adherent.adherent_assurance)}
                              </Typography>
                            </Box>

                            {adherent.type_paiement_assurance && (
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="caption" color="text.secondary">
                                  Mode paiement:
                                </Typography>
                                <Chip
                                  label={formatTypePaiement(adherent.type_paiement_assurance)}
                                  size="small"
                                  sx={{
                                    height: '16px',
                                    fontSize: '0.6rem',
                                    '& .MuiChip-label': { px: 0.5 }
                                  }}
                                  color={getPaiementColor(adherent.type_paiement_assurance)}
                                />
                              </Box>
                            )}

                            {adherent.adherent_date_validite_assurance && (
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="caption" color="text.secondary">
                                  Validité:
                                </Typography>
                                <Typography variant="caption" fontSize="0.7rem">
                                  {formatDate(adherent.adherent_date_validite_assurance)}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          ))}

          {/* Informations générales ultra compactes */}
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="subtitle2" fontWeight="bold" fontSize="0.8rem" gutterBottom>
              INFORMATIONS
            </Typography>
            <Box sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 0.5,
              fontSize: '0.75rem'
            }}>
              <Box>
                <Typography variant="caption" fontWeight="medium">Date début:</Typography>
                <Typography variant="caption" display="block" fontSize="0.7rem">{formatDate(abonnementDetails[0]?.date_debut)}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" fontWeight="medium">Date fin:</Typography>
                <Typography variant="caption" display="block" fontSize="0.7rem">{formatDate(abonnementDetails[0]?.date_fin)}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" fontWeight="medium">nombre de séances</Typography>
                <Typography variant="caption" display="block" fontSize="0.7rem">{abonnementDetails[0]?.nombre_seances}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" fontWeight="medium">Adhérents:</Typography>
                <Typography variant="caption" display="block" fontSize="0.7rem">{[...new Set(abonnementDetails.map(item => item.adherent_id))].length}</Typography>
              </Box>

              {/* <Box>
                <Typography variant="caption" fontWeight="medium">Écoles:</Typography>
                <Typography variant="caption" display="block" fontSize="0.7rem">{Object.keys(groupedByEcole).length}</Typography>
              </Box> */}
            </Box>
          </Box>

          {/* Détails financiers ultra compacts */}
          <Box sx={{
            p: 1,
            bgcolor: 'grey.50',
            borderRadius: 0.3,
            mb: 1.5,
            fontSize: '0.8rem'
          }}>
            <Typography variant="subtitle2" fontWeight="bold" fontSize="0.8rem" gutterBottom>
              FINANCES
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {/* Prix avant remise */}
              {remiseActive && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontSize="0.8rem">Prix initial:</Typography>
                  <Typography
                    variant="body2"
                    fontSize="0.8rem"
                    sx={{
                      textDecoration: 'line-through',
                      color: 'text.disabled'
                    }}
                  >
                    {formatMontant(prixAvantRemise)}
                  </Typography>
                </Box>
              )}

              {/* Remise */}
              {remiseActive && (
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2" fontSize="0.8rem">Remise ({remisePourcentage}%):</Typography>
                  <Typography variant="body2" fontSize="0.8rem" color="error.main" fontWeight="medium">
                    - {formatMontant(montantRemise)}
                  </Typography>
                </Box>
              )}

              {/* Prix final */}
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1px solid #ccc',
                borderBottom: '1px solid #ccc',
                py: 0.5,
                my: 0.3
              }}>
                <Typography variant="body2" fontSize="0.8rem" fontWeight="bold">Prix TTC:</Typography>
                <Typography variant="body2" fontSize="0.8rem" fontWeight="bold" color="#db9a00ff">
                  {formatMontant(prixApresRemise)}
                </Typography>
              </Box>

              {/* Avance payée */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" fontSize="0.8rem">Avance payée:</Typography>
                <Typography variant="body2" fontSize="0.8rem" color="success.main" fontWeight="medium">
                  {formatMontant(avancePayee)}
                </Typography>
              </Box>

              {/* Reste à payer */}
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                py: 0.5,
                borderTop: '1px solid #ccc',
                mt: 0.3
              }}>
                <Typography variant="body2" fontSize="0.8rem" fontWeight="bold">Reste à payer:</Typography>
                <Typography
                  variant="body2"
                  fontSize="0.8rem"
                  fontWeight="bold"
                  color={resteAPayer > 0 ? "error.main" : "success.main"}
                >
                  {formatMontant(resteAPayer)}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Mode de paiement ultra compact */}
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="subtitle2" fontWeight="bold" fontSize="0.8rem" gutterBottom>
              MODE PAIEMENT ABONNEMENT
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" fontSize="0.8rem">Type:</Typography>
              <Chip
                label={formatTypePaiement(abonnementDetails[0]?.type_paiement_abonnement)}
                size="small"
                sx={{
                  height: '18px',
                  fontSize: '0.7rem'
                }}
                color={getPaiementColor(abonnementDetails[0]?.type_paiement_abonnement)}
              />
            </Box>
          </Box>

          {/* Conditions générales complètes - boîte de remplacement */}
          <Box
            className="conditions-box"
            sx={{
              p: 0.5, // RÉDUIT
              borderRadius: 0.3,
              borderLeft: '1px solid #db9a00ff', // RÉDUIT
              fontSize: '0.6rem', // RÉDUIT
              lineHeight: 1, // RÉDUIT
              mb: 0.5, // RÉDUIT
              display: 'none' // Masqué dans l'interface, visible dans PDF/Impression
            }}
          >
            {/* Ce contenu sera remplacé par les conditions complètes dans le PDF/impression */}
          </Box>

          {/* Conditions abrégées dans l'interface - TRÈS PETIT et AVANT le TOTAL */}
          <Box sx={{
            p: 0.5, // RÉDUIT
            borderRadius: 0.3,
            borderLeft: '1px solid #db9a00ff', // RÉDUIT
            fontSize: '0.55rem', // BEAUCOUP PLUS PETIT
            lineHeight: 1, // RÉDUIT
            mb: 0.5 // RÉDUIT
          }}>
            <Typography variant="caption" fontWeight="bold" display="block" gutterBottom fontSize="0.6rem">
              CONDITIONS GÉNÉRALES:
            </Typography>
            <Typography variant="caption" sx={{ fontStyle: 'italic', fontSize: '0.5rem' }}>
              Conditions générales de l'abonnement<br />
              • L'abonnement est strictement individuel et non transférable. Aucun remplacement de joueur n'est autorisé.<br />
              • Le joueur doit se présenter à chaque séance avec son propre équipement : raquette, tenue sportive et accessoires nécessaires.<br />
              • Aucune séance manquée pour absence du joueur ne sera remplacée.<br />
              • En cas d'intempéries, les séances annulées ne seront pas rattrapées.<br />
              • Les enfants doivent être accompagnés par leurs parents et restent sous leur responsabilité en dehors des séances d'entraînement.<br />
              • L'abonnement doit être entièrement réglé avant l'accès au terrain et renouvelé avant sa date d'expiration.<br />
              • En cas d'accident, le joueur (ou son représentant légal) doit informer l'administration Chambers dans un délai maximum de 24 heures afin de permettre la déclaration auprès de l'assurance.
            </Typography>
          </Box>

          {/* Total final ultra compact */}
          <Box sx={{
            textAlign: 'center',
            mt: 1.5,
            p: 1,
            borderTop: '2px solid #db9a00ff',
            borderBottom: '2px solid #db9a00ff',
            fontSize: '0.9rem'
          }}>
            <Typography variant="body1" fontWeight="bold" color="#db9a00ff" gutterBottom>
               TOTAL: {formatMontant(prixApresRemise)} 
            </Typography>

            {remiseActive && (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Typography
                  variant="caption"
                  sx={{
                    textDecoration: 'line-through',
                    color: 'text.secondary'
                  }}
                >
                  {formatMontant(prixAvantRemise)}
                </Typography>
                <Chip
                  label={`${remisePourcentage}%`}
                  size="small"
                  color="error"
                  variant="outlined"
                  sx={{ height: '16px', fontSize: '0.6rem' }}
                />
                <Typography variant="caption" color="error.main" fontSize="0.7rem">
                  - {formatMontant(montantRemise)}
                </Typography>
              </Box>
            )}

            {avancePayee > 0 && (
              <Typography variant="caption" color="text.secondary" fontSize="0.7rem">
                Avance: {formatMontant(avancePayee)} • Reste: {formatMontant(resteAPayer)}
              </Typography>
            )}
          </Box>

          {/* Pied de page ultra compact */}
          <Box sx={{
            textAlign: 'center',
            mt: 1,
            pt: 1,
            borderTop: '1px dashed #e0e0e0',
            fontSize: '0.7rem'
          }}>
            <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
              Merci pour votre confiance !
            </Typography>
            <Typography variant="caption" color="text.secondary" fontSize="0.65rem">
              📞 +216 98 510 150 • 📧 contact@vamossport.net
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{
        justifyContent: 'center',
        gap: 1.5,
        p: 2,
        '& .MuiButton-root': {
          fontSize: '0.875rem',
          py: 0.75,
          px: 1.5
        }
      }}>
        <Button
          variant="outlined"
          startIcon={<PrintIcon fontSize="small" />}
          onClick={handlePrint}
        >
          Imprimer
        </Button>
        <Button
          variant="contained"
          startIcon={<PdfIcon fontSize="small" />}
          onClick={generatePDF}
        >
          PDF
        </Button>
        <Button
          variant="text"
          onClick={() => navigate("/Abonnements")}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImprimerAbonnement;