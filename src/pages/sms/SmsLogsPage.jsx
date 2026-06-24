import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, TablePagination, TextField, InputAdornment,
    Chip, CircularProgress, Avatar, Tooltip
} from '@mui/material';
import { Search, Sms, CalendarMonth, Person } from '@mui/icons-material';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const COLORS = {
    primary: { main: '#d4af37', light: '#f5e6b8', dark: '#b8960c' },
    neutral: {
        white: '#ffffff', gray50: '#fafafa', gray100: '#f5f5f5', gray200: '#eeeeee',
        gray300: '#e0e0e0', gray400: '#bdbdbd', gray500: '#9e9e9e', gray600: '#757575',
        gray700: '#616161', gray800: '#424242', gray900: '#212121'
    },
    state: { success: '#4caf50', warning: '#ff9800', error: '#f44336', info: '#2196f3' }
};

const SmsLogsPage = () => {
    const [smsLogs, setSmsLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        fetchSmsLogs();
    }, []);

    const fetchSmsLogs = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/sms-logs`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setSmsLogs(response.data.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des SMS logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredLogs = smsLogs.filter(log => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            (log.adherent_nom?.toLowerCase().includes(q)) ||
            (log.adherent_prenom?.toLowerCase().includes(q)) ||
            (log.adherent_phone?.includes(q)) ||
            (log.reminder_type?.toLowerCase().includes(q)) ||
            (log.contenu_sms?.toLowerCase().includes(q))
        );
    });

    const paginatedLogs = filteredLogs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const formatDateTime = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const getReminderTypeLabel = (type) => {
        const labels = {
            'expiry_7_days': 'Expiration 7j',
            'expiry_3_days': 'Expiration 3j',
            'expiry_1_day': 'Expiration 1j',
            'subscription_confirmation': 'Confirmation',
            'custom': 'Personnalisé'
        };
        return labels[type] || type;
    };

    const getReminderTypeColor = (type) => {
        if (type?.includes('expiry')) return COLORS.state.warning;
        if (type === 'subscription_confirmation') return COLORS.state.success;
        return COLORS.state.info;
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: COLORS.primary.main, width: 56, height: 56 }}>
                        <Sms sx={{ fontSize: 28 }} />
                    </Avatar>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: '800', color: COLORS.neutral.gray900, letterSpacing: '-0.02em' }}>
                            Journal SMS
                        </Typography>
                        <Typography variant="body2" sx={{ color: COLORS.neutral.gray500, fontWeight: '500' }}>
                            Historique de tous les SMS envoyés
                        </Typography>
                    </Box>
                </Box>
                <Chip
                    label={`${filteredLogs.length} SMS`}
                    sx={{
                        background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.primary.dark})`,
                        color: COLORS.neutral.white, fontWeight: '800', borderRadius: '10px',
                        boxShadow: `0 4px 15px ${COLORS.primary.light}`
                    }}
                />
            </Box>

            {/* Search */}
            <TextField
                fullWidth
                variant="outlined"
                placeholder="Rechercher par nom, prénom, téléphone, type..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <Search sx={{ color: COLORS.neutral.gray400 }} />
                        </InputAdornment>
                    )
                }}
                sx={{
                    mb: 3,
                    '& .MuiOutlinedInput-root': {
                        borderRadius: '16px', backgroundColor: COLORS.neutral.white,
                        '& fieldset': { borderColor: COLORS.neutral.gray200 },
                        '&:hover fieldset': { borderColor: COLORS.primary.main },
                        '&.Mui-focused fieldset': { borderColor: COLORS.primary.main, borderWidth: '2px' }
                    }
                }}
            />

            {/* Table */}
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
                    <CircularProgress sx={{ color: COLORS.primary.main }} />
                </Box>
            ) : filteredLogs.length > 0 ? (
                <>
                    <TableContainer component={Paper} elevation={0} sx={{
                        border: `1px solid ${COLORS.neutral.gray200}`, borderRadius: '16px',
                        overflow: 'hidden', backgroundColor: COLORS.neutral.white
                    }}>
                        <Table sx={{ minWidth: 750 }}>
                            <TableHead>
                                <TableRow sx={{ backgroundColor: COLORS.neutral.gray50 }}>
                                    {['#', 'Adhérent', 'Téléphone', 'Type', 'Date d\'envoi', 'Abonnement', 'Contenu SMS', 'Créé le'].map((head) => (
                                        <TableCell key={head} sx={{
                                            color: COLORS.neutral.gray700, fontWeight: '700', fontSize: '0.75rem',
                                            textTransform: 'uppercase', letterSpacing: '0.05em', py: 2.5
                                        }}>
                                            {head}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {paginatedLogs.map((log) => (
                                    <TableRow key={log.id} sx={{ transition: 'all 0.2s', '&:hover': { backgroundColor: COLORS.neutral.gray50 } }}>
                                        <TableCell>
                                            <Typography sx={{ fontWeight: '600', color: COLORS.neutral.gray500, fontSize: '0.85rem' }}>
                                                {log.id}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                <Avatar sx={{
                                                    width: 36, height: 36, bgcolor: COLORS.primary.light,
                                                    color: COLORS.primary.dark, fontSize: '0.8rem', fontWeight: '800'
                                                }}>
                                                    {log.adherent_prenom?.charAt(0)}{log.adherent_nom?.charAt(0)}
                                                </Avatar>
                                                <Box>
                                                    <Typography sx={{ fontWeight: '700', fontSize: '0.85rem', color: COLORS.neutral.gray900 }}>
                                                        {log.adherent_nom || '-'} {log.adherent_prenom || ''}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Typography sx={{ color: COLORS.neutral.gray600, fontSize: '0.85rem' }}>
                                                {log.adherent_phone || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={getReminderTypeLabel(log.reminder_type)}
                                                size="small"
                                                sx={{
                                                    backgroundColor: `${getReminderTypeColor(log.reminder_type)}15`,
                                                    color: getReminderTypeColor(log.reminder_type),
                                                    fontWeight: '700', fontSize: '0.7rem', borderRadius: '6px'
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography sx={{ color: COLORS.neutral.gray700, fontSize: '0.85rem', fontWeight: '600' }}>
                                                {formatDate(log.sent_date)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            {log.date_debut && log.date_fin ? (
                                                <Tooltip title={`Du ${formatDate(log.date_debut)} au ${formatDate(log.date_fin)}`}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <CalendarMonth sx={{ fontSize: 16, color: COLORS.neutral.gray400 }} />
                                                        <Typography sx={{ color: COLORS.neutral.gray600, fontSize: '0.8rem' }}>
                                                            {formatDate(log.date_debut)} → {formatDate(log.date_fin)}
                                                        </Typography>
                                                    </Box>
                                                </Tooltip>
                                            ) : (
                                                <Typography sx={{ color: COLORS.neutral.gray400, fontSize: '0.8rem', fontStyle: 'italic' }}>-</Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{
                                                color: COLORS.neutral.gray600, fontSize: '0.8rem',
                                                minWidth: 300, maxWidth: 450, whiteSpace: 'normal', wordBreak: 'break-word',
                                                fontStyle: log.contenu_sms ? 'normal' : 'italic'
                                            }}>
                                                {log.contenu_sms || 'Non enregistré'}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Typography sx={{ color: COLORS.neutral.gray500, fontSize: '0.8rem' }}>
                                                {formatDateTime(log.created_at)}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25, 50]}
                        component="div"
                        count={filteredLogs.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={(e, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                        labelRowsPerPage="Lignes par page"
                        sx={{ mt: 2, borderTop: `1px solid ${COLORS.neutral.gray100}` }}
                    />
                </>
            ) : (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                    <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 3, bgcolor: COLORS.neutral.gray100 }}>
                        <Sms sx={{ fontSize: 40, color: COLORS.neutral.gray400 }} />
                    </Avatar>
                    <Typography variant="h6" sx={{ color: COLORS.neutral.gray900, fontWeight: '700' }}>
                        Aucun SMS enregistré
                    </Typography>
                    <Typography sx={{ color: COLORS.neutral.gray500, maxWidth: 300, mx: 'auto', mt: 1 }}>
                        Il n'y a pas encore de logs SMS dans le système.
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default SmsLogsPage;
