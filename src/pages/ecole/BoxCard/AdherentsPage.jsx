import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
    Container,
    Paper,
    Box,
    Typography,
    TextField,
    InputAdornment,
    IconButton,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    Avatar,
    Chip,
    CircularProgress,
    Divider,
    Fab,
    Tooltip,
    Menu,
    MenuItem,
    Alert,
    Card,
    CardContent,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Snackbar,
    Dialog as MuiDialog,
    TextField as MuiTextField,
    Select,
    FormControl,
    InputLabel,
    MenuItem as SelectMenuItem
} from '@mui/material';
import {
    Search,
    Clear,
    Add,
    Group,
    ArrowBack,
    Phone,
    Email,
    MoreVert,
    Delete,
    Visibility,
    FilterList,
    Payment,
    SwapHoriz,
    AddCard,
    Archive,
    Unarchive,
    EditCalendar,
    Refresh,
    FilterAlt,
    Download,
    Star
} from '@mui/icons-material';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import axios from 'axios';
import AjouterModaleAdherent from '../AjouterModaleAderent';
import ModalAbonnement from './abonnement/ModalAbonnement';
import PrintAdherents from './PrintAdherents';
import ChangeGroupModal from './ChangeGroupModal';



// Définition des couleurs
const COLORS = {
    primary: {
        main: '#D9D932',
        light: '#F0F0A3',
        dark: '#A5A528',
        hover: '#C4C42D'
    },
    neutral: {
        white: '#FFFFFF',
        black: '#000000',
        gray50: '#FAFAFA',
        gray100: '#F5F5F5',
        gray200: '#E5E5E5',
        gray300: '#D4D4D4',
        gray400: '#A3A3A3',
        gray500: '#737373',
        gray600: '#525252',
        gray700: '#404040',
        gray800: '#262626',
        gray900: '#171717'
    },
    status: {
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
        info: '#3B82F6'
    }
};

// Options de filtrage par statut
const STATUS_OPTIONS = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'sans_abonnement', label: 'Sans abonnement' },
    { value: 'expirer_payer', label: 'Expiré - Payé' },
    { value: 'expirer_non_payer', label: 'Expiré - Non payé' },
    { value: 'nonexpirer_payer', label: 'Valide - Payé' },
    { value: 'nonexpirer_non_payer', label: 'Valide - Non payé' }
];

const AdherentsPage = () => {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem('authToken');
    const navigate = useNavigate();
    const { ecole_id, id: groupeId } = useParams();
    const location = useLocation();
    const { groupe } = location.state || {};

    const [adherents, setAdherents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [actionMenu, setActionMenu] = useState({ anchor: null, adherent: null });
    const [modalOpen, setModalOpen] = useState(false);
    const [modalAbonnementOpen, setModalAbonnementOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [adherentToDelete, setAdherentToDelete] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [showArchived, setShowArchived] = useState(false);

    // Nouvel état pour le filtre par statut (multiple)
    const [statusFilter, setStatusFilter] = useState([]);

    // États pour la modale de changement de groupe
    const [changeGroupModalOpen, setChangeGroupModalOpen] = useState(false);
    const [adherentToChange, setAdherentToChange] = useState(null);

    // État pour la modale d'abonnement individuel
    const [individualAbonnementModalOpen, setIndividualAbonnementModalOpen] = useState(false);
    const [adherentForAbonnement, setAdherentForAbonnement] = useState(null);

    // États pour la modification de date d'abonnement
    const [modifyDateModalOpen, setModifyDateModalOpen] = useState(false);
    const [adherentToModifyDate, setAdherentToModifyDate] = useState(null);
    const [newDateFin, setNewDateFin] = useState('');
    const [modifyDateLoading, setModifyDateLoading] = useState(false);
    const [modifyDateError, setModifyDateError] = useState(null);
    const [modifyDateSuccess, setModifyDateSuccess] = useState(false);

    // Nouveaux états pour les séances
    const [seancesData, setSeancesData] = useState({});
    const [loadingSeances, setLoadingSeances] = useState({});

    const tableRef = useRef();

    // Fonction pour obtenir le libellé du statut
    const getStatusLabel = (statut) => {
        const statusLabels = {
            'sans_abonnement': 'Sans abonnement',
            'expirer_payer': 'Expiré - Payé',
            'expirer_non_payer': 'Expiré - Non payé',
            'nonexpirer_payer': 'Valide - Payé',
            'nonexpirer_non_payer': 'Valide - Non payé'
        };
        return statusLabels[statut] || statut;
    };

    // Fonction pour obtenir la couleur du statut
    const getStatusColor = (statut) => {
        const statusColors = {
            'sans_abonnement': 'default',
            'expirer_payer': 'warning',
            'expirer_non_payer': 'error',
            'nonexpirer_payer': 'success',
            'nonexpirer_non_payer': 'info'
        };
        return statusColors[statut] || 'default';
    };

    // Fonction pour formater la date
    const formatDate = (dateString) => {
        if (!dateString) return '';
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

    // Fonction pour récupérer les données de séances d'un adhérent
    const fetchSeancesData = async (adherentId) => {
        if (seancesData[adherentId] || loadingSeances[adherentId]) {
            return;
        }

        setLoadingSeances(prev => ({ ...prev, [adherentId]: true }));

        try {
            // 1. Récupérer le nombre total de séances achetées
            const totalSeancesResponse = await axios.get(
                `${API_BASE_URL}/session/seances-totales/${adherentId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            // 2. Récupérer les réservations (séances consommées)
            const reservationsResponse = await axios.get(
                `${API_BASE_URL}/session/adherent/${adherentId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            let totalSeances = 0;
            let nombreAbonnements = 0;
            let seancesConsommees = 0;

            // Vérifier la réponse pour le total des séances
            if (totalSeancesResponse.data.success) {
                totalSeances = totalSeancesResponse.data.data.total_seances || 0;
                nombreAbonnements = totalSeancesResponse.data.data.nombre_abonnements || 0;
            }

            // Vérifier la réponse pour les réservations
            if (reservationsResponse.data.success) {
                // Compter le nombre de réservations = séances consommées
                seancesConsommees = reservationsResponse.data.count || 0;
            }

            // Calculer les séances restantes
            const seancesRestantes = totalSeances - seancesConsommees;

            // Stocker les données seulement si le total des séances > 0
            if (totalSeances > 0) {
                setSeancesData(prev => ({
                    ...prev,
                    [adherentId]: {
                        totalSeances: totalSeances,
                        nombreAbonnements: nombreAbonnements,
                        seancesConsommees: seancesConsommees,
                        seancesRestantes: seancesRestantes > 0 ? seancesRestantes : 0,
                        details: totalSeancesResponse.data.data.details_abonnements || []
                    }
                }));
            }

        } catch (error) {
            console.error(`Erreur lors du chargement des séances pour l'adhérent ${adherentId}:`, error);
        } finally {
            setLoadingSeances(prev => ({ ...prev, [adherentId]: false }));
        }
    };

    // Charger les adhérents et les séances
    useEffect(() => {
        const fetchAdherents = async () => {
            if (!groupe) return;

            setLoading(true);
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/adherents/allAdherentsGroupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
                );
                setAdherents(response.data || []);

                // Charger les données de séances pour chaque adhérent
                if (response.data && !showArchived) {
                    response.data.forEach(adherent => {
                        if (adherent.id) {
                            fetchSeancesData(adherent.id);
                        }
                    });
                }
            } catch (error) {
                console.error('Erreur lors du chargement des adhérents:', error);
                setAdherents([]);
                showSnackbar('Erreur lors du chargement des adhérents', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchAdherents();
    }, [groupeId, groupe, showArchived]);

    // Fonctions pour archiver/désarchiver
    const handleArchiveAdherent = async (adherent) => {
        try {
            const response = await axios.patch(`${API_BASE_URL}/adherents/${adherent.id}/archive`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                showSnackbar('Adhérent archivé avec succès', 'success');
                // Recharger la liste
                const fetchUpdatedAdherents = async () => {
                    if (!groupe) return;

                    setLoading(true);
                    try {
                        const response = await axios.get(
                            `${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`, {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                        );
                        setAdherents(response.data || []);
                    } catch (error) {
                        console.error('Erreur lors du rechargement des adhérents:', error);
                        showSnackbar('Erreur lors du rechargement des adhérents', 'error');
                    } finally {
                        setLoading(false);
                    }
                };
                fetchUpdatedAdherents();
            }
        } catch (error) {
            console.error('Erreur lors de l\'archivage de l\'adhérent:', error);
            showSnackbar('Erreur lors de l\'archivage de l\'adhérent', 'error');
        }
        handleActionMenuClose();
    };

    const handleUnarchiveAdherent = async (adherent) => {
        try {
            const response = await axios.patch(`${API_BASE_URL}/adherents/${adherent.id}/unarchive`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                showSnackbar('Adhérent désarchivé avec succès', 'success');
                // Recharger la liste
                const fetchUpdatedAdherents = async () => {
                    if (!groupe) return;

                    setLoading(true);
                    try {
                        const response = await axios.get(
                            `${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`, {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                        );
                        setAdherents(response.data || []);
                    } catch (error) {
                        console.error('Erreur lors du rechargement des adhérents:', error);
                        showSnackbar('Erreur lors du rechargement des adhérents', 'error');
                    } finally {
                        setLoading(false);
                    }
                };
                fetchUpdatedAdherents();
            }
        } catch (error) {
            console.error('Erreur lors du désarchivage de l\'adhérent:', error);
            showSnackbar('Erreur lors du désarchivage de l\'adhérent', 'error');
        }
        handleActionMenuClose();
    };

    // Ouvrir la modale de changement de groupe
    const handleOpenChangeGroupModal = (adherent) => {
        setAdherentToChange(adherent);
        setChangeGroupModalOpen(true);
        handleActionMenuClose();
    };

    // Fermer la modale de changement de groupe
    const handleCloseChangeGroupModal = () => {
        setChangeGroupModalOpen(false);
        setAdherentToChange(null);
    };

    // Ouvrir la modale d'abonnement individuel
    const handleOpenIndividualAbonnementModal = (adherent) => {
        setAdherentForAbonnement(adherent);
        setIndividualAbonnementModalOpen(true);
        handleActionMenuClose();
    };

    // Fermer la modale d'abonnement individuel
    const handleCloseIndividualAbonnementModal = () => {
        setIndividualAbonnementModalOpen(false);
        setAdherentForAbonnement(null);
    };

    // Nouvelles fonctions pour la modification de date d'abonnement
    const handleOpenModifyDateModal = (adherent) => {
        setAdherentToModifyDate(adherent);
        if (adherent.dernier_date_fin) {
            const date = new Date(adherent.dernier_date_fin);
            setNewDateFin(date.toISOString().split('T')[0]);
        } else {
            setNewDateFin('');
        }
        setModifyDateError(null);
        setModifyDateSuccess(false);
        setModifyDateModalOpen(true);
        handleActionMenuClose();
    };

    const handleCloseModifyDateModal = () => {
        setModifyDateModalOpen(false);
        setAdherentToModifyDate(null);
        setNewDateFin('');
        setModifyDateError(null);
        setModifyDateSuccess(false);
    };

    const handleModifyDate = async () => {
        if (!adherentToModifyDate || !newDateFin || !adherentToModifyDate.id_abonnement) {
            setModifyDateError("Veuillez vérifier les informations de l'abonnement");
            return;
        }

        setModifyDateLoading(true);
        setModifyDateError(null);

        try {
            const response = await axios.patch(
                `${API_BASE_URL}/abnmts/${adherentToModifyDate.id_abonnement}/modify-date-fin`,
                {
                    date_fin: newDateFin
                },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.success) {
                setModifyDateSuccess(true);
                showSnackbar('Date de fin modifiée avec succès', 'success');

                setAdherents(prevAdherents =>
                    prevAdherents.map(adherent =>
                        adherent.id === adherentToModifyDate.id
                            ? {
                                ...adherent,
                                dernier_date_fin: `${newDateFin}T23:00:00.000Z`,
                                statut_abonnement: new Date(newDateFin) >= new Date()
                                    ? adherent.statut_abonnement.includes('nonexpirer')
                                        ? adherent.statut_abonnement
                                        : 'nonexpirer_non_payer'
                                    : adherent.statut_abonnement.includes('expirer')
                                        ? adherent.statut_abonnement
                                        : 'expirer_non_payer'
                            }
                            : adherent
                    )
                );

                setTimeout(() => {
                    handleCloseModifyDateModal();
                }, 1500);
            }
        } catch (error) {
            console.error('Erreur lors de la modification de la date:', error);
            setModifyDateError(error.response?.data?.message || 'Erreur lors de la modification de la date');
        } finally {
            setModifyDateLoading(false);
        }
    };

    // Gérer la réussite du changement de groupe
    const handleChangeGroupSuccess = () => {
        showSnackbar('Groupe modifié avec succès', 'success');
        handleCloseChangeGroupModal();

        const fetchUpdatedAdherents = async () => {
            if (!groupe) return;

            setLoading(true);
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
                );
                setAdherents(response.data || []);
            } catch (error) {
                console.error('Erreur lors du rechargement des adhérents:', error);
                showSnackbar('Erreur lors du rechargement des adhérents', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchUpdatedAdherents();
    };

    // Gérer la réussite de l'abonnement individuel
    const handleIndividualAbonnementSuccess = () => {
        showSnackbar('Abonnement ajouté avec succès', 'success');
        handleCloseIndividualAbonnementModal();

        const fetchUpdatedAdherents = async () => {
            if (!groupe) return;

            setLoading(true);
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`,
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );
                setAdherents(response.data || []);
            } catch (error) {
                console.error('Erreur lors du rechargement des adhérents:', error);
                showSnackbar('Erreur lors du rechargement des adhérents', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchUpdatedAdherents();
    };

    // Filtrer les adhérents avec useMemo - MODIFIÉ POUR INCLURE LE FILTRE PAR STATUT MULTIPLE
    const filteredAdherents = useMemo(() => {
        let filtered = adherents;

        // Filtre par recherche textuelle
        if (searchTerm.trim()) {
            const lowercasedTerm = searchTerm.toLowerCase();
            filtered = filtered.filter(adherent =>
                adherent.nom.toLowerCase().includes(lowercasedTerm) ||
                adherent.prenom.toLowerCase().includes(lowercasedTerm) ||
                adherent.email?.toLowerCase().includes(lowercasedTerm) ||
                (adherent.phone && adherent.phone.includes(searchTerm))
            );
        }

        // Filtre par statut d'abonnement (multiple)
        if (statusFilter.length > 0) {
            filtered = filtered.filter(adherent => statusFilter.includes(adherent.statut_abonnement));
        }

        return filtered;
    }, [searchTerm, adherents, statusFilter]);

    // Pagination avec useMemo
    const paginatedAdherents = useMemo(() => {
        return filteredAdherents.slice(
            page * rowsPerPage,
            page * rowsPerPage + rowsPerPage
        );
    }, [filteredAdherents, page, rowsPerPage]);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleClearSearch = () => {
        setSearchTerm('');
        setPage(0);
    };

    // Fonction pour réinitialiser tous les filtres
    const handleResetFilters = () => {
        setSearchTerm('');
        setStatusFilter([]);
        setPage(0);
    };

    // Fonction pour toggle un statut dans le filtre multiple
    const handleToggleStatusFilter = (status) => {
        setStatusFilter(prev => {
            if (prev.includes(status)) {
                // Retirer le statut s'il est déjà sélectionné
                return prev.filter(s => s !== status);
            } else {
                // Ajouter le statut s'il n'est pas sélectionné
                return [...prev, status];
            }
        });
        setPage(0);
    };

    const handleAddAdherent = () => {
        setModalOpen(true);
    };

    const handleCloseModal = () => {
        setModalOpen(false);
    };

    const handleOpenModalAbonnement = () => {
        setModalAbonnementOpen(true);
    };

    const handleCloseModalAbonnement = () => {
        setModalAbonnementOpen(false);
    };

    const handleAddAdherentSuccess = () => {
        handleCloseModal();
        showSnackbar('Adhérent ajouté avec succès', 'success');

        const fetchUpdatedAdherents = async () => {
            if (!groupe) return;

            setLoading(true);
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
                );
                setAdherents(response.data || []);
            } catch (error) {
                console.error('Erreur lors du rechargement des adhérents:', error);
                showSnackbar('Erreur lors du rechargement des adhérents', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchUpdatedAdherents();
    };

    const handleAddAbonnementSuccess = () => {
        handleCloseModalAbonnement();
        showSnackbar('Abonnement ajouté avec succès', 'success');

        const fetchUpdatedAdherents = async () => {
            if (!groupe) return;

            setLoading(true);
            try {
                const response = await axios.get(
                    `${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${groupe.ecole_id}?archived=${showArchived ? '1' : '0'}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
                );
                setAdherents(response.data || []);
            } catch (error) {
                console.error('Erreur lors du rechargement des adhérents:', error);
                showSnackbar('Erreur lors du rechargement des adhérents', 'error');
            } finally {
                setLoading(false);
            }
        };

        fetchUpdatedAdherents();
    };

    const handleDeleteAdherent = async () => {
        if (!adherentToDelete) return;

        try {
            await axios.delete(`${API_BASE_URL}/adherents/${adherentToDelete.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            setAdherents(prev => prev.filter(adherent => adherent.id !== adherentToDelete.id));

            showSnackbar('Adhérent supprimé avec succès', 'success');
            handleCloseDeleteDialog();
        } catch (error) {
            console.error('Erreur lors de la suppression de l\'adhérent:', error);
            showSnackbar('Erreur lors de la suppression de l\'adhérent', 'error');
        }
    };

    const handleOpenDeleteDialog = (adherent) => {
        setAdherentToDelete(adherent);
        setDeleteDialogOpen(true);
        handleActionMenuClose();
    };

    const handleCloseDeleteDialog = () => {
        setDeleteDialogOpen(false);
        setAdherentToDelete(null);
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleBack = () => {
        navigate(-1);
    };

    const handleActionMenuOpen = (event, adherent) => {
        setActionMenu({ anchor: event.currentTarget, adherent });
    };

    const handleActionMenuClose = () => {
        setActionMenu({ anchor: null, adherent: null });
    };

    const handleViewProfile = (adherent) => {
        navigate(`/profile/${adherent.id}`);
        handleActionMenuClose();
    };

    // Fonction pour rafraîchir toutes les données de séances
    const handleRefreshSeances = () => {
        // Réinitialiser toutes les données de séances
        setSeancesData({});
        setLoadingSeances({});

        // Recharger les séances pour tous les adhérents
        adherents.forEach(adherent => {
            if (adherent.id && !showArchived) {
                fetchSeancesData(adherent.id);
            }
        });

        showSnackbar('Rafraîchissement des séances en cours...', 'info');
    };

    // Composant de modale pour modifier la date de fin
    const ModifyDateModal = () => (
        <MuiDialog
            open={modifyDateModalOpen}
            onClose={handleCloseModifyDateModal}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    border: `2px solid ${COLORS.primary.main}`,
                    backgroundColor: COLORS.neutral.white
                }
            }}
        >
            <DialogTitle sx={{
                backgroundColor: COLORS.primary.main,
                color: COLORS.neutral.white,
                textAlign: 'center',
                fontWeight: 'bold',
                py: 2,
                borderBottom: `2px solid ${COLORS.neutral.white}`
            }}>
                <EditCalendar sx={{ mr: 1, verticalAlign: 'middle' }} />
                Modifier la date de fin d'abonnement
            </DialogTitle>
            <DialogContent sx={{ py: 3 }}>
                {adherentToModifyDate && (
                    <Box>
                        <Box sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            mb: 3,
                            p: 2,
                            backgroundColor: COLORS.primary.light,
                            borderRadius: 2,
                            border: `1px solid ${COLORS.primary.main}`
                        }}>
                            <Avatar
                                src={adherentToModifyDate.image}
                                sx={{
                                    width: 50,
                                    height: 50,
                                    bgcolor: COLORS.primary.main,
                                    fontSize: '1rem',
                                    fontWeight: '600',
                                    color: COLORS.neutral.white
                                }}
                            >
                                {adherentToModifyDate.prenom?.charAt(0)}{adherentToModifyDate.nom?.charAt(0)}
                            </Avatar>
                            <Box>
                                <Typography variant="h6" sx={{ color: COLORS.neutral.gray800, fontWeight: 'bold' }}>
                                    {adherentToModifyDate.prenom} {adherentToModifyDate.nom}
                                </Typography>
                                <Typography variant="body2" sx={{ color: COLORS.neutral.gray600 }}>
                                    {adherentToModifyDate.email || 'Aucun email'}
                                </Typography>
                                <Typography variant="caption" sx={{ color: COLORS.neutral.gray500, display: 'block', mt: 0.5 }}>
                                    ID Abonnement: {adherentToModifyDate.id_abonnement || 'N/A'}
                                </Typography>
                            </Box>
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="body1" sx={{ color: COLORS.neutral.gray700, mb: 1, fontWeight: '600' }}>
                                Date de fin actuelle:
                            </Typography>
                            <Chip
                                label={formatDate(adherentToModifyDate.dernier_date_fin) || 'Non définie'}
                                sx={{
                                    backgroundColor: COLORS.primary.light,
                                    color: COLORS.primary.dark,
                                    fontWeight: 'bold',
                                    fontSize: '1rem',
                                    px: 2,
                                    py: 1,
                                    border: `2px solid ${COLORS.primary.main}`
                                }}
                            />
                        </Box>

                        <Box sx={{ mb: 3 }}>
                            <Typography variant="body1" sx={{ color: COLORS.neutral.gray700, mb: 1, fontWeight: '600' }}>
                                Statut actuel:
                            </Typography>
                            <Chip
                                label={getStatusLabel(adherentToModifyDate.statut_abonnement)}
                                color={getStatusColor(adherentToModifyDate.statut_abonnement)}
                                size="medium"
                                variant="filled"
                            />
                        </Box>

                        <MuiTextField
                            fullWidth
                            label="Nouvelle date de fin"
                            type="date"
                            value={newDateFin}
                            onChange={(e) => setNewDateFin(e.target.value)}
                            InputLabelProps={{ shrink: true }}
                            inputProps={{
                                min: new Date().toISOString().split('T')[0],
                                max: '2099-12-31'
                            }}
                            sx={{
                                mb: 3,
                                '& .MuiOutlinedInput-root': {
                                    '& fieldset': {
                                        borderColor: COLORS.primary.main,
                                    },
                                    '&:hover fieldset': {
                                        borderColor: COLORS.primary.dark,
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: COLORS.primary.main,
                                        borderWidth: '2px'
                                    }
                                },
                                '& .MuiInputLabel-root': {
                                    color: COLORS.neutral.gray600,
                                    '&.Mui-focused': {
                                        color: COLORS.primary.main
                                    }
                                },
                                '& .MuiInputBase-input': {
                                    color: COLORS.neutral.gray800,
                                    fontSize: '1rem',
                                    py: 1.5
                                }
                            }}
                        />

                        {modifyDateError && (
                            <Alert severity="error" sx={{
                                mb: 2,
                                backgroundColor: `${COLORS.status.error}20`,
                                border: `1px solid ${COLORS.status.error}`
                            }}>
                                {modifyDateError}
                            </Alert>
                        )}

                        {modifyDateSuccess && (
                            <Alert severity="success" sx={{
                                mb: 2,
                                backgroundColor: `${COLORS.status.success}20`,
                                border: `1px solid ${COLORS.status.success}`
                            }}>
                                ✅ Date modifiée avec succès ! La modale se fermera automatiquement...
                            </Alert>
                        )}
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
                <Button
                    onClick={handleCloseModifyDateModal}
                    sx={{
                        color: COLORS.neutral.gray600,
                        borderColor: COLORS.neutral.gray400,
                        px: 3,
                        '&:hover': {
                            backgroundColor: COLORS.neutral.gray100,
                            borderColor: COLORS.neutral.gray600
                        }
                    }}
                    variant="outlined"
                >
                    Annuler
                </Button>
                <Button
                    onClick={handleModifyDate}
                    disabled={modifyDateLoading || !newDateFin || modifyDateSuccess}
                    variant="contained"
                    startIcon={modifyDateLoading ? <CircularProgress size={20} sx={{ color: COLORS.neutral.white }} /> : null}
                    sx={{
                        backgroundColor: COLORS.primary.main,
                        color: COLORS.neutral.white,
                        px: 3,
                        fontWeight: 'bold',
                        '&:hover': {
                            backgroundColor: COLORS.primary.hover
                        },
                        '&.Mui-disabled': {
                            backgroundColor: COLORS.neutral.gray300,
                            color: COLORS.neutral.gray500
                        }
                    }}
                >
                    {modifyDateLoading ? 'Modification...' : modifyDateSuccess ? 'Succès !' : 'Enregistrer'}
                </Button>
            </DialogActions>
        </MuiDialog>
    );

    if (!groupe) {
        return (
            <Container maxWidth="lg" sx={{ py: 4 }}>
                <Box textAlign="center">
                    <Typography variant="h5" color="error">
                        Groupe non trouvé
                    </Typography>
                    <Button
                        onClick={handleBack}
                        sx={{
                            mt: 2,
                            color: COLORS.primary.dark,
                            borderColor: COLORS.primary.main,
                            '&:hover': {
                                backgroundColor: COLORS.primary.light
                            }
                        }}
                        variant="outlined"
                    >
                        Retour
                    </Button>
                </Box>
            </Container>
        );
    }
    const hasAnySessions = paginatedAdherents.some(adherent => {
        const seanceInfo = seancesData[adherent.id];
        const currentAboInfo = seanceInfo?.details?.find(d => d.id === adherent.id_abonnement);
        return (currentAboInfo ? currentAboInfo.nombre_seances : (seanceInfo ? seanceInfo.totalSeances : 0)) > 0;
    });

    return (
        <Container maxWidth="xl" sx={{ py: 4, backgroundColor: COLORS.neutral.white }}>
            {/* Modale pour modifier la date de fin d'abonnement */}
            <ModifyDateModal />

            {/* En-tête */}
            <Paper
                elevation={0}
                sx={{
                    p: 4,
                    mb: 4,
                    background: `linear-gradient(135deg, ${COLORS.primary.main} 0%, ${COLORS.primary.dark} 100%)`,
                    color: COLORS.neutral.white,
                    borderRadius: 3,
                    border: `2px solid ${COLORS.neutral.black}`
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                    <IconButton
                        onClick={handleBack}
                        sx={{
                            color: COLORS.neutral.white,
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            border: `1px solid ${COLORS.neutral.white}`,
                            '&:hover': {
                                backgroundColor: 'rgba(255,255,255,0.3)',
                                transform: 'scale(1.05)'
                            },
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <ArrowBack />
                    </IconButton>
                    <Avatar
                        sx={{
                            width: 64,
                            height: 64,
                            bgcolor: 'rgba(255,255,255,0.2)',
                            border: `2px solid ${COLORS.neutral.white}`
                        }}
                    >
                        <Group sx={{ fontSize: 32 }} />
                    </Avatar>
                    <Box flex={1}>
                        <Typography variant="h4" fontWeight="700" gutterBottom>
                            {groupe.nom}
                        </Typography>
                        <Typography variant="h6" sx={{ opacity: 0.9 }}>
                            Tableau de gestion des adhérents
                        </Typography>
                    </Box>
                    <Chip
                        label={`${adherents.length} adhérent(s) ${showArchived ? 'archivés' : 'actifs'}`}
                        sx={{
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            color: COLORS.neutral.white,
                            fontSize: '1rem',
                            fontWeight: '600',
                            height: 40,
                            border: `1px solid ${COLORS.neutral.white}`
                        }}
                    />
                </Box>

                {/* Barre de recherche et actions */}
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                        fullWidth
                        placeholder="Rechercher un adhérent par nom, prénom, email ou téléphone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search sx={{ color: COLORS.neutral.white }} />
                                </InputAdornment>
                            ),
                            endAdornment: searchTerm && (
                                <InputAdornment position="end">
                                    <IconButton onClick={handleClearSearch} sx={{ color: COLORS.neutral.white }}>
                                        <Clear />
                                    </IconButton>
                                </InputAdornment>
                            ),
                            sx: {
                                color: COLORS.neutral.white,
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                borderRadius: 2,
                                '& .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'rgba(255,255,255,0.3)'
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: COLORS.neutral.white
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: COLORS.neutral.white,
                                    borderWidth: '2px'
                                },
                                '& input::placeholder': {
                                    color: 'rgba(255,255,255,0.7)'
                                }
                            }
                        }}
                    />

                    {/* Sélecteur de filtre par statut - MULTIPLE */}
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                        backgroundColor: 'rgba(255,255,255,0.1)',
                        borderRadius: 2,
                        p: 1.5,
                        border: '1px solid rgba(255,255,255,0.3)',
                        minWidth: 300
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <FilterAlt fontSize="small" sx={{ color: COLORS.neutral.white }} />
                            <Typography variant="body2" sx={{ color: COLORS.neutral.white, fontWeight: '600' }}>
                                Filtres multiples ({statusFilter.length} sélectionné{statusFilter.length > 1 ? 's' : ''})
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {STATUS_OPTIONS.filter(opt => opt.value !== 'all').map((option) => (
                                <Chip
                                    key={option.value}
                                    label={option.label}
                                    onClick={() => handleToggleStatusFilter(option.value)}
                                    color={getStatusColor(option.value)}
                                    variant={statusFilter.includes(option.value) ? "filled" : "outlined"}
                                    size="small"
                                    sx={{
                                        cursor: 'pointer',
                                        fontWeight: '600',
                                        borderWidth: '2px',
                                        borderColor: statusFilter.includes(option.value) ? 'transparent' : 'rgba(255,255,255,0.5)',
                                        color: statusFilter.includes(option.value) ? COLORS.neutral.white : 'rgba(255,255,255,0.9)',
                                        '&:hover': {
                                            opacity: 0.9,
                                            transform: 'translateY(-1px)',
                                            borderColor: statusFilter.includes(option.value) ? 'transparent' : COLORS.neutral.white
                                        },
                                        transition: 'all 0.2s ease'
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {/* Bouton pour réinitialiser les filtres */}
                        <Button
                            variant="outlined"
                            onClick={handleResetFilters}
                            sx={{
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                color: COLORS.neutral.white,
                                borderColor: 'rgba(255,255,255,0.3)',
                                borderWidth: '1px',
                                fontWeight: '600',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                    borderColor: COLORS.neutral.white,
                                    borderWidth: '1px',
                                    transform: 'translateY(-2px)'
                                },
                                transition: 'all 0.2s ease'
                            }}
                        >
                            Réinitialiser filtres
                        </Button>

                        {/* Bouton pour afficher/masquer les archivés */}
                        <Button
                            variant="outlined"
                            startIcon={showArchived ? <Unarchive /> : <Archive />}
                            onClick={() => setShowArchived(!showArchived)}
                            sx={{
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                color: COLORS.neutral.white,
                                borderColor: 'rgba(255,255,255,0.3)',
                                borderWidth: '1px',
                                minWidth: 160,
                                fontWeight: '600',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                    borderColor: COLORS.neutral.white,
                                    borderWidth: '1px',
                                    transform: 'translateY(-2px)'
                                },
                                transition: 'all 0.2s ease'
                            }}
                        >
                            {showArchived ? 'Afficher actifs' : 'Afficher archivés'}
                        </Button>

                        {/* Bouton pour rafraîchir les séances */}
                        <Button
                            variant="outlined"
                            startIcon={<Refresh />}
                            onClick={handleRefreshSeances}
                            sx={{
                                backgroundColor: 'rgba(255,255,255,0.1)',
                                color: COLORS.neutral.white,
                                borderColor: 'rgba(255,255,255,0.3)',
                                borderWidth: '1px',
                                minWidth: 180,
                                fontWeight: '600',
                                '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.2)',
                                    borderColor: COLORS.neutral.white,
                                    borderWidth: '1px',
                                    transform: 'translateY(-2px)'
                                },
                                transition: 'all 0.2s ease'
                            }}
                        >
                            Rafraîchir séances
                        </Button>
                    </Box>
                </Box>
            </Paper>

            {/* Cartes de statistiques */}
            <Box sx={{ mb: 4, display: 'flex', gap: 3, flexWrap: 'wrap' }}>
                <Card sx={{
                    flex: 1,
                    minWidth: 200,
                    borderRadius: 3,
                    border: `1px solid ${COLORS.neutral.black}`,
                    boxShadow: `0 4px 8px rgba(0,0,0,0.1)`
                }}>
                    <CardContent>
                        <Typography color={COLORS.neutral.gray700} gutterBottom>
                            Total Adhérents
                        </Typography>
                        <Typography variant="h4" component="div" fontWeight="700" color={COLORS.primary.dark}>
                            {adherents.length}
                        </Typography>
                        <Typography variant="body2" color={COLORS.neutral.gray600}>
                            {showArchived ? 'Archivés' : 'Actifs'}
                        </Typography>
                    </CardContent>
                </Card>
                {!showArchived && (
                    <>
                        <Card sx={{
                            flex: 1,
                            minWidth: 200,
                            borderRadius: 3,
                            border: `1px solid ${COLORS.neutral.black}`,
                            boxShadow: `0 4px 8px rgba(0,0,0,0.1)`
                        }}>
                            <CardContent>
                                <Typography color={COLORS.neutral.gray700} gutterBottom>
                                    Abonnements valides
                                </Typography>
                                <Typography variant="h4" component="div" fontWeight="700" color={COLORS.status.success}>
                                    {adherents.filter(a => a.statut_abonnement === 'nonexpirer_payer').length}
                                </Typography>
                            </CardContent>
                        </Card>
                        <Card sx={{
                            flex: 1,
                            minWidth: 200,
                            borderRadius: 3,
                            border: `1px solid ${COLORS.neutral.black}`,
                            boxShadow: `0 4px 8px rgba(0,0,0,0.1)`
                        }}>
                            <CardContent>
                                <Typography color={COLORS.neutral.gray700} gutterBottom>
                                    En attente de paiement
                                </Typography>
                                <Typography variant="h4" component="div" fontWeight="700" color={COLORS.status.warning}>
                                    {adherents.filter(a => a.statut_abonnement === 'nonexpirer_non_payer').length}
                                </Typography>
                            </CardContent>
                        </Card>
                        <Card sx={{
                            flex: 1,
                            minWidth: 200,
                            borderRadius: 3,
                            border: `1px solid ${COLORS.neutral.black}`,
                            boxShadow: `0 4px 8px rgba(0,0,0,0.1)`
                        }}>
                            <CardContent>
                                <Typography color={COLORS.neutral.gray700} gutterBottom>
                                    Abonnements expirés
                                </Typography>
                                <Typography variant="h4" component="div" fontWeight="700" color={COLORS.status.error}>
                                    {adherents.filter(a => a.statut_abonnement?.includes('expirer')).length}
                                </Typography>
                            </CardContent>
                        </Card>
                    </>
                )}

            </Box>

            {/* Tableau des adhérents */}
            <Paper
                elevation={2}
                sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                    mb: 3,
                    border: `1px solid ${COLORS.neutral.black}`,
                    boxShadow: `0 4px 12px rgba(0,0,0,0.1)`
                }}
            >
                {/* En-tête du tableau avec actions */}
                <Box sx={{
                    p: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: COLORS.neutral.white,
                    borderBottom: `2px solid ${COLORS.primary.main}`
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="h6" fontWeight="600" color={COLORS.neutral.gray800}>
                            {showArchived ? 'Liste des Adhérents Archivés' : 'Liste des Adhérents'}
                        </Typography>
                        {statusFilter.length > 0 && !showArchived && (
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                {statusFilter.map(status => (
                                    <Chip
                                        key={status}
                                        label={STATUS_OPTIONS.find(opt => opt.value === status)?.label}
                                        size="small"
                                        color={getStatusColor(status)}
                                        onDelete={() => handleToggleStatusFilter(status)}
                                        sx={{ fontWeight: '600' }}
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                        {/* Boutons de filtre rapide */}
                        {!showArchived && (
                            <Box sx={{
                                display: 'flex',
                                gap: 1,
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                mr: 1
                            }}>
                                <Typography variant="body2" sx={{ color: COLORS.neutral.gray700, fontWeight: '600', whiteSpace: 'nowrap' }}>
                                    Filtres rapides:
                                </Typography>
                                {STATUS_OPTIONS.filter(opt => opt.value !== 'all').map((option) => (
                                    <Chip
                                        key={option.value}
                                        label={option.label}
                                        onClick={() => handleToggleStatusFilter(option.value)}
                                        color={getStatusColor(option.value)}
                                        variant={statusFilter.includes(option.value) ? "filled" : "outlined"}
                                        size="small"
                                        sx={{
                                            cursor: 'pointer',
                                            fontWeight: '600',
                                            borderWidth: '2px',
                                            '&:hover': {
                                                opacity: 0.9,
                                                transform: 'translateY(-1px)'
                                            },
                                            transition: 'all 0.2s ease'
                                        }}
                                    />
                                ))}
                                {statusFilter.length > 0 && (
                                    <Button
                                        size="small"
                                        onClick={() => setStatusFilter([])}
                                        sx={{
                                            color: COLORS.neutral.gray600,
                                            fontSize: '0.75rem',
                                            '&:hover': {
                                                color: COLORS.primary.dark,
                                                backgroundColor: COLORS.primary.light
                                            }
                                        }}
                                    >
                                        Effacer tout
                                    </Button>
                                )}
                            </Box>
                        )}

                        {/* Bouton d'impression */}
                        <PrintAdherents
                            adherents={filteredAdherents}
                            groupe={groupe}
                            searchTerm={searchTerm}
                            formatDate={formatDate}
                            showSnackbar={showSnackbar}
                            ecole_id={ecole_id}
                            statusFilter={statusFilter}
                        />
                    </Box>
                </Box>

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                        <CircularProgress sx={{ color: COLORS.primary.main }} />
                    </Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table sx={{ minWidth: 650 }} ref={tableRef}>
                                <TableHead>
                                    <TableRow sx={{
                                        backgroundColor: showArchived ? COLORS.status.warning : COLORS.primary.main
                                    }}>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '10%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Nom
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '5%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`,
                                            textAlign: 'center'
                                        }}>
                                            Favori
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '10%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Prénom
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '12%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Email
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '8%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Téléphone
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '8%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Date de naissance
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '8%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Date début
                                        </TableCell>
                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '8%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Date fin
                                        </TableCell>

                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '8%',
                                            borderRight: `1px solid ${COLORS.neutral.white}`
                                        }}>
                                            Statut
                                        </TableCell>

                                        <TableCell sx={{
                                            color: COLORS.neutral.white,
                                            fontWeight: '700',
                                            fontSize: '1rem',
                                            width: '7%'
                                        }} className="no-print">
                                            Actions
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {paginatedAdherents.length > 0 ? (
                                        paginatedAdherents.map((adherent, index) => {
                                            const isSeancesLoading = loadingSeances[adherent.id];
                                            const seanceInfo = seancesData[adherent.id];
                                            const currentAboInfo = seanceInfo?.details?.find(d => d.id === adherent.id_abonnement);
                                            const totalSeances = currentAboInfo ? currentAboInfo.nombre_seances : (seanceInfo ? seanceInfo.totalSeances : 0);
                                            const seancesConsommees = currentAboInfo ? currentAboInfo.seances_consommees : (seanceInfo ? seanceInfo.seancesConsommees : 0);
                                            const seancesRestantes = Math.max(0, totalSeances - seancesConsommees);
                                            const hasSeances = seanceInfo && seanceInfo.totalSeances > 0;

                                            return (
                                                <TableRow
                                                    key={`${adherent.id}-${adherent.id_abonnement || 'no-sub'}-${index}`}
                                                    onClick={() => handleViewProfile(adherent)}
                                                    sx={{
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            backgroundColor: COLORS.primary.light,
                                                        },
                                                        '&:last-child td, &:last-child th': { border: 0 },
                                                        backgroundColor: showArchived ? `${COLORS.status.warning}15` : COLORS.neutral.white,
                                                        borderBottom: `1px solid ${COLORS.neutral.gray200}`
                                                    }}
                                                >
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                            <Avatar
                                                                src={adherent.image}
                                                                sx={{
                                                                    width: 40,
                                                                    height: 40,
                                                                    bgcolor: showArchived ? COLORS.status.warning : COLORS.primary.main,
                                                                    fontSize: '0.9rem',
                                                                    fontWeight: '600',
                                                                    color: COLORS.neutral.white,
                                                                    border: `1px solid ${COLORS.neutral.black}`
                                                                }}
                                                            >
                                                                {adherent.prenom?.charAt(0)}{adherent.nom?.charAt(0)}
                                                            </Avatar>
                                                            <Box>
                                                                <Typography variant="subtitle1" fontWeight="600" color={COLORS.neutral.gray800}>
                                                                    {adherent.nom}
                                                                </Typography>
                                                                {showArchived && (
                                                                    <Chip
                                                                        label="Archivé"
                                                                        size="small"
                                                                        sx={{
                                                                            backgroundColor: COLORS.status.warning,
                                                                            color: COLORS.neutral.white,
                                                                            fontWeight: '600',
                                                                            border: `1px solid ${COLORS.neutral.black}`
                                                                        }}
                                                                    />
                                                                )}
                                                            </Box>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <IconButton
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                try {
                                                                    const response = await axios.patch(
                                                                        `${API_BASE_URL}/adherents/${adherent.id}/favorie`,
                                                                        {},
                                                                        { headers: { 'Authorization': `Bearer ${token}` } }
                                                                    );
                                                                    if (response.data.success) {
                                                                        // Mettre à jour localement
                                                                        setAdherents(prev => prev.map(a =>
                                                                            a.id === adherent.id
                                                                                ? { ...a, favorie: response.data.favorie }
                                                                                : a
                                                                        ));
                                                                        showSnackbar(
                                                                            response.data.favorie
                                                                                ? 'Adhérent ajouté aux favoris'
                                                                                : 'Adhérent retiré des favoris',
                                                                            'success'
                                                                        );
                                                                    }
                                                                } catch (error) {
                                                                    console.error('Erreur toggle favori:', error);
                                                                    showSnackbar('Erreur lors de la modification du favori', 'error');
                                                                }
                                                            }}
                                                            sx={{
                                                                p: 0.5,
                                                                transition: 'all 0.2s ease',
                                                                '&:hover': {
                                                                    transform: 'scale(1.2)',
                                                                    backgroundColor: 'transparent'
                                                                }
                                                            }}
                                                        >
                                                            {adherent.favorie === 1 || adherent.favorie === true ? (
                                                                <Star sx={{ color: '#FFD700', fontSize: '1.5rem' }} />
                                                            ) : (
                                                                <Star sx={{ color: COLORS.neutral.gray300, fontSize: '1.5rem' }} />
                                                            )}
                                                        </IconButton>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body1" fontWeight="500" color={COLORS.neutral.gray800}>
                                                            {adherent.prenom}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color={COLORS.neutral.gray700}>
                                                            {adherent.email || '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color={COLORS.neutral.gray700}>
                                                            {adherent.phone || '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color={COLORS.neutral.gray700}>
                                                            {adherent.date_naissance ? formatDate(adherent.date_naissance) : '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color={COLORS.neutral.gray700}>
                                                            {adherent.dernier_date_debut ? formatDate(adherent.dernier_date_debut) : '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" color={COLORS.neutral.gray700}>
                                                            {adherent.dernier_date_fin ? formatDate(adherent.dernier_date_fin) : '-'}
                                                        </Typography>
                                                    </TableCell>

                                                    <TableCell>
                                                        <Chip
                                                            label={getStatusLabel(adherent.statut_abonnement)}
                                                            color={getStatusColor(adherent.statut_abonnement)}
                                                            size="small"
                                                            variant="filled"
                                                            sx={{
                                                                fontWeight: '600',
                                                                border: `1px solid ${COLORS.neutral.black}`
                                                            }}
                                                        />
                                                    </TableCell>


                                                    <TableCell align="center" className="no-print">
                                                        <Tooltip title="Actions">
                                                            <IconButton
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleActionMenuOpen(e, adherent);
                                                                }}
                                                                sx={{
                                                                    color: COLORS.neutral.gray600,
                                                                    '&:hover': {
                                                                        backgroundColor: COLORS.primary.light,
                                                                        color: COLORS.neutral.black
                                                                    }
                                                                }}
                                                            >
                                                                <MoreVert />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={hasAnySessions ? 15 : 12} align="center" sx={{ py: 6 }}>
                                                <FilterList sx={{ fontSize: 64, color: COLORS.neutral.gray400, mb: 2, opacity: 0.5 }} />
                                                <Typography variant="h6" color={COLORS.neutral.gray700} gutterBottom>
                                                    {searchTerm || statusFilter !== 'all'
                                                        ? 'Aucun résultat trouvé avec ces critères de filtre'
                                                        : showArchived
                                                            ? 'Aucun adhérent archivé dans ce groupe'
                                                            : 'Aucun adhérent dans ce groupe'
                                                    }
                                                </Typography>
                                                <Typography variant="body2" color={COLORS.neutral.gray600}>
                                                    {searchTerm || statusFilter !== 'all'
                                                        ? 'Essayez avec d\'autres termes de recherche ou modifiez les filtres'
                                                        : showArchived
                                                            ? 'Les adhérents archivés n\'apparaissent pas dans la liste principale'
                                                            : 'Commencez par ajouter des adhérents au groupe'
                                                    }
                                                </Typography>
                                                {(searchTerm || statusFilter !== 'all') && (
                                                    <Button
                                                        onClick={handleResetFilters}
                                                        variant="outlined"
                                                        sx={{ mt: 2 }}
                                                    >
                                                        Réinitialiser les filtres
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {/* Pagination */}
                        {filteredAdherents.length > 0 && (
                            <TablePagination
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                component="div"
                                count={filteredAdherents.length}
                                rowsPerPage={rowsPerPage}
                                page={page}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                labelRowsPerPage="Lignes par page:"
                                labelDisplayedRows={({ from, to, count }) =>
                                    `${from}-${to} sur ${count}`
                                }
                                sx={{
                                    borderTop: `1px solid ${COLORS.neutral.gray200}`,
                                    color: COLORS.neutral.gray700,
                                    '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                        color: COLORS.neutral.gray700
                                    },
                                    '& .MuiSelect-select': {
                                        color: COLORS.neutral.gray800
                                    }
                                }}
                            />
                        )}
                    </>
                )}
            </Paper>

            {/* Menu des actions */}
            <Menu
                anchorEl={actionMenu.anchor}
                open={Boolean(actionMenu.anchor)}
                onClose={handleActionMenuClose}
                PaperProps={{
                    elevation: 3,
                    sx: {
                        borderRadius: 2,
                        minWidth: 180,
                        border: `1px solid ${COLORS.neutral.black}`,
                        backgroundColor: COLORS.neutral.white
                    }
                }}
            >
                <MenuItem onClick={() => handleViewProfile(actionMenu.adherent)} sx={{ color: COLORS.neutral.gray800 }}>
                    <Visibility sx={{ mr: 2, fontSize: 20, color: COLORS.primary.main }} />
                    Voir le profil
                </MenuItem>
                {!showArchived && (
                    <>
                        <MenuItem onClick={() => handleOpenChangeGroupModal(actionMenu.adherent)} sx={{ color: COLORS.neutral.gray800 }}>
                            <SwapHoriz sx={{ mr: 2, fontSize: 20, color: COLORS.primary.main }} />
                            Changer de groupe
                        </MenuItem>
                        <MenuItem onClick={() => handleOpenIndividualAbonnementModal(actionMenu.adherent)} sx={{ color: COLORS.neutral.gray800 }}>
                            <AddCard sx={{ mr: 2, fontSize: 20, color: COLORS.primary.main }} />
                            Nouvel abonnement
                        </MenuItem>
                        {actionMenu.adherent?.id_abonnement && (
                            <MenuItem onClick={() => handleOpenModifyDateModal(actionMenu.adherent)} sx={{ color: COLORS.neutral.gray800 }}>
                                <EditCalendar sx={{ mr: 2, fontSize: 20, color: COLORS.primary.main }} />
                                Modifier date fin
                            </MenuItem>
                        )}
                    </>
                )}
                <Divider sx={{ borderColor: COLORS.neutral.gray300 }} />

                {actionMenu.adherent && (
                    showArchived ? (
                        <MenuItem onClick={() => handleUnarchiveAdherent(actionMenu.adherent)}>
                            <Unarchive sx={{ mr: 2, fontSize: 20, color: COLORS.status.success }} />
                            <Typography color={COLORS.status.success} fontWeight="600">Désarchiver</Typography>
                        </MenuItem>
                    ) : (
                        <MenuItem onClick={() => handleArchiveAdherent(actionMenu.adherent)}>
                            <Archive sx={{ mr: 2, fontSize: 20, color: COLORS.status.warning }} />
                            <Typography color={COLORS.status.warning} fontWeight="600">Archiver</Typography>
                        </MenuItem>
                    )
                )}

                <MenuItem
                    onClick={() => handleOpenDeleteDialog(actionMenu.adherent)}
                >
                    <Delete sx={{ mr: 2, fontSize: 20, color: COLORS.status.error }} />
                    <Typography color={COLORS.status.error} fontWeight="600">Supprimer</Typography>
                </MenuItem>
            </Menu>

            {/* Boîte de dialogue de confirmation de suppression */}
            <Dialog
                open={deleteDialogOpen}
                onClose={handleCloseDeleteDialog}
                aria-labelledby="alert-dialog-title"
                aria-describedby="alert-dialog-description"
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        border: `2px solid ${COLORS.primary.main}`,
                        backgroundColor: COLORS.neutral.white
                    }
                }}
            >
                <DialogTitle id="alert-dialog-title" sx={{
                    backgroundColor: COLORS.primary.main,
                    color: COLORS.neutral.white,
                    fontWeight: 'bold',
                    borderBottom: `2px solid ${COLORS.neutral.white}`
                }}>
                    Confirmer la suppression
                </DialogTitle>
                <DialogContent sx={{ py: 3 }}>
                    <DialogContentText id="alert-dialog-description" sx={{ color: COLORS.neutral.gray700 }}>
                        Êtes-vous sûr de vouloir supprimer l'adhérent{" "}
                        <strong style={{ color: COLORS.neutral.black }}>
                            {adherentToDelete?.prenom} {adherentToDelete?.nom}
                        </strong> ?
                        Cette action est irréversible.
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
                    <Button
                        onClick={handleCloseDeleteDialog}
                        sx={{
                            color: COLORS.neutral.gray600,
                            borderColor: COLORS.neutral.gray400,
                            px: 3,
                            '&:hover': {
                                backgroundColor: COLORS.neutral.gray100,
                                borderColor: COLORS.neutral.gray600
                            }
                        }}
                        variant="outlined"
                    >
                        Annuler
                    </Button>
                    <Button
                        onClick={handleDeleteAdherent}
                        sx={{
                            backgroundColor: COLORS.status.error,
                            color: COLORS.neutral.white,
                            px: 3,
                            fontWeight: 'bold',
                            '&:hover': {
                                backgroundColor: '#DC2626'
                            }
                        }}
                        variant="contained"
                        autoFocus
                    >
                        Supprimer
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Composants enfants */}
            <ChangeGroupModal
                open={changeGroupModalOpen}
                onClose={handleCloseChangeGroupModal}
                adherent={adherentToChange}
                onSuccess={handleChangeGroupSuccess}
                API_BASE_URL={API_BASE_URL}
                groupeId={groupeId}
                groupe={groupe}
                showSnackbar={showSnackbar}
            />

            {/* Modale Ajouter Adhérent */}
            <AjouterModaleAdherent
                open={modalOpen}
                onClose={handleCloseModal}
                box={groupe}
                onSuccess={handleAddAdherentSuccess}
                id_groupe={groupeId}
                id_cour={groupe?.ecole_id}
            />

            {/* Modale Abonnement pour plusieurs adhérents */}
            <ModalAbonnement
                open={modalAbonnementOpen}
                onClose={handleCloseModalAbonnement}
                adherents={adherents}
                cours={groupe ? [{
                    id: groupe.ecole_id,
                    nom: groupe.nomEcole
                }] : []}
                groupe={groupe ? {
                    id: groupe.id,
                    nom: groupe.nom
                } : null}
                onSuccess={handleAddAbonnementSuccess}
                API_BASE_URL={API_BASE_URL}
            />

            {/* Modale Abonnement individuel */}
            <ModalAbonnement
                open={individualAbonnementModalOpen}
                onClose={handleCloseIndividualAbonnementModal}
                adherents={adherentForAbonnement ? [adherentForAbonnement] : []}
                cours={groupe ? [{
                    id: groupe.ecole_id,
                    nom: groupe.nomEcole
                }] : []}
                groupe={groupe ? {
                    id: groupe.id,
                    nom: groupe.nom
                } : null}
                adherentIdFromUrl={adherentForAbonnement?.id}
                onSuccess={handleIndividualAbonnementSuccess}
                API_BASE_URL={API_BASE_URL}
            />

            {/* Bouton flottant pour ajouter */}
            <Fab
                sx={{
                    position: 'fixed',
                    bottom: 24,
                    right: 24,
                    width: 60,
                    height: 60,
                    backgroundColor: COLORS.primary.main,
                    color: COLORS.neutral.white,
                    border: `2px solid ${COLORS.neutral.black}`,
                    '&:hover': {
                        backgroundColor: COLORS.primary.hover,
                        transform: 'scale(1.1)',
                        boxShadow: `0 4px 12px rgba(0,0,0,0.3)`
                    },
                    transition: 'all 0.2s ease'
                }}
                aria-label="add"
                onClick={handleAddAdherent}
            >
                <Add />
            </Fab>

            {/* Alertes statistiques */}
            {!loading && adherents.length > 0 && (
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Alert
                        severity={showArchived ? "warning" : "info"}
                        sx={{
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 200,
                            border: `1px solid ${COLORS.neutral.black}`,
                            backgroundColor: showArchived
                                ? `${COLORS.status.warning}15`
                                : `${COLORS.primary.light}`,
                            color: COLORS.neutral.black
                        }}
                    >
                        <strong>{filteredAdherents.length}</strong> adhérent(s) {showArchived ? 'archivés' : 'actifs'} correspondant à votre recherche
                        {statusFilter !== 'all' && ` (filtre: ${STATUS_OPTIONS.find(opt => opt.value === statusFilter)?.label})`}
                    </Alert>

                    {!showArchived && adherents.filter(a => a.statut_abonnement === 'nonexpirer_non_payer').length > 0 && (
                        <Alert severity="warning" sx={{
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 200,
                            border: `1px solid ${COLORS.neutral.black}`,
                            backgroundColor: `${COLORS.status.warning}15`,
                            color: COLORS.neutral.black
                        }}>
                            <strong>{adherents.filter(a => a.statut_abonnement === 'nonexpirer_non_payer').length}</strong> adhérent(s) en attente de paiement
                        </Alert>
                    )}

                    {!showArchived && adherents.filter(a => a.statut_abonnement?.includes('expirer')).length > 0 && (
                        <Alert severity="error" sx={{
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 200,
                            border: `1px solid ${COLORS.neutral.black}`,
                            backgroundColor: `${COLORS.status.error}15`,
                            color: COLORS.neutral.black
                        }}>
                            <strong>{adherents.filter(a => a.statut_abonnement?.includes('expirer')).length}</strong> adhérent(s) avec abonnement expiré
                        </Alert>
                    )}

                    {!showArchived && Object.keys(seancesData).length > 0 && (
                        <Alert severity="info" sx={{
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 200,
                            border: `1px solid ${COLORS.neutral.black}`,
                            backgroundColor: `${COLORS.status.info}15`,
                            color: COLORS.neutral.black
                        }}>
                            <strong>{Object.keys(seancesData).length}</strong> adhérent(s) avec séances disponibles
                        </Alert>
                    )}

                    {(searchTerm || statusFilter !== 'all') && (
                        <Alert severity="info" sx={{
                            borderRadius: 2,
                            flex: 1,
                            minWidth: 200,
                            border: `1px solid ${COLORS.neutral.black}`,
                            backgroundColor: COLORS.primary.light,
                            color: COLORS.neutral.black
                        }}>
                            Filtre(s) actif(s) : {searchTerm ? `"${searchTerm}"` : ''}
                            {searchTerm && statusFilter !== 'all' && ' et '}
                            {statusFilter !== 'all' && `statut: ${STATUS_OPTIONS.find(opt => opt.value === statusFilter)?.label}`}
                        </Alert>
                    )}
                </Box>
            )}

            {/* Snackbar pour les notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity}
                    sx={{
                        width: '100%',
                        border: `1px solid ${COLORS.neutral.black}`,
                        '& .MuiAlert-icon': {
                            color: COLORS.neutral.black
                        }
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default AdherentsPage;