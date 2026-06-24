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
import {
  Print as PrintIcon,
  PictureAsPdf as PdfIcon,
  Close as CloseIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Importez votre logo - ajustez le chemin selon votre structure de projet
import logoVamos from '../../assets/logo.png'; // ou le chemin correct vers votre logo

const ImprimerPresence = ({
  open,
  onClose,
  presences,
  stats,
  adherentInfo
}) => {
  const receiptRef = useRef();
  const [loading, setLoading] = useState(false);

  const generatePDF = async () => {
    if (!receiptRef.current) return;
    try {
      setLoading(true);
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgHeight / imgWidth;
      const pdfImgHeight = pdfWidth * ratio;

      const yPosition = (pdfHeight - pdfImgHeight) / 2;
      pdf.addImage(imgData, 'PNG', 0, yPosition, pdfWidth, pdfImgHeight);
      pdf.save(`historique-presence-${adherentInfo?.id || 'unknown'}.pdf`);
    } catch (error) {
      console.error('Erreur génération PDF:', error);
    } finally {
      setLoading(false);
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
        <title>Historique de Présence - Vamos</title>
        <meta charset="UTF-8">
        <style>
          body { 
            font-family: 'Arial', sans-serif; 
            margin: 20px;
            background: white;
            color: #333;
            line-height: 1.4;
          }
          .print-container {
            max-width: 800px;
            margin: 0 auto;
            border: 1px solid #e0e0e0;
            padding: 30px;
            border-radius: 8px;
          }
          .print-header {
            text-align: center;
            margin-bottom: 25px;
            border-bottom: 2px solid #efae16;
            padding-bottom: 15px;
          }
          .logo-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            margin-bottom: 15px;
          }
          .logo {
            width: 80px;
            height: 80px;
            object-fit: contain;
          }
          .header-text {
            margin-top: 15px;
            text-align: center;
          }
          .print-header h1 {
            color: #efae16;
            margin: 0 0 5px 0;
            font-size: 28px;
          }
          .print-header h2 {
            color: #efae16;
            margin: 0 0 15px 0;
            font-size: 20px;
          }
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin: 20px 0;
          }
          .stat-card {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
            border-left: 4px solid #efae16;
          }
          .stat-number {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .stat-present { color: #4caf50; }
          .stat-absent { color: #f44336; }
          .stat-total { color: #667eea; }
          .stat-rate { color: #ff9800; }
          .presence-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          .presence-table th {
            background: #efae16;
            color: white;
            padding: 12px;
            text-align: left;
          }
          .presence-table td {
            padding: 10px 12px;
            border-bottom: 1px solid #e0e0e0;
          }
          .status-present {
            background: #e8f5e8;
            color: #2e7d32;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
          }
          .status-absent {
            background: #ffebee;
            color: #c62828;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
          }
          .adherent-info {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
          }
          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 10px;
          }
          .footer {
            text-align: center;
            margin-top: 25px;
            padding-top: 15px;
            border-top: 1px dashed #e0e0e0;
            color: #666;
            font-size: 14px;
          }
          @media print {
            body { 
              margin: 15px; 
              -webkit-print-color-adjust: exact;
            }
            .print-container {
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
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  if (!presences || presences.length === 0) {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogContent>
          <Box textAlign="center" py={4}>
            <Typography>Aucune donnée disponible pour l'impression</Typography>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }

  // Trier les présences pour l'impression (plus récentes d'abord)
  const sortedPresences = [...presences].sort((a, b) => {
    const parseDate = (dateStr) => {
      if (!dateStr) return new Date(0);
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        const datePart = dateStr.includes(' ') ? dateStr.split(' ')[1] : dateStr;
        const [day, month, year] = datePart.split('/');
        return new Date(`${year}-${month}-${day}`);
      }
      return new Date(dateStr);
    };

    const dateA = parseDate(a.jour);
    const dateB = parseDate(b.jour);

    if (dateA.getTime() !== dateB.getTime()) {
      return dateB.getTime() - dateA.getTime();
    }

    const timeA = a.creneau ? a.creneau.split('-')[0] : '00:00';
    const timeB = b.creneau ? b.creneau.split('-')[0] : '00:00';
    return timeB.localeCompare(timeA);
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Historique de Présence - Impression</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box ref={receiptRef} sx={{ p: 3 }} id="presence-print-content">
          {/* En-tête avec logo */}
          <Box sx={{ textAlign: 'center', mb: 3, pb: 2, borderBottom: '2px solid #efae16' }}>
            <Box className="logo-container" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Box
                component="img"
                src={logoVamos}
                alt="Logo Vamos Sport"
                className="logo"
                sx={{
                  width: 80,
                  height: 80,
                  objectFit: 'contain'
                }}
              />
              <Box className="header-text" sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="#efae16" gutterBottom>
                  VAMOS SPORT
                </Typography>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  HISTORIQUE DE PRÉSENCE
                </Typography>
              </Box>
            </Box>
            <Typography variant="body1" color="text.secondary">
              Généré le {new Date().toLocaleDateString('fr-FR')}
            </Typography>
          </Box>

          {/* Informations de l'adhérent */}
          <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#efae16', display: 'flex', alignItems: 'center' }}>
              <PersonIcon sx={{ mr: 1 }} />
              INFORMATIONS DE L'ADHÉRENT
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <Box>
                <Typography variant="body2" fontWeight="bold">Nom complet:</Typography>
                <Typography variant="body1">
                  {adherentInfo?.nom} {adherentInfo?.prenom}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="bold">Email:</Typography>
                <Typography variant="body1">{adherentInfo?.email}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="bold">ID Adhérent:</Typography>
                <Typography variant="body1">{adherentInfo?.id}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="bold">Téléphone:</Typography>
                <Typography variant="body1">{adherentInfo?.phone || 'Non renseigné'}</Typography>
              </Box>
            </Box>
          </Box>

          {/* Statistiques */}
          {stats && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" gutterBottom sx={{ color: '#efae16' }}>
                STATISTIQUES GLOBALES
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                  <Typography variant="h4" sx={{ color: '#667eea', fontWeight: 'bold' }}>
                    {stats.total_sessions}
                  </Typography>
                  <Typography variant="body2">Sessions totales</Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                  <Typography variant="h4" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                    {stats.present_count}
                  </Typography>
                  <Typography variant="body2">Présences</Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                  <Typography variant="h4" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                    {stats.absent_count}
                  </Typography>
                  <Typography variant="body2">Absences</Typography>
                </Box>
                <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                  <Typography variant="h4" sx={{ color: '#ff9800', fontWeight: 'bold' }}>
                    {stats.presence_rate}%
                  </Typography>
                  <Typography variant="body2">Taux de présence</Typography>
                </Box>
              </Box>
            </Box>
          )}

          {/* Tableau des présences */}
          <Box>
            <Typography variant="h6" gutterBottom sx={{ color: '#efae16' }}>
              DÉTAIL DES SESSIONS ({presences.length})
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <table className="presence-table" style={{ width: '100%', minWidth: '600px' }}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Créneau</th>
                    <th>Terrain</th>
                    <th>École</th>
                    <th>Groupe</th>
                    <th>Statut</th>
                    <th>Enregistré le</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPresences.map((presence, index) => (
                    <tr key={index}>
                      <td>{presence.jour}</td>
                      <td>{presence.creneau}</td>
                      <td>{presence.terrain}</td>
                      <td>{presence.ecole_nom}</td>
                      <td>{presence.group_nom}</td>
                      <td>
                        <span className={presence.present === 1 ? 'status-present' : 'status-absent'}>
                          {presence.present === 1 ? 'PRÉSENT' : 'ABSENT'}
                        </span>
                      </td>
                      <td>{formatDate(presence.presence_created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </Box>

          {/* Résumé */}
          <Box sx={{ mt: 4, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#efae16' }}>
              RÉSUMÉ
            </Typography>
            <Typography variant="body2">
              Période couverte: du {sortedPresences.length > 0 ?
                formatDate(sortedPresences[sortedPresences.length - 1].presence_created_at) : 'N/A'}
              au {sortedPresences.length > 0 ? formatDate(sortedPresences[0].presence_created_at) : 'N/A'}
            </Typography>
            <Typography variant="body2">
              Nombre total de sessions analysées: {sortedPresences.length}
            </Typography>
          </Box>

          {/* Pied de page */}
          <Box sx={{ textAlign: 'center', mt: 4, pt: 2, borderTop: '1px dashed #e0e0e0' }}>
            {/* <Box 
              component="img"
              src={logoVamos}
              alt="Logo Vamos Sport"
              sx={{
                width: 40,
                height: 40,
                objectFit: 'contain',
                mb: 1,
                opacity: 0.7
              }}
            /> */}
            <Typography variant="body2" color="text.secondary">
              Document généré automatiquement par le système Vamos Sport
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              📞 +216 98 510 150 • 📧 contact@vamossport.net
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{
        justifyContent: 'center',
        gap: 2,
        p: 3,
        flexDirection: { xs: 'column', sm: 'row' },
        '& > button': { width: { xs: '100%', sm: 'auto' } }
      }}>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={handlePrint}
          sx={{ borderRadius: 2 }}
          disabled={loading}
        >
          Imprimer
        </Button>
        <Button
          variant="contained"
          startIcon={<PdfIcon />}
          onClick={generatePDF}
          sx={{ borderRadius: 2 }}
          disabled={loading}
        >
          {loading ? <CircularProgress size={20} /> : 'Télécharger PDF'}
        </Button>
        <Button
          variant="text"
          onClick={onClose}
          disabled={loading}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImprimerPresence;