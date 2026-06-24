import React from 'react';
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Avatar,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Typography,
    Badge,
    Box,
    Chip,
    Paper,
    IconButton,
    Tooltip,
    CircularProgress,
    Card,
    CardActionArea,
    CardContent,
    Grid
} from '@mui/material';
import { 
    Person, 
    Place, 
    Group, 
    ExpandMore, 
    Add, 
    Edit, 
    Delete,
    Sports,
    Schedule,
    TableChart,
    ChevronRight
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export const BoxCardSections = {
    // Section des coachs
    Coaches: ({ box, isExpanded, onToggle, accordionStyle }) => {
        const coachesCount = box.coaches?.length || 0;
        return (
            <Accordion 
                elevation={0} 
                sx={{
                    ...accordionStyle,
                    '& .MuiAccordionSummary-root': {
                        backgroundColor: '#ffffff', // Blanc
                        minHeight: '48px !important',
                        '&.Mui-expanded': {
                            minHeight: '48px !important',
                            backgroundColor: 'rgba(212, 175, 55, 0.1)' // Fond doré très clair quand expandé
                        },
                        '&:hover': {
                            backgroundColor: 'rgba(212, 175, 55, 0.2)' // Fond doré clair au survol
                        }
                    }
                }}
                expanded={isExpanded}
                onChange={() => onToggle(box.id, 'coaches', box.ecole_id)}
            >
                <AccordionSummary expandIcon={<ExpandMore sx={{ color: '#000000' }} />}>
                    <Box display="flex" alignItems="center" gap={1} width="100%">
                        <Avatar sx={{ 
                            width: 24, 
                            height: 24, 
                            bgcolor: '#d4af37', // Doré
                            color: '#000000' // Noir
                        }}>
                            <Person sx={{ fontSize: 16 }} />
                        </Avatar>
                        <Typography variant="subtitle2" sx={{ 
                            fontWeight: 600, 
                            flexGrow: 1,
                            color: '#000000' // Noir
                        }}>
                            Coachs
                        </Typography>
                        <Badge
                            badgeContent={coachesCount}
                            sx={{ 
                                mr: 1,
                                '& .MuiBadge-badge': {
                                    backgroundColor: '#d4af37', // Doré
                                    color: '#000000', // Noir
                                    fontWeight: 'bold',
                                    border: '1px solid #000000' // Bordure noire
                                }
                            }}
                        />
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ 
                    pt: 0, 
                    pb: 1,
                    backgroundColor: '#ffffff' // Blanc
                }}>
                    {coachesCount > 0 ? (
                        <List dense sx={{ py: 0 }}>
                            {box.coaches.map(coach => (
                                <ListItem 
                                    key={coach.id} 
                                    sx={{ 
                                        px: 1,
                                        py: 0.5,
                                        borderRadius: 1,
                                        '&:hover': { 
                                            backgroundColor: 'rgba(212, 175, 55, 0.1)', // Fond doré très clair au survol
                                            borderLeft: '3px solid #d4af37' // Bordure dorée gauche
                                        },
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <ListItemAvatar sx={{ minWidth: 40 }}>
                                        <Avatar 
                                            sx={{ 
                                                width: 32, 
                                                height: 32,
                                                bgcolor: '#d4af37', // Doré
                                                color: '#000000', // Noir
                                                fontSize: '0.875rem',
                                                border: '1px solid #000000' // Bordure noire
                                            }}
                                        >
                                            {coach.prenom.charAt(0)}{coach.nom.charAt(0)}
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={
                                            <Typography variant="body2" fontWeight="500" sx={{ color: '#000000' }}>
                                                {coach.prenom} {coach.nom}
                                            </Typography>
                                        }
                                        secondary={
                                            coach.email ? (
                                                <Typography variant="caption" sx={{ color: '#666666' }}>
                                                    {coach.email}
                                                </Typography>
                                            ) : null
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    ) : (
                        <Box sx={{ textAlign: 'center', py: 1 }}>
                            <Typography variant="body2" sx={{ color: '#666666' }}>
                                Aucun coach assigné
                            </Typography>
                        </Box>
                    )}
                </AccordionDetails>
            </Accordion>
        );
    },

    // Section des emplacements
    Locations: ({ box, isExpanded, onToggle, accordionStyle }) => {
        const locationsCount = box.emplacements?.length || 0;

        return (
            <Accordion 
                elevation={0} 
                sx={{
                    ...accordionStyle,
                    '& .MuiAccordionSummary-root': {
                        backgroundColor: '#ffffff', // Blanc
                        minHeight: '48px !important',
                        '&.Mui-expanded': {
                            minHeight: '48px !important',
                            backgroundColor: 'rgba(212, 175, 55, 0.1)' // Fond doré très clair quand expandé
                        },
                        '&:hover': {
                            backgroundColor: 'rgba(212, 175, 55, 0.2)' // Fond doré clair au survol
                        }
                    }
                }}
                expanded={isExpanded}
                onChange={() => onToggle(box.id, 'locations', box.ecole_id)}
            >
                <AccordionSummary expandIcon={<ExpandMore sx={{ color: '#000000' }} />}>
                    <Box display="flex" alignItems="center" gap={1} width="100%">
                        <Avatar sx={{ 
                            width: 24, 
                            height: 24, 
                            bgcolor: '#000000', // Noir
                            color: '#ffffff' // Blanc
                        }}>
                            <Place sx={{ fontSize: 16 }} />
                        </Avatar>
                        <Typography variant="subtitle2" sx={{ 
                            fontWeight: 600, 
                            flexGrow: 1,
                            color: '#000000' // Noir
                        }}>
                            Emplacements
                        </Typography>
                        <Badge
                            badgeContent={locationsCount}
                            sx={{ 
                                mr: 1,
                                '& .MuiBadge-badge': {
                                    backgroundColor: '#000000', // Noir
                                    color: '#ffffff', // Blanc
                                    fontWeight: 'bold',
                                    border: '1px solid #d4af37' // Bordure dorée
                                }
                            }}
                        />
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ 
                    pt: 0, 
                    pb: 1,
                    backgroundColor: '#ffffff' // Blanc
                }}>
                    {locationsCount > 0 ? (
                        <List dense sx={{ py: 0 }}>
                            {box.emplacements.map(emp => (
                                <ListItem 
                                    key={emp.id} 
                                    sx={{ 
                                        px: 1,
                                        py: 0.5,
                                        borderRadius: 1,
                                        '&:hover': { 
                                            backgroundColor: 'rgba(212, 175, 55, 0.1)', // Fond doré très clair au survol
                                            borderLeft: '3px solid #000000' // Bordure noire gauche
                                        },
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <ListItemAvatar sx={{ minWidth: 40 }}>
                                        <Avatar 
                                            sx={{ 
                                                width: 32, 
                                                height: 32,
                                                bgcolor: '#000000', // Noir
                                                color: '#ffffff', // Blanc
                                                border: '1px solid #d4af37' // Bordure dorée
                                            }}
                                        >
                                            <Place sx={{ fontSize: 16 }} />
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={
                                            <Typography variant="body2" fontWeight="500" sx={{ color: '#000000' }}>
                                                {emp.nom}
                                            </Typography>
                                        }
                                        secondary={
                                            <Box sx={{ mt: 0.5 }}>
                                                <Chip 
                                                    label={emp.type} 
                                                    size="small" 
                                                    variant="outlined"
                                                    sx={{ 
                                                        height: 20, 
                                                        fontSize: '0.75rem',
                                                        borderColor: '#d4af37', // Bordure dorée
                                                        color: '#000000', // Texte noir
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(212, 175, 55, 0.1)'
                                                        }
                                                    }}
                                                />
                                                {emp.capacite && (
                                                    <Typography variant="caption" sx={{ 
                                                        ml: 1,
                                                        color: '#666666' // Gris foncé
                                                    }}>
                                                        Cap: {emp.capacite}
                                                    </Typography>
                                                )}
                                            </Box>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    ) : (
                        <Box sx={{ textAlign: 'center', py: 1 }}>
                            <Typography variant="body2" sx={{ color: '#666666' }}>
                                Aucun emplacement assigné
                            </Typography>
                        </Box>
                    )}
                </AccordionDetails>
            </Accordion>
        );
    },

    // Section des adhérents
    Members: ({ box, onOpenModal }) => {
        const isAuthenticated = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';
        const navigate = useNavigate();
        
        const handleNavigateToAdherentsTable = () => {
            navigate(`/ecole/${box.ecole_id}/groupe/${box.id}/adherents`, { 
                state: { 
                    groupe: box
                }
            });
        };

        const handleAddAdherent = (e) => {
            e.stopPropagation();
            onOpenModal(box);
        };

        return (
            <Card 
                sx={{
                    cursor: 'pointer',
                    transition: 'all 0.3s ease-in-out',
                    border: '2px solid', // Bordure plus épaisse
                    borderColor: '#d4af37', // Bordure dorée
                    borderRadius: 2,
                    mb: 1,
                    background: '#ffffff', // Blanc
                    overflow: 'visible',
                    position: 'relative',
                    maxWidth: '100%',
                    boxShadow: '0 2px 8px rgba(212, 175, 55, 0.1)', // Ombre dorée subtile
                    '&:hover': {
                        borderColor: '#000000', // Bordure noire au survol
                        boxShadow: '0 6px 20px rgba(212, 175, 55, 0.25)', // Ombre dorée plus prononcée
                        transform: 'translateY(-1px)',
                        '& .MuiCardActionArea-root': {
                            backgroundColor: 'rgba(212, 175, 55, 0.1)' // Fond doré très clair
                        },
                        '& .hover-arrow': {
                            transform: 'translateX(3px)',
                            color: '#d4af37' // Flèche dorée au survol
                        }
                    }
                }}
            >
                <CardActionArea 
                    onClick={handleNavigateToAdherentsTable}
                    sx={{ p: 1.5 }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {/* Avatar avec badge */}
                        <Badge
                            badgeContent={0}
                            overlap="circular"
                            sx={{
                                '& .MuiBadge-badge': {
                                    backgroundColor: '#d4af37', // Doré
                                    color: '#000000', // Noir
                                    fontWeight: 'bold',
                                    fontSize: '0.7rem',
                                    minWidth: 18,
                                    height: 18,
                                    border: '1.5px solid #ffffff', // Bordure blanche
                                    boxShadow: '0 1px 6px rgba(212, 175, 55, 0.3)' // Ombre dorée
                                }
                            }}
                        >
                            <Avatar 
                                sx={{ 
                                    width: 44,
                                    height: 44,
                                    bgcolor: 'rgba(212, 175, 55, 0.2)', // Fond doré très clair
                                    border: '2px solid #d4af37', // Bordure dorée
                                    boxShadow: '0 3px 10px rgba(212, 175, 55, 0.3)' // Ombre dorée
                                }}
                            >
                                <Group sx={{ 
                                    fontSize: 22, 
                                    color: '#d4af37' // Doré
                                }} />
                            </Avatar>
                        </Badge>

                        {/* Contenu principal */}
                        <Box sx={{ flex: 1, minWidth: 0, maxWidth: 'calc(100% - 120px)' }}>
                            <Typography 
                                variant="subtitle1"
                                sx={{ 
                                    fontWeight: 600,
                                    color: '#000000', // Noir
                                    mb: 0.25,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    fontSize: '0.95rem'
                                }}
                            >
                                Adhérents
                                <Chip 
                                    label="Tableau" 
                                    size="small" 
                                    variant="outlined"
                                    sx={{ 
                                        height: 18,
                                        fontSize: '0.65rem',
                                        minWidth: 50,
                                        borderColor: '#d4af37', // Bordure dorée
                                        color: '#000000', // Texte noir
                                        backgroundColor: 'rgba(212, 175, 55, 0.1)', // Fond doré très clair
                                        '&:hover': {
                                            backgroundColor: 'rgba(212, 175, 55, 0.2)' // Fond doré clair au survol
                                        }
                                    }}
                                />
                            </Typography>
                            
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" sx={{ 
                                    fontSize: '0.8rem',
                                    color: '#666666' // Gris foncé
                                }}>
                                    Voir tous les adhérents
                                </Typography>
                            </Box>
                        </Box>

                        {/* Actions et indicateur */}
                        {/* {isAuthenticated && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Tooltip title="Ajouter un adhérent">
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleAddAdherent(e);
                                    }}
                                    sx={{
                                        backgroundColor: '#d4af37', // Doré
                                        color: '#000000', // Noir
                                        border: '1px solid #000000', // Bordure noire
                                        width: 32,
                                        height: 32,
                                        '&:hover': {
                                            backgroundColor: '#b8941f', // Doré plus foncé
                                            transform: 'scale(1.1)'
                                        },
                                        transition: 'all 0.2s ease',
                                        '& .MuiSvgIcon-root': {
                                            fontSize: 18
                                        }
                                    }}
                                >
                                    <Add />
                                </IconButton>
                            </Tooltip>
                            
                            <ChevronRight 
                                sx={{ 
                                    color: '#000000', // Noir
                                    transition: 'transform 0.2s ease, color 0.2s ease',
                                    fontSize: 18
                                }}
                                className="hover-arrow"
                            />
                        </Box>
                        )} */}
                    </Box>
                </CardActionArea>
            </Card>
        );
    },

    // Actions de la carte
    CardActions: ({ box, onEditClick, onDelete }) => {
        const isAuthenticated = localStorage.getItem('userRole') == 'admin' || localStorage.getItem('userRole') == 'recepcioniste';
        return (
            <Box sx={{ display: 'flex', gap: 0.5 }}>
                {isAuthenticated && (
                <Tooltip title="Modifier le groupe">
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onEditClick(box);
                        }}
                        sx={{
                            backgroundColor: '#ffffff', // Blanc
                            color: '#d4af37', // Doré
                            border: '1px solid #d4af37', // Bordure dorée
                            '&:hover': { 
                                backgroundColor: '#d4af37', // Doré
                                color: '#000000' // Noir
                            },
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Edit fontSize="small" />
                    </IconButton>
                </Tooltip>
                )}

                {isAuthenticated && (
                <Tooltip title="Supprimer le groupe">
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete(box.id);
                        }}
                        sx={{
                            backgroundColor: '#ffffff', // Blanc
                            color: '#000000', // Noir
                            border: '1px solid #000000', // Bordure noire
                            '&:hover': { 
                                backgroundColor: '#000000', // Noir
                                color: '#ffffff' // Blanc
                            },
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <Delete fontSize="small" />
                    </IconButton>
                </Tooltip>
                )}
            </Box>
        );
    },

    // Informations supplémentaires
    AdditionalInfo: ({ box }) => {
        return (
            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {box.cours_nom && (
                    <Chip
                        icon={<Sports sx={{ color: '#d4af37' }} />}
                        label={box.cours_nom}
                        size="small"
                        variant="outlined"
                        sx={{
                            borderColor: '#d4af37', // Bordure dorée
                            color: '#000000', // Texte noir
                            backgroundColor: 'rgba(212, 175, 55, 0.1)', // Fond doré très clair
                            '&:hover': {
                                backgroundColor: 'rgba(212, 175, 55, 0.2)' // Fond doré clair au survol
                            }
                        }}
                    />
                )}
                {box.horaire && (
                    <Chip
                        icon={<Schedule sx={{ color: '#000000' }} />}
                        label={box.horaire}
                        size="small"
                        variant="outlined"
                        sx={{
                            borderColor: '#000000', // Bordure noire
                            color: '#000000', // Texte noir
                            backgroundColor: '#ffffff', // Blanc
                            '&:hover': {
                                backgroundColor: 'rgba(0, 0, 0, 0.1)' // Fond noir très clair au survol
                            }
                        }}
                    />
                )}
            </Box>
        );
    }
};

export default BoxCardSections;