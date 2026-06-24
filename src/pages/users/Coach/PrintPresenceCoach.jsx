import React, { useRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton
} from '@mui/material';
import { Print as PrintIcon, PictureAsPdf as PdfIcon, Close as CloseIcon } from '@mui/icons-material';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import logoVamos from '../../../assets/logo.png';

const PrintPresenceCoach = ({
  open = false,
  onClose,
  data,
  presencesData,
  uniqueActivities,
  totals,
  totalCommissionGlobal
}) => {
  const printRef = useRef();

  const generatePDF = async () => {
    if (!printRef.current) return;
    try {
      const canvas = await html2canvas(printRef.current, {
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
      pdf.save(`presence-coachs-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Erreur génération PDF:', error);
    }
  };

  const handlePrint = () => {
    if (!printRef.current) return;

    const printContent = printRef.current.innerHTML;
    const originalContent = document.body.innerHTML;

    document.body.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Tableau de Présence des Coachs - Vamos Sport</title>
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
            max-width: 100%;
            margin: 0 auto;
          }
          .print-header {
            text-align: center;
            margin-top: 30px;
            margin-bottom: 25px;
            border-bottom: 3px solid #2c3e50;
            padding-bottom: 15px;
          }
          .logo-container {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 15px;
          }
          .logo {
            width: 120px;
            height: 120px;
            object-fit: contain;
          }
          .header-text {
            text-align: center;
          }
          .print-header h1 {
            color: #2c3e50;
            margin: 0 0 5px 0;
            font-size: 24px;
          }
          .print-header h2 {
            color: #2c3e50;
            margin: 5px 0;
            font-size: 18px;
          }
          .print-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10px;
            margin-top: 15px;
          }
          .print-table th,
          .print-table td {
            border: 1px solid #ddd;
            padding: 6px;
            text-align: center;
          }
          .print-table th {
            background-color: #2c3e50;
            color: white;
            font-weight: bold;
          }
          .coach-name {
            font-weight: bold;
            background-color: #ecf0f1;
            text-align: left;
          }
          .totals-row {
            background-color: #2c3e50;
            color: white;
            font-weight: bold;
          }
          .date-header {
            background-color: #34495e;
          }
          .activity-header {
            background-color: #7f8c8d;
            font-size: 9px;
          }
          .print-info {
            margin: 15px 0;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
            font-size: 12px;
          }
          .summary-section {
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 15px;
            margin: 15px 0;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 5px;
          }
          .summary-item {
            text-align: center;
          }
          .summary-label {
            font-weight: bold;
            color: #2c3e50;
            font-size: 12px;
          }
          .summary-value {
            font-size: 14px;
            font-weight: bold;
            color: #34495e;
          }
          .footer {
            text-align: center;
            margin-top: 25px;
            padding-top: 15px;
            border-top: 1px dashed #e0e0e0;
            color: #666;
            font-size: 11px;
          }
          @media print {
            @page {
              margin: 0 !important;
            }
            body { 
              margin: 10mm !important; 
              -webkit-print-color-adjust: exact;
            }
            .print-container {
              border: none;
              padding: 0;
            }
            .print-table {
              font-size: 9px;
            }
          }
        </style>
      </head>
      <body>
        ${printContent}
      </body>
      </html>
    `;

    const originalTitle = document.title;
    document.title = " ";
    window.print();
    document.title = originalTitle;
    document.body.innerHTML = originalContent;
    window.location.reload(); // Recharger pour restaurer les éventuels états React perdus
  };

  const formatDateForPrint = (dateStr) => {
    return dateStr;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Imprimer le Tableau de Présence</Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Box ref={printRef} sx={{ p: 3 }} id="print-content">
          {/* En-tête pour l'impression avec logo */}
          <Box sx={{ textAlign: 'center', mb: 3, pb: 2, borderBottom: '3px solid #2c3e50' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <Box sx={{ width: 80, height: 80, mr: 3 }}>
                <img
                  src={logoVamos}
                  alt="Vamos Sport Logo"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain'
                  }}
                />
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="#2c3e50" gutterBottom>
                  VAMOS SPORT
                </Typography>
                <Typography variant="h5" fontWeight="bold" color="#2c3e50">
                  Tableau de Présence des Coachs
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, mt: 1 }}>
              <Typography variant="body1" color="text.secondary">
                Période: {data?.data?.dates[0] || 'N/A'} - {data?.data?.dates[data?.data?.dates.length - 1] || 'N/A'}
              </Typography>
            </Box>
          </Box>

          {/* Informations de synthèse */}
          <Box sx={{ mb: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 3 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" fontWeight="bold" color="#2c3e50">
                  Nombre de coachs
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {data?.data?.coaches.length || 0}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" fontWeight="bold" color="#2c3e50">
                  Jours couverts
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {data?.data?.dates.length || 0}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" fontWeight="bold" color="#2c3e50">
                  Activités
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {uniqueActivities.length || 0}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" fontWeight="bold" color="#2c3e50">
                  Total présences
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {Object.values(totals).reduce((sum, dateTotals) =>
                    sum + Object.values(dateTotals).reduce((dateSum, activityTotal) => dateSum + activityTotal.sessions, 0), 0
                  )}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" fontWeight="bold" color="#2c3e50">
                  Montant Total
                </Typography>
                <Typography variant="h6" fontWeight="bold" color="#27ae60">
                  {Object.values(totals).reduce((sum, dateTotals) =>
                    sum + Object.values(dateTotals).reduce((dateSum, activityTotal) => dateSum + (activityTotal.totalPrixSeance || 0), 0), 0
                  ).toFixed(1)} DT
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Tableau pour l'impression */}
          <Box sx={{ overflow: 'auto' }}>
            <table className="print-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
              <thead>
                <tr>
                  <th rowSpan="2" style={{ padding: '8px', textAlign: 'center', backgroundColor: '#2c3e50', color: 'white' }}>
                    Coach
                  </th>
                  {data?.data?.dates.map((date, index) => (
                    <th
                      key={index}
                      colSpan={uniqueActivities.length}
                      style={{ padding: '8px', textAlign: 'center', backgroundColor: '#34495e', color: 'white' }}
                    >
                      {formatDateForPrint(date)}
                    </th>
                  ))}
                  <th rowSpan="2" style={{ padding: '8px', textAlign: 'center', backgroundColor: '#2c3e50', color: 'white' }}>
                    Total
                  </th>
                  <th rowSpan="2" style={{ padding: '8px', textAlign: 'center', backgroundColor: '#2c3e50', color: 'white', minWidth: '80px' }}>
                    Approvisionnement
                  </th>
                </tr>
                <tr>
                  {data?.data?.dates.map((date, dateIndex) => (
                    uniqueActivities.map((activity, activityIndex) => (
                      <th
                        key={`${dateIndex}-${activityIndex}`}
                        style={{ padding: '6px', textAlign: 'center', backgroundColor: '#7f8c8d', color: 'white', fontSize: '9px' }}
                      >
                        {activity}
                      </th>
                    ))
                  ))}
                </tr>
              </thead>
              <tbody>
                {data?.data?.coaches.map(coach => {
                  const coachPresences = presencesData[coach.id];
                  let coachTotalSessions = 0;
                  let coachTotalPrice = 0;

                  return (
                    <tr key={coach.id}>
                      <td style={{ padding: '8px', fontWeight: 'bold', backgroundColor: '#ecf0f1', textAlign: 'left' }}>
                        {coach.prenom} {coach.nom}
                      </td>

                      {data.data.dates.map(date => (
                        uniqueActivities.map(activity => {
                          const data = coachPresences?.presences[date]?.[activity];
                          if (data) {
                            coachTotalSessions += data.sessions;
                            coachTotalPrice += (data.totalPrixSeance || 0);
                          }

                          return (
                            <td key={`${coach.id}-${date}-${activity}`} style={{ padding: '6px', textAlign: 'center' }}>
                              {data ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                  <span>
                                    {data.sessions} ({data.totalAdherents}/{data.presentAdherents})
                                  </span>
                                  <span style={{ fontSize: '9px', color: '#27ae60', fontWeight: 'bold' }}>
                                    {data.totalPrixSeance ? data.totalPrixSeance.toFixed(1) : '0.0'} DT
                                  </span>
                                </div>
                              ) : '-'}
                            </td>
                          );
                        })
                      ))}

                      <td style={{ padding: '8px', fontWeight: 'bold', backgroundColor: '#d5dbdb', textAlign: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span>{coachTotalSessions}</span>
                          {coachTotalPrice > 0 && (
                            <span style={{ fontSize: '9px', color: '#27ae60', fontWeight: 'bold' }}>
                              {coachTotalPrice.toFixed(1)} DT
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '8px', fontWeight: 'bold', backgroundColor: '#fdf2e9', textAlign: 'center' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <span style={{ fontSize: '10px', color: '#e67e22', fontWeight: 'bold' }}>
                            {((coachTotalPrice * (coachPresences?.commissionRate || 0)) / 100).toFixed(1)} DT
                          </span>
                          <span style={{ fontSize: '8px', color: '#7f8c8d' }}>({coachPresences?.commissionRate || 0}%)</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {/* Ligne des totaux */}
                <tr style={{ backgroundColor: '#2c3e50', color: 'white', fontWeight: 'bold' }}>
                  <td style={{ padding: '8px', textAlign: 'left' }}>Total</td>
                  {data?.data?.dates.map(date => (
                    uniqueActivities.map(activity => {
                      const data = totals[date]?.[activity];
                      return (
                        <td key={`total-${date}-${activity}`} style={{ padding: '6px', textAlign: 'center', backgroundColor: '#34495e' }}>
                          {data && data.sessions > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <span>
                                {data.sessions} ({data.totalAdherents}/{data.presentAdherents})
                              </span>
                              <span style={{ fontSize: '9px', color: '#aef7b2', fontWeight: 'bold' }}>
                                {data.totalPrixSeance ? data.totalPrixSeance.toFixed(1) : '0.0'} DT
                              </span>
                            </div>
                          ) : 0}
                        </td>
                      );
                    })
                  ))}
                  <td style={{ padding: '8px', textAlign: 'center', backgroundColor: '#16a085' }}>
                    {Object.values(totals).reduce((sum, dateTotals) =>
                      sum + Object.values(dateTotals).reduce((dateSum, activityTotal) => dateSum + activityTotal.sessions, 0), 0
                    )}
                    <div style={{ fontSize: '10px', marginTop: '4px' }}>
                      {Object.values(totals).reduce((sum, dateTotals) =>
                        sum + Object.values(dateTotals).reduce((dateSum, activityTotal) => dateSum + (activityTotal.totalPrixSeance || 0), 0), 0
                      ).toFixed(1)} DT
                    </div>
                  </td>
                  <td style={{ padding: '8px', textAlign: 'center', backgroundColor: '#f39c12' }}>
                    <span style={{ fontSize: '10px', color: '#ffffff', fontWeight: 'bold' }}>
                      {totalCommissionGlobal ? totalCommissionGlobal.toFixed(1) : '0.0'} DT
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>

          {/* Pied de page pour l'impression */}
          <Box sx={{ textAlign: 'center', mt: 4, pt: 2, borderTop: '1px dashed #e0e0e0' }}>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
              📞 +216 98 510 150 • 📧 contact@vamossport.net • 🌐 www.vamossport.net
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              Centre Sportif Vamos - Votre partenaire sportif de confiance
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
    </Dialog >
  );
};

export default PrintPresenceCoach;