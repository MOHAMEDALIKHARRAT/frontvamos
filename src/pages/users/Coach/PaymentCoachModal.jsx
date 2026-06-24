import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Box,
    Alert,
    Divider,
    IconButton,
    InputAdornment,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip
} from '@mui/material';
import {
    Close as CloseIcon,
    Payment as PaymentIcon,
    History as HistoryIcon,
    AccountBalanceWallet as WalletIcon,
    AttachMoney as MoneyIcon,
    CalendarToday as CalendarIcon,
    CreditCard as CreditCardIcon,
    Description as DescriptionIcon,
    CheckCircle as CheckCircleIcon
} from '@mui/icons-material';

const PaymentCoachModal = ({ open, onClose, coach, onSave }) => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem('authToken');
    const [formData, setFormData] = useState({
        montant: '',
        date_paiement: new Date().toISOString().split('T')[0],
        type_paiement: 'salaire',
        methode_paiement: 'espece',
        details: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    useEffect(() => {
        if (open && coach) {
            setFormData({
                montant: '',
                date_paiement: new Date().toISOString().split('T')[0],
                type_paiement: 'salaire',
                methode_paiement: 'espece',
                details: ''
            });
            setError(null);
            setSuccess(false);
            fetchPaymentHistory();
        }
    }, [open, coach]);

    const fetchPaymentHistory = async () => {
        if (!coach?.id) return;
        setLoadingHistory(true);
        try {
            const res = await axios.get(`${API_BASE_URL}/paymentCoach/${coach.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setPaymentHistory(res.data || []);
        } catch (err) {
            console.error("Erreur chargement historique:", err);
            setPaymentHistory([]);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.montant || parseFloat(formData.montant) <= 0) {
            setError("Le montant doit être supérieur à 0");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            let enrichedDetails = formData.details || '';

            if (formData.methode_paiement === 'cheque') {
                const chequeDetails = [
                    formData.cheque_banque ? `Banque: ${formData.cheque_banque}` : '',
                    formData.cheque_numero ? `N°: ${formData.cheque_numero}` : '',
                    formData.cheque_date ? `Date: ${formData.cheque_date}` : ''
                ].filter(Boolean).join(', ');
                if (chequeDetails) {
                    enrichedDetails = enrichedDetails
                        ? `${enrichedDetails}\n[Chèque: ${chequeDetails}]`
                        : `[Chèque: ${chequeDetails}]`;
                }
            } else if (formData.methode_paiement === 'virement') {
                const virementDetails = [
                    formData.virement_banque ? `Banque: ${formData.virement_banque}` : '',
                    formData.virement_reference ? `Ref: ${formData.virement_reference}` : ''
                ].filter(Boolean).join(', ');
                if (virementDetails) {
                    enrichedDetails = enrichedDetails
                        ? `${enrichedDetails}\n[Virement: ${virementDetails}]`
                        : `[Virement: ${virementDetails}]`;
                }
            }

            await axios.post(`${API_BASE_URL}/paymentCoach`, {
                coach_id: coach.id,
                montant: parseFloat(formData.montant),
                date_paiement: formData.date_paiement,
                type_paiement: formData.type_paiement,
                methode_paiement: formData.methode_paiement,
                details: enrichedDetails
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setSuccess(true);
            setTimeout(() => {
                onSave();
                onClose();
            }, 1200);
        } catch (err) {
            console.error("Erreur paiement:", err);
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement du paiement");
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '-';
        try {
            return new Date(dateStr).toLocaleDateString('fr-FR');
        } catch {
            return dateStr;
        }
    };

    const getTypePaiementLabel = (type) => {
        const labels = {
            salaire: 'Salaire',
            avance: 'Avance',
            commission: 'Commission',
            prime: 'Prime',
            autre: 'Autre'
        };
        return labels[type] || type;
    };

    const getMethodePaiementLabel = (methode) => {
        const labels = {
            espece: 'Espèce',
            cheque: 'Chèque',
            virement: 'Virement',
            carte: 'Carte',
            tpe: 'TPE'
        };
        return labels[methode] || methode;
    };

    const getMethodeColor = (methode) => {
        const colors = {
            espece: '#27ae60',
            cheque: '#e67e22',
            virement: '#3498db',
            carte: '#8e44ad',
            tpe: '#2c3e50'
        };
        return colors[methode] || '#7f8c8d';
    };

    if (!coach) return null;

    const resteAPayer = coach.resteAPayer || 0;
    const coachName = coach.nomComplet || `${coach.prenom || ''} ${coach.nom || ''}`;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    border: '2px solid #000',
                    bgcolor: '#fff',
                    position: 'relative',
                    overflow: 'hidden',
                    maxHeight: '90vh'
                }
            }}
        >
            {/* Barre décorative */}
            <Box sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: 4,
                background: 'linear-gradient(90deg, #27ae60 0%, #2c3e50 100%)',
            }} />

            <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pt: 1
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{
                            width: 50,
                            height: 50,
                            borderRadius: 2,
                            bgcolor: '#27ae60',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid #000'
                        }}>
                            <PaymentIcon sx={{ fontSize: 28, color: '#fff' }} />
                        </Box>
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: '800', color: '#000' }}>
                                Payer Coach
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#666' }}>
                                {coachName}
                            </Typography>
                        </Box>
                    </Box>
                    <IconButton
                        onClick={onClose}
                        sx={{
                            color: '#000',
                            '&:hover': {
                                color: '#27ae60',
                                bgcolor: 'rgba(39,174,96,0.1)'
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)', mx: 3 }} />

            <DialogContent sx={{ pt: 3, overflowY: 'auto' }}>
                {error && (
                    <Alert
                        severity="error"
                        sx={{
                            mb: 3,
                            borderRadius: 2,
                            bgcolor: '#000',
                            color: '#fff',
                            border: '2px solid #e74c3c',
                            '& .MuiAlert-icon': { color: '#e74c3c' }
                        }}
                        onClose={() => setError("")}
                    >
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert
                        severity="success"
                        sx={{
                            mb: 3,
                            borderRadius: 2,
                            bgcolor: '#27ae60',
                            color: '#fff',
                            border: '2px solid #000',
                            '& .MuiAlert-icon': { color: '#fff' }
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CheckCircleIcon />
                            <Typography variant="body1" fontWeight="600">
                                Paiement enregistré avec succès !
                            </Typography>
                        </Box>
                    </Alert>
                )}

                {/* Reste à payer */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 2.5,
                        mb: 3,
                        borderRadius: 2,
                        border: '2px solid #000',
                        bgcolor: resteAPayer > 0 ? 'rgba(231,76,60,0.05)' : 'rgba(39,174,96,0.05)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <WalletIcon sx={{ color: resteAPayer > 0 ? '#e74c3c' : '#27ae60', fontSize: 28 }} />
                            <Box>
                                <Typography variant="body2" sx={{ color: '#666', fontWeight: '500' }}>
                                    Reste à payer
                                </Typography>
                                <Typography variant="h5" sx={{
                                    fontWeight: '800',
                                    color: resteAPayer > 0 ? '#e74c3c' : '#27ae60'
                                }}>
                                    {(Math.trunc(resteAPayer * 1000) / 1000).toFixed(3)} DT
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="caption" sx={{ color: '#999' }}>
                                Total versé: {(Math.trunc((coach.totalPaid || 0) * 1000) / 1000).toFixed(3)} DT
                            </Typography>
                        </Box>
                    </Box>
                </Paper>

                {/* Historique des paiements */}
                <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                        <HistoryIcon sx={{ color: '#2c3e50', fontSize: 22 }} />
                        <Typography variant="subtitle1" sx={{ fontWeight: '700', color: '#000' }}>
                            Historique des paiements
                        </Typography>
                    </Box>

                    {loadingHistory ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 3 }}>
                            <CircularProgress size={24} sx={{ color: '#27ae60' }} />
                            <Typography variant="body2" sx={{ ml: 1, color: '#666' }}>Chargement...</Typography>
                        </Box>
                    ) : paymentHistory.length === 0 ? (
                        <Paper elevation={0} sx={{
                            p: 3,
                            textAlign: 'center',
                            borderRadius: 2,
                            border: '1px dashed #ccc',
                            bgcolor: '#fafafa'
                        }}>
                            <Typography variant="body2" sx={{ color: '#999' }}>
                                Aucun paiement enregistré pour ce coach
                            </Typography>
                        </Paper>
                    ) : (
                        <TableContainer
                            component={Paper}
                            elevation={0}
                            sx={{
                                borderRadius: 2,
                                border: '1px solid #e0e0e0',
                                maxHeight: 250,
                                overflow: 'auto'
                            }}
                        >
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: '700', bgcolor: '#2c3e50', color: '#fff', fontSize: '0.8rem' }}>Date</TableCell>
                                        <TableCell sx={{ fontWeight: '700', bgcolor: '#2c3e50', color: '#fff', fontSize: '0.8rem' }}>Montant</TableCell>
                                        <TableCell sx={{ fontWeight: '700', bgcolor: '#2c3e50', color: '#fff', fontSize: '0.8rem' }}>Type</TableCell>
                                        <TableCell sx={{ fontWeight: '700', bgcolor: '#2c3e50', color: '#fff', fontSize: '0.8rem' }}>Méthode</TableCell>
                                        <TableCell sx={{ fontWeight: '700', bgcolor: '#2c3e50', color: '#fff', fontSize: '0.8rem' }}>Détails</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {paymentHistory.map((payment, index) => (
                                        <TableRow
                                            key={payment.id || index}
                                            sx={{
                                                '&:nth-of-type(even)': { bgcolor: '#f9f9f9' },
                                                '&:hover': { bgcolor: '#f0f0f0' }
                                            }}
                                        >
                                            <TableCell sx={{ fontSize: '0.8rem' }}>
                                                {formatDate(payment.date_paiement)}
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.8rem', fontWeight: '600', color: '#27ae60' }}>
                                                {(Math.trunc(parseFloat(payment.montant) * 1000) / 1000).toFixed(3)} DT
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.8rem' }}>
                                                <Chip
                                                    label={getTypePaiementLabel(payment.type_paiement)}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: '#2c3e50',
                                                        color: '#fff',
                                                        fontWeight: '600',
                                                        fontSize: '0.7rem'
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.8rem' }}>
                                                <Chip
                                                    label={getMethodePaiementLabel(payment.methode_paiement)}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: getMethodeColor(payment.methode_paiement),
                                                        color: '#fff',
                                                        fontWeight: '600',
                                                        fontSize: '0.7rem'
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.75rem', color: '#666', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {payment.details || '-'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Box>

                <Divider sx={{ mb: 3, borderColor: 'rgba(0,0,0,0.1)' }} />

                {/* Formulaire de paiement */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <MoneyIcon sx={{ color: '#27ae60', fontSize: 22 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: '700', color: '#000' }}>
                        Nouveau paiement
                    </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* Montant */}
                        <TextField
                            label="Montant (DT)"
                            name="montant"
                            type="number"
                            value={formData.montant}
                            onChange={handleChange}
                            fullWidth
                            required
                            disabled={loading || success}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <MoneyIcon sx={{ color: '#27ae60' }} />
                                    </InputAdornment>
                                ),
                                inputProps: { step: "0.001", min: "0" }
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: '#000' },
                                    '&:hover fieldset': { borderColor: '#27ae60' },
                                    '&.Mui-focused fieldset': { borderColor: '#27ae60' }
                                },
                                '& .MuiInputLabel-root': {
                                    color: '#000',
                                    '&.Mui-focused': { color: '#27ae60' }
                                }
                            }}
                            placeholder="0.000"
                        />

                        {/* Date */}
                        <TextField
                            label="Date de paiement"
                            name="date_paiement"
                            type="date"
                            value={formData.date_paiement}
                            onChange={handleChange}
                            fullWidth
                            required
                            disabled={loading || success}
                            InputLabelProps={{ shrink: true }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <CalendarIcon sx={{ color: '#27ae60' }} />
                                    </InputAdornment>
                                )
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: '#000' },
                                    '&:hover fieldset': { borderColor: '#27ae60' },
                                    '&.Mui-focused fieldset': { borderColor: '#27ae60' }
                                },
                                '& .MuiInputLabel-root': {
                                    color: '#000',
                                    '&.Mui-focused': { color: '#27ae60' }
                                }
                            }}
                        />

                        {/* Type et Méthode de paiement côte à côte */}
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <FormControl fullWidth disabled={loading || success}>
                                <InputLabel sx={{ color: '#000', '&.Mui-focused': { color: '#27ae60' } }}>Type de paiement</InputLabel>
                                <Select
                                    name="type_paiement"
                                    value={formData.type_paiement}
                                    onChange={handleChange}
                                    label="Type de paiement"
                                    startAdornment={
                                        <InputAdornment position="start">
                                            <PaymentIcon sx={{ color: '#27ae60' }} />
                                        </InputAdornment>
                                    }
                                    sx={{
                                        borderRadius: 2,
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#000' },
                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#27ae60' },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#27ae60' }
                                    }}
                                >
                                    <MenuItem value="salaire">Salaire</MenuItem>
                                    <MenuItem value="avance">Avance</MenuItem>
                                    <MenuItem value="commission">Commission</MenuItem>
                                    <MenuItem value="prime">Prime</MenuItem>
                                    <MenuItem value="autre">Autre</MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl fullWidth disabled={loading || success}>
                                <InputLabel sx={{ color: '#000', '&.Mui-focused': { color: '#27ae60' } }}>Méthode de paiement</InputLabel>
                                <Select
                                    name="methode_paiement"
                                    value={formData.methode_paiement}
                                    onChange={handleChange}
                                    label="Méthode de paiement"
                                    startAdornment={
                                        <InputAdornment position="start">
                                            <CreditCardIcon sx={{ color: '#27ae60' }} />
                                        </InputAdornment>
                                    }
                                    sx={{
                                        borderRadius: 2,
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#000' },
                                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#27ae60' },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#27ae60' }
                                    }}
                                >
                                    <MenuItem value="espece">Espèce</MenuItem>
                                    <MenuItem value="tpe">TPE</MenuItem>
                                    <MenuItem value="cheque">Chèque</MenuItem>
                                    <MenuItem value="virement">Virement</MenuItem>
                                    <MenuItem value="carte">Carte Bancaire</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        {/* Détails chèque */}
                        {formData.methode_paiement === 'cheque' && (
                            <Paper elevation={0} sx={{ p: 2, bgcolor: '#fafafa', borderRadius: 2, border: '1px solid #e0e0e0' }}>
                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: '600' }}>Détails du Chèque</Typography>
                                <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                                    <TextField
                                        label="Banque"
                                        name="cheque_banque"
                                        value={formData.cheque_banque || ''}
                                        onChange={handleChange}
                                        size="small"
                                        sx={{ flex: 1, minWidth: 120 }}
                                    />
                                    <TextField
                                        label="N° de chèque"
                                        name="cheque_numero"
                                        value={formData.cheque_numero || ''}
                                        onChange={handleChange}
                                        size="small"
                                        sx={{ flex: 1, minWidth: 120 }}
                                    />
                                    <TextField
                                        label="Date d'émission"
                                        name="cheque_date"
                                        type="date"
                                        value={formData.cheque_date || ''}
                                        onChange={handleChange}
                                        size="small"
                                        InputLabelProps={{ shrink: true }}
                                        sx={{ flex: 1, minWidth: 120 }}
                                    />
                                </Box>
                            </Paper>
                        )}

                        {/* Détails virement */}
                        {formData.methode_paiement === 'virement' && (
                            <Paper elevation={0} sx={{ p: 2, bgcolor: '#fafafa', borderRadius: 2, border: '1px solid #e0e0e0' }}>
                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: '600' }}>Détails du Virement</Typography>
                                <Box sx={{ display: 'flex', gap: 1.5 }}>
                                    <TextField
                                        label="Banque"
                                        name="virement_banque"
                                        value={formData.virement_banque || ''}
                                        onChange={handleChange}
                                        size="small"
                                        sx={{ flex: 1 }}
                                    />
                                    <TextField
                                        label="Référence / Motif"
                                        name="virement_reference"
                                        value={formData.virement_reference || ''}
                                        onChange={handleChange}
                                        size="small"
                                        sx={{ flex: 1 }}
                                    />
                                </Box>
                            </Paper>
                        )}

                        {/* Description */}
                        <TextField
                            label="Détails / Notes"
                            name="details"
                            multiline
                            rows={2}
                            value={formData.details}
                            onChange={handleChange}
                            fullWidth
                            disabled={loading || success}
                            placeholder="Notes supplémentaires..."
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                        <DescriptionIcon sx={{ color: '#27ae60' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: '#000' },
                                    '&:hover fieldset': { borderColor: '#27ae60' },
                                    '&.Mui-focused fieldset': { borderColor: '#27ae60' }
                                },
                                '& .MuiInputLabel-root': {
                                    color: '#000',
                                    '&.Mui-focused': { color: '#27ae60' }
                                }
                            }}
                        />
                    </Box>

                    <Divider sx={{ my: 3, borderColor: 'rgba(0,0,0,0.1)' }} />

                    {/* Actions */}
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                        <Button
                            onClick={onClose}
                            disabled={loading}
                            variant="outlined"
                            sx={{
                                borderRadius: 2,
                                borderColor: '#000',
                                color: '#000',
                                fontWeight: '600',
                                px: 4,
                                py: 1.2,
                                '&:hover': {
                                    borderColor: '#333',
                                    bgcolor: 'rgba(0,0,0,0.05)'
                                }
                            }}
                        >
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={loading || !formData.montant || success}
                            startIcon={loading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : <PaymentIcon />}
                            sx={{
                                borderRadius: 2,
                                bgcolor: '#27ae60',
                                color: '#fff',
                                fontWeight: '700',
                                px: 4,
                                py: 1.2,
                                border: '2px solid #000',
                                '&:hover': {
                                    bgcolor: '#219a52',
                                    transform: 'translateY(-2px)',
                                    boxShadow: '0 8px 20px rgba(39,174,96,0.4)'
                                },
                                '&:disabled': {
                                    bgcolor: '#e0e0e0',
                                    color: '#999',
                                    borderColor: '#ccc'
                                },
                                transition: 'all 0.3s'
                            }}
                        >
                            {loading ? "Enregistrement..." : "Enregistrer le paiement"}
                        </Button>
                    </Box>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default PaymentCoachModal;
