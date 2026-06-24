import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Grid,
    Box,
    Divider,
    Chip,
    Avatar,
    Paper,
    Zoom,
    Fade,
    useTheme
} from "@mui/material";
import {
    Close as CloseIcon,
    Person as PersonIcon,
    Event as EventIcon,
    Payment as PaymentIcon,
    School as SchoolIcon,
    Description as DescriptionIcon,
    Info as InfoIcon,
    AttachMoney as AttachMoneyIcon,
    CalendarToday as CalendarTodayIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon
} from "@mui/icons-material";

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Zoom ref={ref} {...props} />;
});

const DetailCard = ({ title, icon: Icon, children }) => (
    <Paper
        elevation={0}
        sx={{
            p: 2.5,
            height: '100%',
            bgcolor: '#fff',
            borderRadius: 4,
            border: '1px solid rgba(0,0,0,0.08)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }
        }}
    >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <Avatar sx={{
                bgcolor: 'rgba(212,175,55,0.1)',
                color: '#d4af37',
                width: 32,
                height: 32
            }}>
                <Icon sx={{ fontSize: 18 }} />
            </Avatar>
            <Typography variant="subtitle1" fontWeight="700" sx={{ color: '#000' }}>
                {title}
            </Typography>
        </Box>
        {children}
    </Paper>
);

const DetailRow = ({ label, value, highlight = false }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5, alignItems: 'center' }}>
        <Typography variant="body2" sx={{ color: '#666', fontWeight: 500 }}>
            {label}
        </Typography>
        <Typography
            variant="body2"
            fontWeight={highlight ? "700" : "600"}
            sx={{ color: highlight ? '#d4af37' : '#000' }}
        >
            {value || "-"}
        </Typography>
    </Box>
);

const AbonnementDetailsModal = ({ open, onClose, abonnement, adherents, cours }) => {
    if (!abonnement) return null;

    const getAdherentName = (id) => {
        const adherent = adherents?.find((a) => a.id === id);
        return adherent ? `${adherent.nom} ${adherent.prenom}` : "Inconnu";
    };

    const getCoursName = (id) => {
        const cour = cours?.find((c) => c.id === id);
        return cour ? cour.nom : "Inconnu";
    };

    const formatDate = (dateString, full = false) => {
        try {
            if (!dateString) return "-";
            const options = full
                ? { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
                : { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(dateString).toLocaleDateString('fr-FR', options);
        } catch {
            return dateString;
        }
    };

    const formatPrice = (price) => {
        return parseFloat(price || 0).toFixed(2) + " DT";
    };

    const isExpired = new Date(abonnement.date_fin) < new Date();
    const adherentName = getAdherentName(abonnement.adherent_id);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            TransitionComponent={Transition}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 4,
                    overflow: 'hidden',
                    bgcolor: '#f8f9fa'
                }
            }}
        >
            {/* Header */}
            <Box sx={{
                bgcolor: '#d4af37',
                px: 3,
                py: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '4px solid #000'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{
                        bgcolor: '#000',
                        color: '#d4af37',
                        fontWeight: 'bold',
                        width: 44,
                        height: 44,
                        border: '2px solid #fff'
                    }}>
                        {adherentName.charAt(0)}
                    </Avatar>
                    <Box>
                        <Typography variant="h6" fontWeight="800" sx={{ color: '#000', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                            Détails Abonnement
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.7)', display: 'block', mt: 0.5 }}>
                            #{abonnement.id} • Créé le {formatDate(abonnement.created_at)}
                        </Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Chip
                        icon={isExpired ? <CancelIcon sx={{ fill: '#fff !important' }} /> : <CheckCircleIcon sx={{ fill: '#fff !important' }} />}
                        label={isExpired ? "EXPIRÉ" : "ACTIF"}
                        sx={{
                            bgcolor: isExpired ? '#d32f2f' : '#2e7d32',
                            color: '#fff',
                            fontWeight: 'bold',
                            border: '1px solid rgba(255,255,255,0.2)'
                        }}
                    />
                </Box>
            </Box>

            <DialogContent sx={{ p: 3 }}>
                <Grid container spacing={3}>
                    {/* Adhérent Info */}
                    <Grid item xs={12} md={4}>
                        <DetailCard title="Adhérent" icon={PersonIcon}>
                            <Box sx={{ textAlign: 'center', mb: 2 }}>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 0.5 }}>
                                    {adherentName}
                                </Typography>
                                <Chip
                                    label={getCoursName(abonnement.cours_id)}
                                    size="small"
                                    sx={{ bgcolor: '#000', color: '#d4af37', fontWeight: 'bold' }}
                                />
                            </Box>
                            <Divider sx={{ my: 1.5, borderColor: 'rgba(0,0,0,0.05)' }} />
                            <DetailRow label="Groupe" value={abonnement.nom_groupe} />
                            <DetailRow label="Type" value={abonnement.pack_nom ? "Pack" : "Standard"} />
                        </DetailCard>
                    </Grid>

                    {/* Période */}
                    <Grid item xs={12} md={4}>
                        <DetailCard title="Période" icon={CalendarTodayIcon}>
                            <DetailRow label="Début" value={formatDate(abonnement.date_debut)} />
                            <DetailRow label="Fin" value={formatDate(abonnement.date_fin)} />
                            <Divider sx={{ my: 1.5, borderColor: 'rgba(0,0,0,0.05)' }} />
                            <DetailRow label="Durée" value={`${abonnement.durer_mois} mois`} highlight />
                            <DetailRow label="Séances" value={`${abonnement.nombre_activiter || 1} / sem`} />
                        </DetailCard>
                    </Grid>

                    {/* Paiement */}
                    <Grid item xs={12} md={4}>
                        <DetailCard title="Paiement" icon={AttachMoneyIcon}>
                            <DetailRow label="Prix Total" value={formatPrice(abonnement.prix_ttc)} highlight />
                            <DetailRow label="Avance" value={formatPrice(abonnement.avance_paiement)} />
                            <DetailRow label="Reste" value={formatPrice(parseFloat(abonnement.prix_ttc || 0) - parseFloat(abonnement.avance_paiement || 0))} />
                            <Divider sx={{ my: 1.5, borderColor: 'rgba(0,0,0,0.05)' }} />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="body2" sx={{ color: '#666' }}>Mode</Typography>
                                <Chip
                                    label={abonnement.type_paiement?.toUpperCase() || "?"}
                                    size="small"
                                    variant="outlined"
                                    sx={{ borderColor: '#d4af37', color: '#000', fontWeight: 'bold', height: 24 }}
                                />
                            </Box>
                        </DetailCard>
                    </Grid>

                    {/* Remarque */}
                    {abonnement.remarque && (
                        <Grid item xs={12}>
                            <Paper sx={{ p: 2, bgcolor: '#fff9e6', borderRadius: 2, border: '1px dashed #d4af37' }}>
                                <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#b8941f', mb: 0.5, display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <InfoIcon fontSize="small" /> Remarque
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#554', fontStyle: 'italic' }}>
                                    "{abonnement.remarque}"
                                </Typography>
                            </Paper>
                        </Grid>
                    )}

                    {/* Pack Details */}
                    {abonnement.details && abonnement.details.length > 0 && (
                        <Grid item xs={12}>
                            <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, mt: 1 }}>
                                Détails du Pack
                            </Typography>
                            <Grid container spacing={2}>
                                {abonnement.details.map((detail, index) => (
                                    <Grid item xs={12} sm={6} md={4} key={index}>
                                        <Paper
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                bgcolor: '#fff',
                                                borderRadius: 3,
                                                border: '1px solid #eee',
                                                position: 'relative',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            <Box sx={{ position: 'absolute', top: 0, left: 0, width: 4, height: '100%', bgcolor: '#000' }} />
                                            <Typography variant="subtitle2" fontWeight="bold" sx={{ color: '#000', mb: 0.5 }}>
                                                {detail.ecole_nom || "Activité"}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: '#666' }}>
                                                {detail.groupe_nom}
                                            </Typography>
                                            <Chip
                                                label={`${detail.nbr_seances} séances`}
                                                size="small"
                                                sx={{ mt: 1, height: 20, fontSize: '0.65rem', bgcolor: '#f5f5f5' }}
                                            />
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        </Grid>
                    )}
                </Grid>
            </DialogContent>

            <DialogActions sx={{ p: 3, pt: 1 }}>
                <Button
                    onClick={onClose}
                    variant="contained"
                    size="large"
                    sx={{
                        bgcolor: '#000',
                        color: '#fff',
                        px: 4,
                        borderRadius: 3,
                        fontWeight: 'bold',
                        textTransform: 'none',
                        '&:hover': { bgcolor: '#333' }
                    }}
                >
                    Fermer
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AbonnementDetailsModal;
