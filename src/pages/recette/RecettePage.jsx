import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    TextField,
    Button,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Alert,
    CircularProgress,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    Tabs,
    Tab,
    LinearProgress,
    IconButton,
    Tooltip,
    Snackbar
} from '@mui/material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import SportsTennisIcon from '@mui/icons-material/SportsTennis';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import SportsIcon from '@mui/icons-material/Sports';
import FilterListIcon from '@mui/icons-material/FilterList';
import GroupIcon from '@mui/icons-material/Group';
import { useSnackbar } from '../../hooks/useSnackbar';



// Couleurs personnalisées
const PRIMARY_COLOR = '#D9D932';
const SECONDARY_COLOR = '#000000';
const BACKGROUND_COLOR = '#FFFFFF';

export default function RecettePage() {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const token = localStorage.getItem('authToken');
    // États
    const [dateDebut, setDateDebut] = useState(
        format(new Date().setDate(1), 'yyyy-MM-dd') // Premier jour du mois
    );
    const [dateFin, setDateFin] = useState(
        format(new Date(), 'yyyy-MM-dd') // Aujourd'hui
    );
    const [ecoleId, setEcoleId] = useState('tous');
    const [groupeId, setGroupeId] = useState('tous');
    const [ecoles, setEcoles] = useState([]);
    const [groupes, setGroupes] = useState([]);
    const [groupesTous, setGroupesTous] = useState([]);
    const [recettes, setRecettes] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingEcoles, setLoadingEcoles] = useState(false);
    const [loadingGroupes, setLoadingGroupes] = useState(false);
    const [error, setError] = useState('');
    const [tabValue, setTabValue] = useState(0);
    const [showGroupes, setShowGroupes] = useState(false);
    const [adherentFilter, setAdherentFilter] = useState(''); // Filtre pour les adhérents

    // Use global Snackbar hook
    const { showSnackbar } = useSnackbar();

    // Charger la liste des écoles au montage
    useEffect(() => {
        const chargerEcoles = async () => {
            try {
                setLoadingEcoles(true);
                setError('');

                const response = await fetch(`${API_BASE_URL}/recettes/ecoles`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error(`Erreur HTTP: ${response.status}`);
                }

                const data = await response.json();

                if (data.success) {
                    setEcoles(data.ecoles);
                } else {
                    throw new Error(data.error || 'Erreur inconnue');
                }

            } catch (err) {
                console.error('Erreur lors du chargement des écoles:', err);
                showSnackbar(`Impossible de charger la liste des écoles: ${err.message}`, 'error');
            } finally {
                setLoadingEcoles(false);
            }
        };

        chargerEcoles();
    }, []);

    // Charger tous les groupes au montage
    useEffect(() => {
        const chargerTousGroupes = async () => {
            try {
                setLoadingGroupes(true);

                const response = await fetch(`${API_BASE_URL}/recettes/groupes/tous`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (!response.ok) {
                    throw new Error(`Erreur HTTP: ${response.status}`);
                }

                const data = await response.json();

                if (data.success) {
                    setGroupesTous(data.groupes);
                }

            } catch (err) {
                console.error('Erreur lors du chargement des groupes:', err);
                // On ne montre pas d'erreur pour ne pas bloquer l'application
            } finally {
                setLoadingGroupes(false);
            }
        };

        chargerTousGroupes();
    }, []);

    // Charger les groupes quand une école est sélectionnée
    useEffect(() => {
        const chargerGroupesParEcole = async () => {
            if (ecoleId && ecoleId !== 'tous') {
                try {
                    setLoadingGroupes(true);

                    const response = await fetch(
                        `${API_BASE_URL}/recettes/groupes/par-ecole?ecole_id=${ecoleId}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                    );

                    if (!response.ok) {
                        throw new Error(`Erreur HTTP: ${response.status}`);
                    }

                    const data = await response.json();

                    if (data.success) {
                        setGroupes(data.groupes);
                        setShowGroupes(true);
                    } else {
                        setGroupes([]);
                        setShowGroupes(false);
                    }

                } catch (err) {
                    console.error('Erreur lors du chargement des groupes:', err);
                    setGroupes([]);
                    setShowGroupes(false);
                } finally {
                    setLoadingGroupes(false);
                }
            } else {
                setGroupes([]);
                setGroupeId('tous');
                setShowGroupes(false);
            }
        };

        chargerGroupesParEcole();
    }, [ecoleId]);

    // Gérer le changement d'école
    const handleEcoleChange = (e) => {
        setEcoleId(e.target.value);
        setGroupeId('tous'); // Réinitialiser le groupe quand l'école change
    };

    // Calculer les recettes
    const calculerRecettes = async () => {
        try {
            setLoading(true);
            setError('');
            setRecettes(null);

            // Validation
            if (!dateDebut || !dateFin) {
                throw new Error('Veuillez sélectionner une période');
            }

            if (new Date(dateDebut) > new Date(dateFin)) {
                throw new Error('La date de début doit être antérieure à la date de fin');
            }

            // Préparation des paramètres
            const params = new URLSearchParams({
                date_debut: dateDebut,
                date_fin: dateFin
            });

            // Ajouter l'école si sélectionnée
            if (ecoleId && ecoleId !== 'tous') {
                params.append('cours_id', ecoleId);
            }

            // Ajouter le groupe si sélectionné
            if (groupeId && groupeId !== 'tous') {
                params.append('groupe_id', groupeId);
            }

            // Appel API
            const response = await fetch(
                `${API_BASE_URL}/recettes/periode?${params.toString()}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                // Le prix TTC est déjà le prix après remise
                // On utilise directement le prix TTC pour les calculs
                const recettesAvecPrixJournalier = data.recettes.map(recette => {
                    const prixApresRemise = parseFloat(recette.prix_ttc) || 0;
                    const dureeJours = parseFloat(recette.duree_jours) || 30;

                    // Prix journalier = Prix après remise / Durée en jours
                    const prixJournalier = dureeJours > 0 ? prixApresRemise / dureeJours : 0;

                    return {
                        ...recette,
                        prix_apres_remise: prixApresRemise, // Même que prix_ttc
                        prix_journalier: prixJournalier
                    };
                });

                // Mettre à jour les totaux
                const totalRecette = recettesAvecPrixJournalier.reduce((sum, recette) =>
                    sum + (parseFloat(recette.recette_periode) || 0), 0
                );

                setRecettes({
                    ...data,
                    recettes: recettesAvecPrixJournalier,
                    resume: {
                        ...data.resume,
                        total_recette: totalRecette,
                        recette_moyenne: totalRecette / (recettesAvecPrixJournalier.length || 1)
                    }
                });
            } else {
                throw new Error(data.error || 'Erreur lors du calcul');
            }

        } catch (err) {
            console.error('Erreur lors du calcul des recettes:', err);
            showSnackbar(err.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    // Formateur de prix
    const formatter = new Intl.NumberFormat('fr-TN', {
        style: 'currency',
        currency: 'TND',
        minimumFractionDigits: 2
    });

    // Formater une date
    const formaterDate = (dateStr) => {
        try {
            return format(new Date(dateStr), 'dd/MM/yyyy', { locale: fr });
        } catch {
            return dateStr;
        }
    };

    // Exporter les recettes en CSV
    const exportRecettesToCSV = () => {
        if (!recettes || !recettes.recettes || recettes.recettes.length === 0) {
            showSnackbar('Aucune donnée à exporter', 'info');
            return;
        }

        const rows = recettes.recettes
            .filter((recette) => {
                if (!adherentFilter) return true;
                const fullName = `${recette.adherent_prenom} ${recette.adherent_nom}`.toLowerCase();
                return fullName.includes(adherentFilter.toLowerCase());
            })
            .map((recette) => ({
                adherent: recette.adherent_full_name || `${recette.adherent_prenom} ${recette.adherent_nom}`,
                pack: recette.nom_pack || '',
                ecole: recette.nom_ecole || '',
                groupe: recette.nom_groupe || '',
                debut: formaterDate(recette.abonnement_debut),
                fin: formaterDate(recette.abonnement_fin),
                duree_jours: recette.duree_jours,
                prix_ttc: recette.prix_ttc,
                prix_journalier: recette.prix_journalier,
                jours_chevauchement: recette.jours_chevauchement,
                recette_calculee: recette.recette_periode
            }));

        const headers = ['Adhérent','Pack','École','Groupe','Abonnement début','Abonnement fin','Durée (jours)','Prix TTC','Prix journalier','Jours chevauchement','Recette calculée'];

        const escapeCell = (cell) => {
            if (cell === null || cell === undefined) return '';
            const str = typeof cell === 'number' ? cell.toString() : String(cell);
            return `"${str.replace(/"/g, '""')}"`;
        };

        const csvContent = [
            headers.join(';'),
            ...rows.map(r => headers.map(h => {
                const key = h === 'Adhérent' ? 'adherent' :
                            h === 'Pack' ? 'pack' :
                            h === 'École' ? 'ecole' :
                            h === 'Groupe' ? 'groupe' :
                            h === 'Abonnement début' ? 'debut' :
                            h === 'Abonnement fin' ? 'fin' :
                            h === 'Durée (jours)' ? 'duree_jours' :
                            h === 'Prix TTC' ? 'prix_ttc' :
                            h === 'Prix journalier' ? 'prix_journalier' :
                            h === 'Jours chevauchement' ? 'jours_chevauchement' :
                            'recette_calculee';
                return escapeCell(r[key]);
            }).join(';'))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const filename = `recettes_${dateDebut}_to_${dateFin}.csv`;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    // Obtenir l'icône pour une école
    const getEcoleIcon = (ecoleNom) => {
        switch (ecoleNom?.toLowerCase()) {
            case 'padel':
                return <SportsTennisIcon sx={{ color: PRIMARY_COLOR }} />;
            case 'tennis':
                return <SportsTennisIcon sx={{ color: PRIMARY_COLOR }} />;
            case 'foot':
                return <SportsSoccerIcon sx={{ color: PRIMARY_COLOR }} />;
            default:
                return <SportsIcon sx={{ color: PRIMARY_COLOR }} />;
        }
    };

    // Réinitialiser les filtres
    const reinitialiserFiltres = () => {
        const premierJourMois = new Date();
        premierJourMois.setDate(1);

        setDateDebut(format(premierJourMois, 'yyyy-MM-dd'));
        setDateFin(format(new Date(), 'yyyy-MM-dd'));
        setEcoleId('tous');
        setGroupeId('tous');
        setRecettes(null);
        setError('');
        setTabValue(0);
    };

    // Gestion du changement d'onglet
    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    // Toggle l'affichage des groupes
    const toggleGroupes = () => {
        setShowGroupes(!showGroupes);
        if (!showGroupes) {
            setGroupeId('tous');
        }
    };

    return (
        <Box sx={{
            p: 3,
            backgroundColor: BACKGROUND_COLOR,
            minHeight: '100vh'
        }}>
            {/* En-tête */}
            <Box sx={{
                mb: 4,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Typography
                    variant="h4"
                    gutterBottom
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        color: SECONDARY_COLOR
                    }}
                >
                    <SportsIcon sx={{ color: PRIMARY_COLOR }} />
                    Calcul des Recettes
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Tooltip title="Afficher/Masquer les groupes">
                        <IconButton
                            onClick={toggleGroupes}
                            sx={{
                                color: showGroupes ? PRIMARY_COLOR : SECONDARY_COLOR,
                                '&:hover': { backgroundColor: 'rgba(217, 217, 50, 0.1)' }
                            }}
                        >
                            <GroupIcon />
                        </IconButton>
                    </Tooltip>
                    <Button
                        variant="outlined"
                        onClick={reinitialiserFiltres}
                        disabled={loading}
                        sx={{
                            borderColor: PRIMARY_COLOR,
                            color: PRIMARY_COLOR,
                            '&:hover': {
                                borderColor: PRIMARY_COLOR,
                                backgroundColor: 'rgba(217, 217, 50, 0.1)'
                            }
                        }}
                    >
                        Réinitialiser
                    </Button>
                    <Button
                        variant="outlined"
                        onClick={exportRecettesToCSV}
                        disabled={loading || !recettes || !recettes.recettes || recettes.recettes.length === 0}
                        sx={{
                            borderColor: PRIMARY_COLOR,
                            color: PRIMARY_COLOR,
                            '&:hover': {
                                borderColor: PRIMARY_COLOR,
                                backgroundColor: 'rgba(217, 217, 50, 0.1)'
                            }
                        }}
                    >
                        Export CSV
                    </Button>
                </Box>
            </Box>

            {/* Formulaire de filtrage */}
            <Card sx={{
                mb: 4,
                backgroundColor: BACKGROUND_COLOR,
                border: `1px solid ${PRIMARY_COLOR}`
            }}>
                <CardContent>
                    <Typography
                        variant="h6"
                        gutterBottom
                        sx={{
                            mb: 3,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            color: SECONDARY_COLOR
                        }}
                    >
                        <FilterListIcon sx={{ color: PRIMARY_COLOR }} />
                        Filtres de recherche
                    </Typography>

                    <Grid container spacing={3} alignItems="center">
                        {/* Date de début */}
                        <Grid item xs={12} sm={6} md={showGroupes ? 2 : 3}>
                            <TextField
                                label="Date de début"
                                type="date"
                                value={dateDebut}
                                onChange={(e) => setDateDebut(e.target.value)}
                                fullWidth
                                InputLabelProps={{
                                    shrink: true,
                                    sx: { color: SECONDARY_COLOR }
                                }}
                                disabled={loading}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '& fieldset': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '&:hover fieldset': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                    },
                                    '& .MuiInputBase-input': {
                                        color: SECONDARY_COLOR
                                    }
                                }}
                            />
                        </Grid>

                        {/* Date de fin */}
                        <Grid item xs={12} sm={6} md={showGroupes ? 2 : 3}>
                            <TextField
                                label="Date de fin"
                                type="date"
                                value={dateFin}
                                onChange={(e) => setDateFin(e.target.value)}
                                fullWidth
                                InputLabelProps={{
                                    shrink: true,
                                    sx: { color: SECONDARY_COLOR }
                                }}
                                disabled={loading}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '& fieldset': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '&:hover fieldset': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '&.Mui-focused fieldset': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                    },
                                    '& .MuiInputBase-input': {
                                        color: SECONDARY_COLOR
                                    }
                                }}
                            />
                        </Grid>

                        {/* Sélecteur d'école */}
                        <Grid item xs={12} sm={12} md={showGroupes ? 3 : 4}>
                            <FormControl fullWidth disabled={loadingEcoles || loading}>
                                <InputLabel sx={{ color: SECONDARY_COLOR }}>École</InputLabel>
                                <Select
                                    value={ecoleId}
                                    onChange={handleEcoleChange}
                                    label="École"
                                    sx={{
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderColor: PRIMARY_COLOR,
                                        },
                                        '& .MuiSelect-select': {
                                            color: SECONDARY_COLOR
                                        }
                                    }}
                                >
                                    <MenuItem value="tous">
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <SportsIcon sx={{ color: PRIMARY_COLOR }} />
                                            <Typography sx={{ color: SECONDARY_COLOR }}>
                                                Toutes les écoles
                                            </Typography>
                                        </Box>
                                    </MenuItem>
                                    {ecoles.map((ecole) => (
                                        <MenuItem key={ecole.id} value={ecole.id}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {getEcoleIcon(ecole.nom)}
                                                <Typography sx={{ color: SECONDARY_COLOR }}>
                                                    {ecole.nom}
                                                </Typography>
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Sélecteur de groupe (conditionnel) */}
                        {showGroupes && (
                            <Grid item xs={12} sm={12} md={3}>
                                <FormControl fullWidth disabled={loadingGroupes || loading || !ecoleId || ecoleId === 'tous'}>
                                    <InputLabel sx={{ color: SECONDARY_COLOR }}>Groupe</InputLabel>
                                    <Select
                                        value={groupeId}
                                        onChange={(e) => setGroupeId(e.target.value)}
                                        label="Groupe"
                                        sx={{
                                            '& .MuiOutlinedInput-notchedOutline': {
                                                borderColor: PRIMARY_COLOR,
                                            },
                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                borderColor: PRIMARY_COLOR,
                                            },
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                borderColor: PRIMARY_COLOR,
                                            },
                                            '& .MuiSelect-select': {
                                                color: SECONDARY_COLOR
                                            }
                                        }}
                                    >
                                        <MenuItem value="tous">
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <GroupIcon sx={{ color: PRIMARY_COLOR }} />
                                                <Typography sx={{ color: SECONDARY_COLOR }}>
                                                    Tous les groupes
                                                </Typography>
                                            </Box>
                                        </MenuItem>
                                        {groupes.map((groupe) => (
                                            <MenuItem key={groupe.id} value={groupe.id}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <GroupIcon fontSize="small" sx={{ color: PRIMARY_COLOR }} />
                                                    <Typography sx={{ color: SECONDARY_COLOR }}>
                                                        {groupe.nom}
                                                    </Typography>
                                                </Box>
                                            </MenuItem>
                                        ))}
                                        {groupes.length === 0 && ecoleId !== 'tous' && (
                                            <MenuItem disabled>
                                                <Typography sx={{ color: SECONDARY_COLOR }}>
                                                    Aucun groupe trouvé pour cette école
                                                </Typography>
                                            </MenuItem>
                                        )}
                                    </Select>
                                </FormControl>
                            </Grid>
                        )}

                        {/* Bouton Calculer */}
                        <Grid item xs={12} sm={12} md={showGroupes ? 2 : 2}>
                            <Button
                                variant="contained"
                                onClick={calculerRecettes}
                                disabled={loading || loadingEcoles || loadingGroupes}
                                fullWidth
                                sx={{
                                    height: '56px',
                                    backgroundColor: PRIMARY_COLOR,
                                    color: SECONDARY_COLOR,
                                    '&:hover': {
                                        backgroundColor: 'rgba(217, 217, 50, 0.9)'
                                    }
                                }}
                            >
                                {loading ? <CircularProgress size={24} sx={{ color: SECONDARY_COLOR }} /> : 'Calculer'}
                            </Button>
                        </Grid>
                    </Grid>

                    {/* Indicateurs de chargement */}
                    <Box sx={{ mt: 2 }}>
                        {loadingEcoles && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LinearProgress
                                    sx={{
                                        flexGrow: 1,
                                        '& .MuiLinearProgress-bar': {
                                            backgroundColor: PRIMARY_COLOR
                                        }
                                    }}
                                />
                                <Typography variant="caption" sx={{ color: SECONDARY_COLOR }}>
                                    Chargement des écoles...
                                </Typography>
                            </Box>
                        )}
                        {loadingGroupes && ecoleId && ecoleId !== 'tous' && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                <LinearProgress
                                    sx={{
                                        flexGrow: 1,
                                        '& .MuiLinearProgress-bar': {
                                            backgroundColor: PRIMARY_COLOR
                                        }
                                    }}
                                />
                                <Typography variant="caption" sx={{ color: SECONDARY_COLOR }}>
                                    Chargement des groupes...
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>



            {/* Résultats */}
            {recettes && (
                <>
                    {/* Résumé rapide */}
                    <Card sx={{
                        mb: 3,
                        backgroundColor: PRIMARY_COLOR,
                        color: SECONDARY_COLOR
                    }}>
                        <CardContent>
                            <Grid container spacing={3} alignItems="center">
                                <Grid item xs={12} md={4}>
                                    <Typography variant="h6" gutterBottom sx={{ color: SECONDARY_COLOR }}>
                                        📅 Période analysée
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: SECONDARY_COLOR }}>
                                        Du {formaterDate(recettes.periode.date_debut)}
                                        <br />
                                        Au {formaterDate(recettes.periode.date_fin)}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <Typography variant="h6" gutterBottom sx={{ color: SECONDARY_COLOR }}>
                                        Filtres appliqués
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: SECONDARY_COLOR }}>
                                        {recettes.filtres.cours_id === 'tous' ? (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <SportsIcon sx={{ color: SECONDARY_COLOR }} />
                                                Toutes les écoles
                                            </Box>
                                        ) : (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                {getEcoleIcon(ecoles.find(e => e.id == recettes.filtres.cours_id)?.nom)}
                                                {ecoles.find(e => e.id == recettes.filtres.cours_id)?.nom || 'École inconnue'}
                                            </Box>
                                        )}
                                        {recettes.filtres.groupe_id !== 'tous' && (
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                                <GroupIcon fontSize="small" sx={{ color: SECONDARY_COLOR }} />
                                                {groupes.find(g => g.id == recettes.filtres.groupe_id)?.nom || 'Groupe inconnu'}
                                            </Box>
                                        )}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={4}>
                                    <Typography variant="h6" gutterBottom sx={{ color: SECONDARY_COLOR }}>
                                        💰 Résultat financier
                                    </Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: SECONDARY_COLOR }}>
                                        {formatter.format(recettes.resume.total_recette)}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: SECONDARY_COLOR }}>
                                        {recettes.resume.nombre_abonnements} abonnement(s)
                                        <br />
                                        Moyenne: {formatter.format(recettes.resume.recette_moyenne)}/abonnement
                                    </Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>

                    {/* Onglets pour les détails */}
                    <Card sx={{
                        backgroundColor: BACKGROUND_COLOR,
                        border: `1px solid ${PRIMARY_COLOR}`
                    }}>
                        <Box sx={{
                            borderBottom: `1px solid ${PRIMARY_COLOR}`
                        }}>
                            <Tabs
                                value={tabValue}
                                onChange={handleTabChange}
                                sx={{
                                    '& .MuiTab-root': {
                                        color: SECONDARY_COLOR,
                                        '&.Mui-selected': {
                                            color: PRIMARY_COLOR,
                                        }
                                    },
                                    '& .MuiTabs-indicator': {
                                        backgroundColor: PRIMARY_COLOR
                                    }
                                }}
                            >
                                <Tab label=" Détail par abonnement" />
                                <Tab label="Vue par école" />
                                <Tab label="👥 Vue par groupe" />
                            </Tabs>
                        </Box>

                        <CardContent>
                            {/* Onglet 1: Détail par abonnement */}
                            {tabValue === 0 && (
                                <>
                                    <Typography
                                        variant="h6"
                                        gutterBottom
                                        sx={{
                                            mb: 3,
                                            color: SECONDARY_COLOR
                                        }}
                                    >
                                        Détail des Recettes par Abonnement
                                        <Typography variant="caption" display="block" sx={{ color: SECONDARY_COLOR }}>
                                            Calcul : Prix journalier × Jours de chevauchement (Mois = 30 jours)
                                        </Typography>
                                        <Typography variant="caption" display="block" sx={{ color: SECONDARY_COLOR }}>
                                            Note: Le prix TTC affiché est déjà le prix après remise
                                        </Typography>
                                    </Typography>

                                    {/* Filtre adhérent */}
                                    <Box sx={{ mb: 3 }}>
                                        <TextField
                                            label="Rechercher un adhérent"
                                            placeholder="Nom ou prénom..."
                                            value={adherentFilter}
                                            onChange={(e) => setAdherentFilter(e.target.value)}
                                            fullWidth
                                            size="small"
                                            InputLabelProps={{
                                                sx: { color: SECONDARY_COLOR }
                                            }}
                                            sx={{
                                                maxWidth: 400,
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderColor: PRIMARY_COLOR,
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: PRIMARY_COLOR,
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: PRIMARY_COLOR,
                                                    },
                                                },
                                                '& .MuiInputBase-input': {
                                                    color: SECONDARY_COLOR
                                                }
                                            }}
                                        />
                                    </Box>

                                    {recettes.recettes.length > 0 ? (
                                        <TableContainer component={Paper} sx={{ backgroundColor: BACKGROUND_COLOR }}>
                                            <Table>
                                                <TableHead>
                                                    <TableRow sx={{ backgroundColor: 'rgba(217, 217, 50, 0.1)' }}>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Adhérent</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Pack</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>École</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Groupe</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Période abonnement</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Durée totale</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Prix TTC (après remise)</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Prix journalier</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Jours chevauchement</strong></TableCell>
                                                        <TableCell><strong style={{ color: SECONDARY_COLOR }}>Recette calculée</strong></TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {recettes.recettes
                                                        .filter((recette) => {
                                                            if (!adherentFilter) return true;
                                                            const fullName = `${recette.adherent_prenom} ${recette.adherent_nom}`.toLowerCase();
                                                            return fullName.includes(adherentFilter.toLowerCase());
                                                        })
                                                        .map((recette) => (
                                                            <TableRow
                                                                key={recette.id}
                                                                sx={{
                                                                    '&:hover': {
                                                                        backgroundColor: 'rgba(217, 217, 50, 0.05)'
                                                                    }
                                                                }}
                                                            >
                                                                <TableCell sx={{ color: SECONDARY_COLOR, fontWeight: 'bold' }}>
                                                                    {recette.adherent_full_name || `${recette.adherent_prenom} ${recette.adherent_nom}`}
                                                                </TableCell>
                                                                <TableCell sx={{ color: SECONDARY_COLOR }}>
                                                                    {recette.nom_pack || 'N/A'}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Chip
                                                                        icon={getEcoleIcon(recette.nom_ecole)}
                                                                        label={recette.nom_ecole}
                                                                        size="small"
                                                                        variant="outlined"
                                                                        sx={{
                                                                            borderColor: PRIMARY_COLOR,
                                                                            color: SECONDARY_COLOR
                                                                        }}
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    {recette.nom_groupe ? (
                                                                        <Chip
                                                                            icon={<GroupIcon sx={{ color: SECONDARY_COLOR }} />}
                                                                            label={recette.nom_groupe}
                                                                            size="small"
                                                                            sx={{
                                                                                backgroundColor: PRIMARY_COLOR,
                                                                                color: SECONDARY_COLOR
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <Chip
                                                                            label="Sans groupe"
                                                                            size="small"
                                                                            sx={{
                                                                                backgroundColor: 'rgba(217, 217, 50, 0.2)',
                                                                                color: SECONDARY_COLOR
                                                                            }}
                                                                        />
                                                                    )}
                                                                </TableCell>
                                                                <TableCell sx={{ color: SECONDARY_COLOR }}>
                                                                    {formaterDate(recette.abonnement_debut)}
                                                                    <br />
                                                                    <Typography variant="caption" sx={{ color: SECONDARY_COLOR }}>
                                                                        au {formaterDate(recette.abonnement_fin)}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Box>
                                                                        {/* <Typography variant="body2" sx={{ color: SECONDARY_COLOR }}>
                                                                            {recette.duree_mois} mois
                                                                        </Typography> */}
                                                                        <Typography variant="body2" sx={{ color: SECONDARY_COLOR }}>
                                                                            {recette.duree_jours} jours
                                                                        </Typography>
                                                                    </Box>
                                                                </TableCell>
                                                                <TableCell sx={{ color: SECONDARY_COLOR }}>
                                                                    {formatter.format(recette.prix_ttc)}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Typography variant="body2" sx={{ fontWeight: 'medium', color: SECONDARY_COLOR }}>
                                                                        {formatter.format(recette.prix_journalier)}
                                                                    </Typography>
                                                                    <Typography variant="caption" sx={{ color: SECONDARY_COLOR }}>
                                                                        par jour
                                                                        <br />
                                                                        = {formatter.format(recette.prix_ttc)} ÷ {recette.duree_jours} jours
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Chip
                                                                        label={`${recette.jours_chevauchement} jours`}
                                                                        sx={{
                                                                            backgroundColor: PRIMARY_COLOR,
                                                                            color: SECONDARY_COLOR
                                                                        }}
                                                                        size="small"
                                                                    />
                                                                </TableCell>
                                                                <TableCell>
                                                                    <Typography
                                                                        variant="body1"
                                                                        sx={{
                                                                            fontWeight: 'bold',
                                                                            color: PRIMARY_COLOR
                                                                        }}
                                                                    >
                                                                        {formatter.format(recette.recette_periode)}
                                                                    </Typography>
                                                                    <Typography variant="caption" sx={{ color: SECONDARY_COLOR }}>
                                                                        {formatter.format(recette.prix_journalier)} × {recette.jours_chevauchement} jours
                                                                    </Typography>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    ) : (
                                        <Alert
                                            severity="info"
                                            sx={{
                                                mt: 2,
                                                backgroundColor: BACKGROUND_COLOR,
                                                color: SECONDARY_COLOR,
                                                border: `1px solid ${PRIMARY_COLOR}`
                                            }}
                                        >
                                            Aucun abonnement trouvé pour cette période et ces critères.
                                        </Alert>
                                    )}
                                </>
                            )}

                            {/* Onglet 2: Vue par école */}
                            {tabValue === 1 && (
                                <>
                                    <Typography
                                        variant="h6"
                                        gutterBottom
                                        sx={{
                                            mb: 3,
                                            color: SECONDARY_COLOR
                                        }}
                                    >
                                        Répartition par École
                                    </Typography>

                                    {Object.keys(recettes.resume.recettes_par_ecole).length > 0 ? (
                                        <Grid container spacing={3}>
                                            {Object.entries(recettes.resume.recettes_par_ecole).map(([ecoleNom, data]) => (
                                                <Grid item xs={12} sm={6} md={4} key={ecoleNom}>
                                                    <Card
                                                        variant="outlined"
                                                        sx={{
                                                            backgroundColor: BACKGROUND_COLOR,
                                                            border: `1px solid ${PRIMARY_COLOR}`,
                                                            '&:hover': {
                                                                borderColor: PRIMARY_COLOR,
                                                                boxShadow: `0 0 10px rgba(217, 217, 50, 0.3)`
                                                            }
                                                        }}
                                                    >
                                                        <CardContent>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                                {getEcoleIcon(ecoleNom)}
                                                                <Typography variant="h6" sx={{ color: SECONDARY_COLOR }}>
                                                                    {ecoleNom}
                                                                </Typography>
                                                            </Box>
                                                            <Typography
                                                                variant="h4"
                                                                sx={{
                                                                    fontWeight: 'bold',
                                                                    color: PRIMARY_COLOR
                                                                }}
                                                            >
                                                                {formatter.format(data.total)}
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: SECONDARY_COLOR }}>
                                                                {data.count} abonnement(s)
                                                                <br />
                                                                Moyenne: {formatter.format(data.total / data.count)}
                                                            </Typography>
                                                        </CardContent>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    ) : (
                                        <Alert
                                            severity="info"
                                            sx={{
                                                backgroundColor: BACKGROUND_COLOR,
                                                color: SECONDARY_COLOR,
                                                border: `1px solid ${PRIMARY_COLOR}`
                                            }}
                                        >
                                            Aucune donnée par école disponible.
                                        </Alert>
                                    )}
                                </>
                            )}

                            {/* Onglet 3: Vue par groupe */}
                            {tabValue === 2 && (
                                <>
                                    <Typography
                                        variant="h6"
                                        gutterBottom
                                        sx={{
                                            mb: 3,
                                            color: SECONDARY_COLOR
                                        }}
                                    >
                                        Répartition par Groupe
                                    </Typography>

                                    {Object.keys(recettes.resume.recettes_par_groupe).length > 0 ? (
                                        <Grid container spacing={3}>
                                            {Object.values(recettes.resume.recettes_par_groupe).map((data) => (
                                                <Grid item xs={12} sm={6} md={4} key={`${data.ecole}-${data.groupe}`}>
                                                    <Card
                                                        variant="outlined"
                                                        sx={{
                                                            backgroundColor: BACKGROUND_COLOR,
                                                            border: `1px solid ${PRIMARY_COLOR}`,
                                                            '&:hover': {
                                                                borderColor: PRIMARY_COLOR,
                                                                boxShadow: `0 0 10px rgba(217, 217, 50, 0.3)`
                                                            }
                                                        }}
                                                    >
                                                        <CardContent>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                                {getEcoleIcon(data.ecole)}
                                                                <Box>
                                                                    <Typography variant="h6" sx={{ color: SECONDARY_COLOR }}>
                                                                        {data.groupe}
                                                                    </Typography>
                                                                    <Typography variant="caption" sx={{ color: SECONDARY_COLOR }}>
                                                                        {data.ecole}
                                                                    </Typography>
                                                                </Box>
                                                            </Box>
                                                            <Typography
                                                                variant="h4"
                                                                sx={{
                                                                    fontWeight: 'bold',
                                                                    color: PRIMARY_COLOR
                                                                }}
                                                            >
                                                                {formatter.format(data.total)}
                                                            </Typography>
                                                            <Typography variant="body2" sx={{ color: SECONDARY_COLOR }}>
                                                                {data.count} abonnement(s)
                                                                <br />
                                                                Moyenne: {formatter.format(data.total / data.count)}
                                                            </Typography>
                                                        </CardContent>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    ) : (
                                        <Alert
                                            severity="info"
                                            sx={{
                                                backgroundColor: BACKGROUND_COLOR,
                                                color: SECONDARY_COLOR,
                                                border: `1px solid ${PRIMARY_COLOR}`
                                            }}
                                        >
                                            Aucune donnée par groupe disponible.
                                        </Alert>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </Box>
    );
}