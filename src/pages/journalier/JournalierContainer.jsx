import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton
} from '@mui/material';
import {
  DateRange as DateRangeIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as BalanceIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Close as CloseIcon,
  PictureAsPdf as PdfIcon,
  Today as TodayIcon,
  CalendarMonth as CalendarMonthIcon,
  Security as AssuranceIcon
} from '@mui/icons-material';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';



const JournalierContainer = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [groupBy, setGroupBy] = useState('day');
  const [viewType, setViewType] = useState('detailed');
  const [periodType, setPeriodType] = useState('today');
  const [journalData, setJournalData] = useState([]);
  const [groupedData, setGroupedData] = useState([]);
  const [statsData, setStatsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [printOpen, setPrintOpen] = useState(false);

  const receiptRef = useRef();

  // Fonction pour ajuster l'heure à 02:00
  const adjustToTwoAM = (date, isStartDate = true) => {
    const newDate = new Date(date);
    if (isStartDate) {
      // Pour la date de début: 02:00 du jour même
      newDate.setHours(3, 0, 0, 0);
    } else {
      // Pour la date de fin: 02:00 du jour suivant
      newDate.setDate(newDate.getDate() + 1);
      newDate.setHours(3, 0, 0, 0);
    }
    return newDate;
  };

  // Fonction pour formater la date en YYYY-MM-DD pour l'affichage
  const formatDateForDisplay = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Fonction pour formater la date pour l'API (avec heure 02:00)
  const formatDateForAPI = (date) => {
    return date.toISOString();
  };

  // Fonction pour remplacer null par 0
  const replaceNullWithZero = (value) => {
    return value === null || value === undefined ? 0 : value;
  };

  // Set default dates to today avec période 02:00-02:00
  useEffect(() => {
    setDatesForPeriod('today');
  }, []);

  // Set dates based on period type avec ajustement 02:00-02:00
  const setDatesForPeriod = (period) => {
    const now = new Date();
    
    switch (period) {
      case 'today':
        // Aujourd'hui: de 02:00 aujourd'hui à 02:00 demain
        const todayStart = adjustToTwoAM(now, true);
        const todayEnd = adjustToTwoAM(now, false);
        setStartDate(formatDateForDisplay(todayStart));
        setEndDate(formatDateForDisplay(now)); // Affichage: date du jour
        break;
        
      case 'month':
        // Ce mois: du 1er du mois 02:00 au 1er du mois suivant 02:00
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const firstDayNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        
        const monthStart = adjustToTwoAM(firstDayOfMonth, true);
        const monthEnd = adjustToTwoAM(firstDayNextMonth, true);
        
        setStartDate(formatDateForDisplay(monthStart));
        setEndDate(formatDateForDisplay(firstDayNextMonth)); // Affichage: 1er du mois suivant
        break;
        
      case 'custom':
        // Pour période personnalisée, on garde les dates sélectionnées
        // mais l'API utilisera 02:00-02:00
        break;
        
      default:
        const defaultStart = adjustToTwoAM(now, true);
        const defaultEnd = adjustToTwoAM(now, false);
        setStartDate(formatDateForDisplay(defaultStart));
        setEndDate(formatDateForDisplay(now));
    }
  };

  // Handle period type change
  const handlePeriodTypeChange = (newPeriodType) => {
    setPeriodType(newPeriodType);
    setDatesForPeriod(newPeriodType);
  };

  // Fetch data when dates change
  useEffect(() => {
    if (startDate && endDate) {
      fetchJournalData();
    }
  }, [startDate, endDate, viewType]);

  const fetchJournalData = async () => {
    try {
      setLoading(true);
      setError('');

      // Préparer les dates pour l'API avec ajustement 02:00-02:00
      let apiStartDate, apiEndDate;

      if (periodType === 'custom') {
        // Pour période personnalisée: utiliser les dates sélectionnées avec ajustement
        apiStartDate = adjustToTwoAM(new Date(startDate), true);
        apiEndDate = adjustToTwoAM(new Date(endDate), false);
      } else {
        // Pour today/month: recalculer avec la logique 02:00-02:00
        const now = new Date();
        if (periodType === 'today') {
          apiStartDate = adjustToTwoAM(new Date(now - 24 * 60 * 60 * 1000), true);
          apiEndDate = adjustToTwoAM(now, false);
        } else if (periodType === 'month') {
          const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const firstDayNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
          apiStartDate = adjustToTwoAM(firstDayOfMonth, true);
          apiEndDate = adjustToTwoAM(firstDayNextMonth, true);
        }
      }

const headers = token ? {
  headers: {
    'Authorization': `Bearer ${token}`
  }
} : {};

const [journalResponse, groupedResponse, statsResponse] = await Promise.all([
  axios.get(`${API_BASE_URL}/journal`, {
    params: { 
      start_date: formatDateForAPI(apiStartDate),
      end_date: formatDateForAPI(apiEndDate)
    },
    ...headers
  }),
  axios.get(`${API_BASE_URL}/journal/grouped`, {
    params: { 
      start_date: formatDateForAPI(apiStartDate),
      end_date: formatDateForAPI(apiEndDate),
      group_by: groupBy
    },
    ...headers
  }),
  axios.get(`${API_BASE_URL}/journal/stats`, {
    params: { 
      start_date: formatDateForAPI(apiStartDate),
      end_date: formatDateForAPI(apiEndDate)
    },
    ...headers
  })
]);

      // Remplacer null par 0 dans les données
      const processedJournalData = (journalResponse.data.journal || []).map(item => ({
        ...item,
        credit: replaceNullWithZero(item.credit),
        debit: replaceNullWithZero(item.debit),
        avance: replaceNullWithZero(item.avance)
      }));

      const processedGroupedData = (groupedResponse.data.journal_grouped || []).map(item => ({
        ...item,
        total_credit: replaceNullWithZero(item.total_credit),
        total_debit: replaceNullWithZero(item.total_debit),
        solde_periode: replaceNullWithZero(item.solde_periode)
      }));

      const processedStatsData = (statsResponse.data.stats_details || []).map(item => ({
        ...item,
        total_montant: replaceNullWithZero(item.total_montant)
      }));

      setJournalData(processedJournalData);
      setGroupedData(processedGroupedData);
      setStatsData(processedStatsData);

    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des données');
      console.error('Error fetching journal data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour obtenir la description de la période affichée
  const getPeriodDescription = () => {
    const now = new Date();
    
    switch (periodType) {
      case 'today':
        const todayStart = adjustToTwoAM(now, true);
        const todayEnd = adjustToTwoAM(now, false);
        return `Aujourd'hui (${todayStart.toLocaleDateString('fr-FR')} 02:00 - ${todayEnd.toLocaleDateString('fr-FR')} 02:00)`;
        
      case 'month':
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const firstDayNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        const monthStart = adjustToTwoAM(firstDayOfMonth, true);
        const monthEnd = adjustToTwoAM(firstDayNextMonth, true);
        return `Ce mois (${monthStart.toLocaleDateString('fr-FR')} 02:00 - ${monthEnd.toLocaleDateString('fr-FR')} 02:00)`;
        
      case 'custom':
        const customStart = adjustToTwoAM(new Date(startDate), true);
        const customEnd = adjustToTwoAM(new Date(endDate), false);
        return `Période personnalisée (${customStart.toLocaleDateString('fr-FR')} 02:00 - ${customEnd.toLocaleDateString('fr-FR')} 02:00)`;
        
      default:
        return '';
    }
  };

  // ... (le reste de vos fonctions reste inchangé: getTypeColor, getTypeIcon, getPaymentTypeColor, calculateTotals, calculateTotalsByType, exportToCSV, generatePDF, handlePrint, etc.)

  const getTypeColor = (type) => {
    switch (type) {
      case 'abonnement': return 'primary';
      case 'reservation': return 'secondary';
      case 'assurance': return 'info';
      case 'depense': return 'error';
      default: return 'default';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'abonnement': return '';
      case 'reservation': return '📅';
      case 'assurance': return '🛡️';
      case 'depense': return '💸';
      default: return '📊';
    }
  };

  const getPaymentTypeColor = (type) => {
    switch (type) {
      case 'espece': return 'success';
      case 'carte': return 'warning';
      case 'cheque': return 'info';
      case 'virement': return 'secondary';
      default: return 'default';
    }
  };

  const calculateTotals = () => {
    const totals = journalData.reduce((acc, item) => ({
      credit: acc.credit + parseFloat(replaceNullWithZero(item.credit)),
      debit: acc.debit + parseFloat(replaceNullWithZero(item.debit)),
      solde: acc.solde + (parseFloat(replaceNullWithZero(item.credit)) - parseFloat(replaceNullWithZero(item.debit)))
    }), { credit: 0, debit: 0, solde: 0 });

    return totals;
  };

  // Calculer les totaux par type
  const calculateTotalsByType = () => {
    const totalsByType = journalData.reduce((acc, item) => {
      const type = item.type;
      if (!acc[type]) {
        acc[type] = {
          count: 0,
          amount: 0,
          credit: 0,
          debit: 0
        };
      }
      acc[type].count += 1;
      acc[type].amount += parseFloat(replaceNullWithZero(item.credit)) + parseFloat(replaceNullWithZero(item.debit));
      acc[type].credit += parseFloat(replaceNullWithZero(item.credit));
      acc[type].debit += parseFloat(replaceNullWithZero(item.debit));
      return acc;
    }, {});

    return totalsByType;
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Description', 'Débit', 'Crédit', 'Type Paiement', 'Avance'];
    const csvData = journalData.map(item => [
      new Date(item.date_operation).toLocaleDateString(),
      item.type,
      item.description,
      replaceNullWithZero(item.credit),
      replaceNullWithZero(item.debit),
      item.type_paiement,
      replaceNullWithZero(item.avance)
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `journal-${startDate}-${endDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generatePDF = async () => {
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
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = imgHeight / imgWidth;
      const pdfImgHeight = pdfWidth * ratio;
      
      const yPosition = (pdfHeight - pdfImgHeight) / 2;
      pdf.addImage(imgData, 'PNG', 0, yPosition, pdfWidth, pdfImgHeight);
      pdf.save(`journal-comptable-${startDate}-${endDate}.pdf`);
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
        <title>Journal Comptable - ${startDate} à ${endDate}</title>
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
            margin-bottom: 25px;
            border-bottom: 2px solid #efae16;
            padding-bottom: 15px;
          }
          .print-header h1 {
            color: #efae16;
            margin: 0 0 10px 0;
            font-size: 28px;
          }
          .print-header h2 {
            color: #333;
            margin: 10px 0;
            font-size: 18px;
          }
          .table-container {
            margin: 20px 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th {
            background-color: #f5f5f5;
            padding: 12px 8px;
            text-align: left;
            border-bottom: 2px solid #ddd;
            font-weight: bold;
          }
          td {
            padding: 10px 8px;
            border-bottom: 1px solid #eee;
          }
          .credit-amount {
            color: #4caf50;
            font-weight: bold;
            text-align: right;
          }
          .debit-amount {
            color: #f44336;
            font-weight: bold;
            text-align: right;
          }
          .total-row {
            background-color: #f8f9fa;
            font-weight: bold;
            border-top: 2px solid #ddd;
          }
          .chip {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: bold;
          }
          .chip-primary { background: #1976d2; color: white; }
          .chip-secondary { background: #9c27b0; color: white; }
          .chip-info { background: #0288d1; color: white; }
          .chip-error { background: #d32f2f; color: white; }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px dashed #e0e0e0;
            color: #666;
            font-size: 12px;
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

  const totals = calculateTotals();
  const totalsByType = calculateTotalsByType();

  const PrintDialog = () => (
    <Dialog open={printOpen} onClose={() => setPrintOpen(false)} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Impression du Journal Comptable</Typography>
          <IconButton onClick={() => setPrintOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        <Box ref={receiptRef} sx={{ p: 3 }} id="journal-print-content">
          {/* En-tête d'impression */}
          <Box sx={{ textAlign: 'center', mb: 3, pb: 2, borderBottom: '2px solid #efae16' }}>
            <Typography variant="h4" fontWeight="bold" color="#efae16" gutterBottom>
              JOURNAL COMPTABLE
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {getPeriodDescription()}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Généré le {new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR')}
            </Typography>
          </Box>

          {/* Tableau des opérations avec totaux */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#efae16', borderLeft: '4px solid #efae16', pl: 1 }}>
              DÉTAIL DES OPÉRATIONS ({journalData.length} opérations)
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Date</strong></TableCell>
                    <TableCell><strong>Type</strong></TableCell>
                    <TableCell><strong>Description</strong></TableCell>
                    <TableCell align="right"><strong>Débit</strong></TableCell>
                    <TableCell align="right"><strong>Crédit</strong></TableCell>
                    <TableCell><strong>Type Paiement</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {journalData.map((operation, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {new Date(operation.date_operation).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell>
                        <Box 
                          component="span" 
                          sx={{
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            color: 'white',
                            bgcolor: 
                              operation.type === 'abonnement' ? '#1976d2' :
                              operation.type === 'reservation' ? '#9c27b0' :
                              operation.type === 'assurance' ? '#0288d1' : '#d32f2f'
                          }}
                        >
                          {getTypeIcon(operation.type)} {operation.type}
                        </Box>
                      </TableCell>
                      <TableCell>{operation.description}</TableCell>
                      <TableCell align="right" sx={{ color: '#4caf50', fontWeight: 'bold' }}>
                        {replaceNullWithZero(operation.credit) > 0 ? `${parseFloat(replaceNullWithZero(operation.credit)).toFixed(2)} dt` : '-'}
                      </TableCell>
                      <TableCell align="right" sx={{ color: '#f44336', fontWeight: 'bold' }}>
                        {replaceNullWithZero(operation.debit) > 0 ? `${parseFloat(replaceNullWithZero(operation.debit)).toFixed(2)} dt` : '-'}
                      </TableCell>
                      <TableCell>
                        <Box 
                          component="span" 
                          sx={{
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            fontSize: '0.75rem',
                            border: '1px solid',
                            borderColor: 
                              operation.type_paiement === 'espece' ? '#4caf50' :
                              operation.type_paiement === 'carte' ? '#ff9800' :
                              operation.type_paiement === 'cheque' ? '#2196f3' : '#9c27b0',
                            color: 
                              operation.type_paiement === 'espece' ? '#4caf50' :
                              operation.type_paiement === 'carte' ? '#ff9800' :
                              operation.type_paiement === 'cheque' ? '#2196f3' : '#9c27b0'
                          }}
                        >
                          {operation.type_paiement}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {/* Ligne des totaux */}
                  <TableRow className="total-row">
                    <TableCell colSpan={3} align="center" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                      TOTAUX
                    </TableCell>
                    <TableCell align="right" sx={{ color: '#4caf50', fontWeight: 'bold', fontSize: '1rem' }}>
                      {totals.credit.toFixed(2)} dt
                    </TableCell>
                    <TableCell align="right" sx={{ color: '#f44336', fontWeight: 'bold', fontSize: '1rem' }}>
                      {totals.debit.toFixed(2)} dt
                    </TableCell>
                    <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                      Solde: {totals.solde.toFixed(2)} dt
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {/* Statistiques par type de paiement */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ color: '#efae16', borderLeft: '4px solid #efae16', pl: 1 }}>
              STATISTIQUES PAR TYPE DE PAIEMENT 
            </Typography>
            <Grid container spacing={2}>
              {statsData.map((stat, index) => (
                <Grid item xs={6} md={3} key={index}>
                  <Card variant="outlined">
                    <CardContent sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="subtitle2" gutterBottom fontWeight="bold">
                        {stat.type_paiement.toUpperCase()}
                      </Typography>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          color: stat.type_flux === 'credit' ? '#4caf50' : '#f44336',
                          fontWeight: 'bold'
                        }}
                      >
                        {parseFloat(replaceNullWithZero(stat.total_montant)).toFixed(2)} dt
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {stat.nb_operations} opérations
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>

          {/* Pied de page */}
          <Box sx={{ textAlign: 'center', mt: 4, pt: 2, borderTop: '1px dashed #e0e0e0' }}>
            <Typography variant="body2" color="text.secondary">
              Document généré automatiquement - Vamos Sports Center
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
          onClick={() => setPrintOpen(false)}
        >
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }} style={{color: "#000"}}>
        Journal Comptable 
      </Typography>

      {/* Filtres et Contrôles */}
      <Card sx={{ mb: 3, p: 2 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            {/* Sélecteur de période */}
            <Grid item xs={12} sm={3}>
              <FormControl fullWidth>
                <InputLabel>Période</InputLabel>
                <Select
                  value={periodType}
                  onChange={(e) => handlePeriodTypeChange(e.target.value)}
                  label="Période"
                >
                  <MenuItem value="today">
                    <Box display="flex" alignItems="center" gap={1}>
                      <TodayIcon fontSize="small" />
                      <span>Aujourd'hui</span>
                    </Box>
                  </MenuItem>
                  <MenuItem value="month">
                    <Box display="flex" alignItems="center" gap={1}>
                      <CalendarMonthIcon fontSize="small" />
                      <span>Ce mois</span>
                    </Box>
                  </MenuItem>
                  <MenuItem value="custom">
                    <Box display="flex" alignItems="center" gap={1}>
                      <DateRangeIcon fontSize="small" />
                      <span>Période personnalisée</span>
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Champs de date (visibles seulement pour période personnalisée) */}
            {periodType === 'custom' && (
              <>
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="Date de début"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={3}>
                  <TextField
                    fullWidth
                    label="Date de fin"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12} sm={periodType === 'custom' ? 3 : 2}>
              <FormControl fullWidth>
                <InputLabel>Vue</InputLabel>
                <Select
                  value={viewType}
                  onChange={(e) => setViewType(e.target.value)}
                  label="Vue"
                >
                  <MenuItem value="detailed">Détail des opérations</MenuItem>
                  <MenuItem value="grouped">Vue groupée</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={periodType === 'custom' ? 2 : 2}>
              <FormControl fullWidth>
                <InputLabel>Regrouper par</InputLabel>
                <Select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value)}
                  label="Regrouper par"
                  disabled={viewType !== 'grouped'}
                >
                  <MenuItem value="day">Jour</MenuItem>
                  <MenuItem value="month">Mois</MenuItem>
                  <MenuItem value="year">Année</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Boutons d'action */}
            <Grid item xs={12} sm={periodType === 'custom' ? 4 : 3}>
              <Button
                variant="contained"
                startIcon={<DateRangeIcon />}
                onClick={fetchJournalData}
                disabled={loading}
                fullWidth
              >
                {loading ? <CircularProgress size={24} /> : 'Actualiser'}
              </Button>
            </Grid>
            <Grid item xs={12} sm={periodType === 'custom' ? 4 : 3}>
              <Button
                variant="outlined"
                startIcon={<DownloadIcon />}
                onClick={exportToCSV}
                disabled={journalData.length === 0}
                fullWidth
              >
                Exporter CSV
              </Button>
            </Grid>
            <Grid item xs={12} sm={periodType === 'custom' ? 4 : 3}>
              <Button
                variant="contained"
                startIcon={<PrintIcon />}
                onClick={() => setPrintOpen(true)}
                disabled={journalData.length === 0}
                sx={{ background: '#efae16', '&:hover': { background: '#db9a00' } }}
                fullWidth
              >
                Imprimer
              </Button>
            </Grid>
          </Grid>

          {/* Indicateur de période actuelle */}
          <Box sx={{ mt: 2, p: 1, bgcolor: 'grey.50', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              📅 {getPeriodDescription()}
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Statistiques par type d'opération */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Répartition par Type d'Opération
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(totalsByType).map(([type, data]) => (
              <Grid item xs={6} sm={3} key={type}>
                <Card variant="outlined" sx={{ textAlign: 'center' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                      <Typography variant="h6" sx={{ mr: 1 }}>
                        {getTypeIcon(type)}
                      </Typography>
                      <Typography variant="subtitle2" fontWeight="bold" textTransform="capitalize">
                        {type}
                      </Typography>
                    </Box>
                    <Typography variant="h6" color={data.credit > data.debit ? 'success.main' : 'error.main'}>
                      {Math.max(data.credit, data.debit).toFixed(2)} dt
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {data.count} opération(s)
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Tableau des Opérations */}
      {viewType === 'detailed' ? (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {periodType === 'today' 
                ? `Opérations du jour (${journalData.length} opérations)`
                : `Détail des Opérations (${journalData.length} opérations)`
              }
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Description</TableCell>             
                    <TableCell align="right">Débit</TableCell>
                    <TableCell align="right">Crédit</TableCell>
                    <TableCell>Type Paiement</TableCell>
                    <TableCell align="right">Avance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {journalData.map((operation, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {new Date(operation.date_operation).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={`${getTypeIcon(operation.type)} ${operation.type}`}
                          color={getTypeColor(operation.type)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{operation.description}</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                        {replaceNullWithZero(operation.credit) > 0 ? `${parseFloat(replaceNullWithZero(operation.credit)).toFixed(2)} dt` : '-'}
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                        {replaceNullWithZero(operation.debit) > 0 ? `${parseFloat(replaceNullWithZero(operation.debit)).toFixed(2)} dt` : '-'}
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={operation.type_paiement} 
                          color={getPaymentTypeColor(operation.type_paiement)}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell align="right">
                        {replaceNullWithZero(operation.avance) > 0 ? `${parseFloat(replaceNullWithZero(operation.avance)).toFixed(2)} dt` : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {/* Ligne des totaux */}
                  <TableRow sx={{ backgroundColor: 'grey.50', fontWeight: 'bold' }} >
                    <TableCell colSpan={3} align="center" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                      TOTAUX
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold', fontSize: '1rem' }}>
                      {totals.credit.toFixed(2)} dt
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'error.main', fontWeight: 'bold', fontSize: '1rem' }}>
                      {totals.debit.toFixed(2)} dt
                    </TableCell>
                    <TableCell colSpan={2} align="center" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>
                      Solde: {totals.solde.toFixed(2)} dt
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Vue Groupée par {groupBy === 'day' ? 'Jour' : groupBy === 'month' ? 'Mois' : 'Année'}
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Période</TableCell>
                    <TableCell align="right">Nb. Opérations</TableCell>
                    <TableCell align="right">Total Crédit</TableCell>
                    <TableCell align="right">Total Débit</TableCell>
                    <TableCell align="right">Solde</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {groupedData.map((group, index) => (
                    <TableRow key={index}>
                      <TableCell>{group.date_formatted}</TableCell>
                      <TableCell align="right">{group.nb_operations}</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                        {parseFloat(replaceNullWithZero(group.total_credit)).toFixed(2)} dt
                      </TableCell>
                      <TableCell align="right" sx={{ color: 'error.main', fontWeight: 'bold' }}>
                        {parseFloat(replaceNullWithZero(group.total_debit)).toFixed(2)} dt
                      </TableCell>
                      <TableCell align="right" sx={{ 
                        color: group.solde_periode >= 0 ? 'success.main' : 'error.main', 
                        fontWeight: 'bold' 
                      }}>
                        {parseFloat(replaceNullWithZero(group.solde_periode)).toFixed(2)} dt
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Statistiques par Type de Paiement */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography style={{color : "#000"}} variant="h6" gutterBottom>
            Statistiques par Type de Paiement
          </Typography>
          <Grid container spacing={2}>
            {statsData.map((stat, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography style={{color : "#000"  }} variant="subtitle2" gutterBottom>
                      {stat.type_paiement.toUpperCase()}
                    </Typography>
                    <Typography variant="h6" color={stat.type_flux === 'credit' ? 'success.main' : 'error.main'}>
                      {parseFloat(replaceNullWithZero(stat.total_montant)).toFixed(2)} dt
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.nb_operations} opérations
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Dialog d'impression */}
      <PrintDialog />
    </Box>
  );
};

export default JournalierContainer;