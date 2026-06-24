import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
    Card,
    CardContent,
    CardHeader,
    Avatar,
    Divider,
    Typography,
    Box,
    Grid,
    Button,
    Container
} from '@mui/material';
import { useNavigate } from "react-router-dom";
import { Group, Add } from '@mui/icons-material';
import AjouterModaleAdherent from '../AjouterModaleAderent';
import ModalAbnAdernet from './abonnement/ModalAbnAderent';
import axios from 'axios';

// Import des composants enfants
import BoxCardSections from './BoxCardSections';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const token = localStorage.getItem('authToken');

export const useBoxCard = (boxes, handleEditClick, handleDelete) => {
    const navigate = useNavigate();
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedBox, setSelectedBox] = useState(null);
    const [expandedSections, setExpandedSections] = useState({});
    const [adherentsData, setAdherentsData] = useState({});
    const [loadingAdherents, setLoadingAdherents] = useState({});
    const adherentsDataRef = useRef({});
    const loadingAdherentsRef = useRef({});

    useEffect(() => {
        adherentsDataRef.current = adherentsData;
    }, [adherentsData]);

    useEffect(() => {
        loadingAdherentsRef.current = loadingAdherents;
    }, [loadingAdherents]);

    // Récupérer le rôle et l'email de l'utilisateur connecté
    const isRole = localStorage.getItem('userRole');
    const isEmailCoach = localStorage.getItem('userEmail');
    const isAuthenticated = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';

    // Filtrer les boxes selon le rôle
    const filteredBoxes = useMemo(() => {
        if (!boxes || boxes.length === 0) return [];

        if (isRole === 'admin' || isRole === 'recepcioniste') {
            return boxes; // Admin et recepcioniste voient tout
        }

        if (isRole === 'coach' && isEmailCoach) {
            return boxes.filter(box => {
                if (!box.coaches || !Array.isArray(box.coaches)) {
                    return false;
                }

                return box.coaches.some(coach =>
                    coach.email && coach.email.toLowerCase() === isEmailCoach.toLowerCase()
                );
            });
        }

        return [];
    }, [boxes, isRole, isEmailCoach]);


    // États pour la modale d'abonnement
    const [modalAbonnementOpen, setModalAbonnementOpen] = useState(false);
    const [selectedBoxForAbonnement, setSelectedBoxForAbonnement] = useState(null);

    // Fonction pour récupérer les adhérents d'un groupe
    const fetchAdherents = useCallback(async (groupeId, ecoleId) => {
        const cacheKey = `${groupeId}-${ecoleId}`;
        const currentAdherentsData = adherentsDataRef.current;
        const currentLoadingAdherents = loadingAdherentsRef.current;

        if (currentAdherentsData[cacheKey]) {
            return currentAdherentsData[cacheKey];
        }

        if (currentLoadingAdherents[cacheKey]) {
            return [];
        }

        setLoadingAdherents(prev => ({ ...prev, [cacheKey]: true }));
        loadingAdherentsRef.current = { ...currentLoadingAdherents, [cacheKey]: true };

        try {
            const response = await axios.get(`${API_BASE_URL}/adherents/groupe/${groupeId}/ecole/${ecoleId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const adherents = response.data || [];

            setAdherentsData(prev => ({
                ...prev,
                [cacheKey]: adherents
            }));
            adherentsDataRef.current = {
                ...currentAdherentsData,
                [cacheKey]: adherents
            };

            return adherents;
        } catch (error) {
            console.error(`Erreur lors du chargement des adhérents pour le groupe ${groupeId}:`, error);
            return [];
        } finally {
            setLoadingAdherents(prev => ({ ...prev, [cacheKey]: false }));
            loadingAdherentsRef.current = {
                ...loadingAdherentsRef.current,
                [cacheKey]: false
            };
        }
    }, [API_BASE_URL]);

    // Charger automatiquement les adhérents pour tous les groupes au montage
    useEffect(() => {
        const loadAllAdherents = async () => {
            if (!filteredBoxes || filteredBoxes.length === 0) return;

            try {
                const adherentPromises = filteredBoxes.map(box =>
                    fetchAdherents(box.id, box.ecole_id)
                );

                await Promise.allSettled(adherentPromises);
            } catch (error) {
                console.error('Erreur lors du chargement initial des adhérents:', error);
            }
        };

        loadAllAdherents();
    }, [filteredBoxes, fetchAdherents]);

    // Fonction pour ouvrir la modale d'abonnement
    const handleOpenModalAbonnement = useCallback((box) => {
        setSelectedBoxForAbonnement(box);
        setModalAbonnementOpen(true);
    }, []);

    // Fonction pour fermer la modale d'abonnement
    const handleCloseModalAbonnement = useCallback(() => {
        setModalAbonnementOpen(false);
        setSelectedBoxForAbonnement(null);
    }, []);

    // Fonction de callback après succès d'ajout d'abonnement
    const handleAddAbonnementSuccess = useCallback(() => {
        handleCloseModalAbonnement();

        if (selectedBoxForAbonnement) {
            const cacheKey = `${selectedBoxForAbonnement.id}-${selectedBoxForAbonnement.ecole_id}`;
            setAdherentsData(prev => ({
                ...prev,
                [cacheKey]: undefined
            }));
            fetchAdherents(selectedBoxForAbonnement.id, selectedBoxForAbonnement.ecole_id);
        }
    }, [handleCloseModalAbonnement, selectedBoxForAbonnement, fetchAdherents]);

    // Navigation vers les détails du groupe
    const handleNavigate = useCallback((id, ecole_id, nomEcole) => {
        navigate(`/groupe/${id}/ecole/${ecole_id}`);
    }, [navigate]);

    // Gestion de la modale adhérent
    const handleOpenModal = useCallback((box) => {
        setSelectedBox(box);
        setModalOpen(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setModalOpen(false);
        setSelectedBox(null);
    }, []);

    const handleAddAdherentSuccess = useCallback(() => {

        if (selectedBox) {
            const cacheKey = `${selectedBox.id}-${selectedBox.ecole_id}`;
            setAdherentsData(prev => ({
                ...prev,
                [cacheKey]: undefined
            }));
            fetchAdherents(selectedBox.id, selectedBox.ecole_id);
        }

        handleCloseModal();
    }, [selectedBox, handleCloseModal, fetchAdherents]);

    // Gestion de l'expansion des sections
    const handleSectionToggle = useCallback(async (boxId, section, ecoleId) => {
        const newExpandedState = !expandedSections[`${boxId}-${section}`];

        setExpandedSections(prev => ({
            ...prev,
            [`${boxId}-${section}`]: newExpandedState
        }));

        if (section === 'members' && newExpandedState) {
            const cacheKey = `${boxId}-${ecoleId}`;
            if (!adherentsData[cacheKey]) {
                await fetchAdherents(boxId, ecoleId);
            }
        }
    }, [expandedSections, adherentsData, fetchAdherents]);

    // Style partagé pour les sections accordéon avec vos couleurs
    const accordionStyle = useMemo(() => ({
        mb: 1,
        '&:before': { display: 'none' },
        borderRadius: '8px !important',
        border: '2px solid', // Bordure plus épaisse
        borderColor: '#d4af37', // Bordure dorée par défaut
        backgroundColor: '#ffffff', // Fond blanc
        transition: 'all 0.3s ease',
        '&:hover': {
            borderColor: '#000000', // Bordure noire au survol
            backgroundColor: 'rgba(212, 175, 55, 0.1)', // Fond doré très clair au survol
            boxShadow: '0 4px 12px rgba(212, 175, 55, 0.2)' // Ombre dorée
        },
        '&.Mui-expanded': {
            margin: '8px 0',
            borderColor: '#000000', // Bordure noire quand expandé
            backgroundColor: 'rgba(212, 175, 55, 0.05)' // Fond doré très très clair quand expandé
        }
    }), []);

    // Style pour le bouton d'abonnement
    const abonnementButtonStyle = useMemo(() => ({
        minWidth: 'auto',
        px: 1.5,
        fontSize: '0.75rem',
        transition: 'all 0.2s ease',
        backgroundColor: '#d4af37', // Fond doré
        color: '#000000', // Texte noir
        border: '1px solid #000000', // Bordure noire
        fontWeight: 'bold',
        '&:hover': {
            backgroundColor: '#b8941f', // Doré plus foncé au survol
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 8px rgba(212, 175, 55, 0.4)'
        }
    }), []);

    // Composant pour les actions de la carte (incluant le bouton d'abonnement)
    const CardActionsWithAbonnement = useCallback(({ box, onEditClick, onDelete }) => (
        isAuthenticated && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'ce', justifyContent: 'center' }}>
                <Button
                    variant="contained"
                    size="small"
                    startIcon={<Add sx={{ color: '#000000' }} />}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleOpenModalAbonnement(box);
                    }}
                    sx={abonnementButtonStyle}
                >
                    Abonnement
                </Button>

                <BoxCardSections.CardActions
                    box={box}
                    onEditClick={onEditClick}
                    onDelete={onDelete}
                />
            </Box>
        )
    ), [handleOpenModalAbonnement, abonnementButtonStyle, isAuthenticated]);

    // Style pour la carte principale
    const cardStyle = useMemo(() => ({
        borderRadius: 3,
        height: '100%',
        minHeight: 320,
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        backgroundColor: '#ffffff', // Fond blanc
        border: '2px solid #d4af37', // Bordure dorée
        width: '100%',
        maxWidth: { xs: '100%', sm: 350, md: 320, lg: 300 },
        mx: 'auto',
        '&:hover': {
            transform: 'translateY(-8px)',
            boxShadow: '0 12px 28px rgba(212, 175, 55, 0.25)', // Ombre dorée
            borderColor: '#000000', // Bordure noire au survol
            '& .MuiCardHeader-root': {
                backgroundColor: 'rgba(212, 175, 55, 0.05)' // Fond doré très clair au header
            }
        }
    }), []);

    // Style pour l'avatar
    const avatarStyle = useMemo(() => ({
        bgcolor: '#d4af37', // Fond doré
        color: '#000000', // Icône noire
        width: 48,
        height: 48,
        transition: 'all 0.3s ease',
        '&:hover': {
            transform: 'scale(1.1)',
            boxShadow: '0 0 12px rgba(212, 175, 55, 0.6)'
        }
    }), []);

    // Style pour le titre
    const titleStyle = useMemo(() => ({
        fontWeight: 700,
        fontSize: '1.1rem',
        lineHeight: 1.2,
        color: '#000000', // Texte noir
        textAlign: 'center',
        '&:hover': {
            color: '#d4af37' // Texte doré au survol
        }
    }), []);

    // Carte principale
    const renderBoxCard = useCallback((box) => {
        const isExpandedCoaches = expandedSections[`${box.id}-coaches`];
        const isExpandedLocations = expandedSections[`${box.id}-locations`];

        return (
            <Grid item xs={12} sm={6} md={4} lg={3} key={box.id}
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'flex-start'
                }}
            >
                <Card
                    elevation={0}
                    sx={cardStyle}
                >
                    <CardHeader
                        sx={{
                            pb: 1,
                            flexShrink: 0,
                            '& .MuiCardHeader-content': { minWidth: 0 },
                            transition: 'background-color 0.3s ease',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            textAlign: 'center'
                        }}
                        avatar={
                            isRole === 'coach' ? (
                                <Button
                                    variant="contained"
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleNavigate(box.id, box.ecole_id, box.nomEcole);
                                    }}
                                    sx={{
                                        bgcolor: '#d4af37',
                                        color: '#000000',
                                        fontWeight: 'bold',
                                        height: "40px", 
                                        textTransform: 'none',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                                        '&:hover': {
                                            bgcolor: '#b8941f',
                                            transform: 'scale(1.05)',
                                        },
                                        fontSize: '0.75rem',
                                        borderRadius: '20px',
                                        px: 2,
                                        marginBottom: "10px"
                                    }}
                                >
                                    Faire la présence
                                </Button>
                            ) : (
                                <Avatar
                                    onClick={() => handleNavigate(box.id, box.ecole_id, box.nomEcole)}
                                    sx={avatarStyle}
                                >
                                    <Group />
                                </Avatar>
                            )
                        }
                        action={
                            <CardActionsWithAbonnement
                                box={box}
                                onEditClick={handleEditClick}
                                onDelete={handleDelete}
                            />
                        }
                        title={
                            <Typography
                                variant="h6"
                                component="div"
                                sx={titleStyle}
                                noWrap
                            >
                                {box.nom}
                            </Typography>
                        }
                        subheader={
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        mt: 0.5,
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        color: '#666666', // Texte gris foncé
                                        textAlign: 'center'
                                    }}
                                >
                                    {box.description || "Aucune description"}
                                </Typography>
                                <BoxCardSections.AdditionalInfo box={box} />
                            </Box>
                        }
                    />
                    <Divider sx={{ borderColor: '#d4af37', opacity: 0.5 }} />
                    <CardContent sx={{
                        flexGrow: 1,
                        overflow: 'auto',
                        p: 2,
                        '&:last-child': { pb: 2 },
                        backgroundColor: '#fafafa' // Fond gris très clair
                    }}>
                        <Box sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            height: '100%',
                            gap: 1
                        }}>
                            <BoxCardSections.Coaches
                                box={box}
                                isExpanded={isExpandedCoaches}
                                onToggle={handleSectionToggle}
                                accordionStyle={accordionStyle}
                            />
                            <BoxCardSections.Locations
                                box={box}
                                isExpanded={isExpandedLocations}
                                onToggle={handleSectionToggle}
                                accordionStyle={accordionStyle}
                            />
                            <BoxCardSections.Members
                                box={box}
                                adherentsData={adherentsData}
                                loadingAdherents={loadingAdherents}
                                onOpenModal={handleOpenModal}
                            />
                        </Box>
                    </CardContent>
                </Card>

                <AjouterModaleAdherent
                    open={modalOpen && selectedBox?.id === box.id}
                    onClose={handleCloseModal}
                    box={selectedBox}
                    onSuccess={handleAddAdherentSuccess}
                    id_groupe={box.id}
                    id_cour={box.ecole_id}
                />
            </Grid>
        );
    }, [
        handleNavigate,
        handleEditClick,
        handleDelete,
        expandedSections,
        adherentsData,
        loadingAdherents,
        accordionStyle,
        handleSectionToggle,
        handleOpenModal,
        modalOpen,
        selectedBox,
        handleCloseModal,
        handleAddAdherentSuccess,
        CardActionsWithAbonnement,
        cardStyle,
        avatarStyle,
        titleStyle
    ]);

    // Rendu principal des cartes
    const renderBoxCards = useCallback(() => {
        if (!filteredBoxes || filteredBoxes.length === 0) {
            return (
                <Container maxWidth="md" sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '50vh'
                }}>
                    <Box sx={{
                        textAlign: 'center',
                        py: 8,
                        backgroundColor: '#ffffff',
                        borderRadius: 2,
                        border: '2px dashed #d4af37',
                        p: 4,
                        maxWidth: 500,
                        width: '100%'
                    }}>
                        <Group sx={{
                            fontSize: 64,
                            color: '#d4af37',
                            mb: 2,
                            opacity: 0.7
                        }} />
                        <Typography variant="h6" sx={{
                            color: '#000000',
                            fontWeight: 'bold',
                            mb: 1
                        }}>
                            Aucun groupe trouvé
                        </Typography>
                        <Typography variant="body2" sx={{
                            color: '#666666',
                            maxWidth: '300px',
                            mx: 'auto'
                        }}>
                            Aucun groupe ne correspond à vos critères
                        </Typography>
                    </Box>
                </Container>
            );
        }

        return (
            <>
                <Grid container spacing={3} justifyContent="center" alignItems="flex-start">
                    {filteredBoxes.map(renderBoxCard)}
                </Grid>

                <ModalAbnAdernet
                    open={modalAbonnementOpen}
                    onClose={handleCloseModalAbonnement}
                    cours={selectedBoxForAbonnement ? [{
                        id: selectedBoxForAbonnement.ecole_id,
                        nom: selectedBoxForAbonnement.nomEcole
                    }] : []}
                    groupe={selectedBoxForAbonnement ? {
                        id: selectedBoxForAbonnement.id,
                        nom: selectedBoxForAbonnement.nom
                    } : null}
                    onSuccess={handleAddAbonnementSuccess}
                    API_BASE_URL={API_BASE_URL}
                />
            </>
        );
    }, [
        filteredBoxes,
        renderBoxCard,
        modalAbonnementOpen,
        selectedBoxForAbonnement,
        handleCloseModalAbonnement,
        handleAddAbonnementSuccess,
        API_BASE_URL
    ]);

    return { renderBoxCards };
};

export default useBoxCard;