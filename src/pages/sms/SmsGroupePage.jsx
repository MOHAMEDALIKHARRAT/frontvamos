import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Box, Typography, Paper, TextField, Button, Avatar, Chip,
    CircularProgress, Checkbox, FormControlLabel, Alert, Snackbar,
    InputAdornment, IconButton, Collapse, Tooltip, LinearProgress
} from '@mui/material';
import {
    Send, Sms, Search, Group, ExpandMore, ExpandLess,
    CheckCircle, Error as ErrorIcon, Person, Phone, School
} from '@mui/icons-material';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const API_URL = import.meta.env.VITE_API_URL;

const COLORS = {
    primary: { main: '#d4af37', light: '#f5e6b8', dark: '#b8960c' },
    neutral: {
        white: '#ffffff', gray50: '#fafafa', gray100: '#f5f5f5', gray200: '#eeeeee',
        gray300: '#e0e0e0', gray400: '#bdbdbd', gray500: '#9e9e9e', gray600: '#757575',
        gray700: '#616161', gray800: '#424242', gray900: '#212121', black: '#000000'
    },
    state: { success: '#4caf50', warning: '#ff9800', error: '#f44336', info: '#2196f3' }
};

const SmsGroupePage = () => {
    const [groups, setGroups] = useState([]);
    const [schools, setSchools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedGroupIds, setSelectedGroupIds] = useState([]);
    const [expandedGroupId, setExpandedGroupId] = useState(null);
    const [expandedSchoolIds, setExpandedSchoolIds] = useState([]);
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [sendResult, setSendResult] = useState(null);
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        fetchGroups();
    }, []);

    const fetchGroups = async () => {
        try {
            setLoading(true);
            const [groupsResponse, schoolsResponse] = await Promise.all([
                axios.get(`${API_BASE_URL}/groups`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                axios.get(`${API_BASE_URL}/ecole`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);
            setGroups(groupsResponse.data || []);
            setSchools(schoolsResponse.data || []);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            setSnackbar({ open: true, message: 'Erreur lors du chargement des données', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const filteredGroups = groups.filter(g => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            g.nom?.toLowerCase().includes(q) ||
            g.adherents?.some(a =>
                a.nom?.toLowerCase().includes(q) ||
                a.prenom?.toLowerCase().includes(q) ||
                a.phone?.includes(q)
            )
        );
    });

    const toggleGroup = (groupId) => {
        setSelectedGroupIds(prev =>
            prev.includes(groupId)
                ? prev.filter(id => id !== groupId)
                : [...prev, groupId]
        );
    };

    const toggleAllGroups = () => {
        if (selectedGroupIds.length === filteredGroups.length) {
            setSelectedGroupIds([]);
        } else {
            setSelectedGroupIds(filteredGroups.map(g => g.id));
        }
    };

    const getGroupedGroups = () => {
        const grouped = {};
        
        schools.forEach(school => {
            grouped[school.id] = {
                school,
                groups: []
            };
        });
        
        const fallbackId = 'no-school';
        grouped[fallbackId] = {
            school: { id: fallbackId, nom: 'Sans École' },
            groups: []
        };
        
        filteredGroups.forEach(group => {
            const schoolId = group.ecole_id;
            if (schoolId && grouped[schoolId]) {
                grouped[schoolId].groups.push(group);
            } else {
                grouped[fallbackId].groups.push(group);
            }
        });
        
        return Object.values(grouped).filter(item => item.groups.length > 0);
    };

    const toggleSchoolGroups = (schoolId, groupsInSchool) => {
        const groupIds = groupsInSchool.map(g => g.id);
        const allSelected = groupIds.every(id => selectedGroupIds.includes(id));
        
        if (allSelected) {
            setSelectedGroupIds(prev => prev.filter(id => !groupIds.includes(id)));
        } else {
            setSelectedGroupIds(prev => {
                const newSelection = [...prev];
                groupIds.forEach(id => {
                    if (!newSelection.includes(id)) {
                        newSelection.push(id);
                    }
                });
                return newSelection;
            });
        }
    };

    const getSchoolSelectionState = (groupsInSchool) => {
        const groupIds = groupsInSchool.map(g => g.id);
        const selectedCount = groupIds.filter(id => selectedGroupIds.includes(id)).length;
        return {
            checked: selectedCount === groupIds.length && groupIds.length > 0,
            indeterminate: selectedCount > 0 && selectedCount < groupIds.length
        };
    };

    const toggleSchoolExpanded = (schoolId) => {
        setExpandedSchoolIds(prev =>
            prev.includes(schoolId)
                ? prev.filter(id => id !== schoolId)
                : [...prev, schoolId]
        );
    };

    const getSelectedAdherents = () => {
        const selected = groups.filter(g => selectedGroupIds.includes(g.id));
        const adherentsMap = new Map();
        selected.forEach(g => {
            (g.adherents || []).forEach(a => {
                if (a.phone && a.phone.trim() !== '') {
                    adherentsMap.set(a.id, a);
                }
            });
        });
        return Array.from(adherentsMap.values());
    };

    const handleSend = async () => {
        const adherents = getSelectedAdherents();
        if (adherents.length === 0) {
            setSnackbar({ open: true, message: 'Aucun adhérent avec un numéro de téléphone dans les groupes sélectionnés', severity: 'warning' });
            return;
        }
        if (!message.trim()) {
            setSnackbar({ open: true, message: 'Veuillez saisir un message', severity: 'warning' });
            return;
        }

        setSending(true);
        setSendResult(null);

        try {
            const phoneNumbers = adherents.map(a => a.phone);
            const response = await axios.post(`${API_URL}/api/sms/send-custom-sms`, {
                phoneNumbers,
                message: message.trim()
            }, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const result = response.data;
            setSendResult({
                total: phoneNumbers.length,
                successful: result.results?.filter(r => r.success).length || 0,
                failed: result.results?.filter(r => !r.success).length || 0,
            });
            setSnackbar({ open: true, message: `SMS envoyé à ${phoneNumbers.length} numéro(s)`, severity: 'success' });
            setMessage('');
            setSelectedGroupIds([]);
        } catch (error) {
            console.error('Erreur lors de l\'envoi:', error);
            setSnackbar({ open: true, message: error.response?.data?.message || 'Erreur lors de l\'envoi des SMS', severity: 'error' });
        } finally {
            setSending(false);
        }
    };

    const selectedAdherents = getSelectedAdherents();

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1400, mx: 'auto' }}>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: COLORS.neutral.black, width: 56, height: 56 }}>
                        <Send sx={{ fontSize: 28, color: COLORS.primary.main }} />
                    </Avatar>
                    <Box>
                        <Typography variant="h4" sx={{ fontWeight: '800', color: COLORS.neutral.gray900, letterSpacing: '-0.02em' }}>
                            Envoyer SMS par Groupe
                        </Typography>
                        <Typography variant="body2" sx={{ color: COLORS.neutral.gray500, fontWeight: '500' }}>
                            Sélectionnez un ou plusieurs groupes et envoyez un SMS à leurs adhérents
                        </Typography>
                    </Box>
                </Box>
                {selectedGroupIds.length > 0 && (
                    <Chip
                        label={`${selectedAdherents.length} destinataire${selectedAdherents.length > 1 ? 's' : ''}`}
                        sx={{
                            background: `linear-gradient(135deg, ${COLORS.primary.main}, ${COLORS.primary.dark})`,
                            color: COLORS.neutral.white, fontWeight: '800', borderRadius: '10px',
                            boxShadow: `0 4px 15px ${COLORS.primary.light}`
                        }}
                    />
                )}
            </Box>

            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                {/* Left Panel: Group Selection */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    {/* Search */}
                    <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Rechercher un groupe ou adhérent..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search sx={{ color: COLORS.neutral.gray400 }} />
                                </InputAdornment>
                            )
                        }}
                        sx={{
                            mb: 2,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '16px', backgroundColor: COLORS.neutral.white,
                                '& fieldset': { borderColor: COLORS.neutral.gray200 },
                                '&:hover fieldset': { borderColor: COLORS.primary.main },
                                '&.Mui-focused fieldset': { borderColor: COLORS.primary.main, borderWidth: '2px' }
                            }
                        }}
                    />

                    {/* Select All */}
                    <Box sx={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        mb: 2, px: 1
                    }}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={selectedGroupIds.length === filteredGroups.length && filteredGroups.length > 0}
                                    indeterminate={selectedGroupIds.length > 0 && selectedGroupIds.length < filteredGroups.length}
                                    onChange={toggleAllGroups}
                                    sx={{ color: COLORS.primary.main, '&.Mui-checked': { color: COLORS.primary.main } }}
                                />
                            }
                            label={
                                <Typography sx={{ fontWeight: 600, fontSize: '0.85rem', color: COLORS.neutral.gray700 }}>
                                    Tout sélectionner ({filteredGroups.length} groupe{filteredGroups.length > 1 ? 's' : ''})
                                </Typography>
                            }
                        />
                    </Box>

                    {/* Group List */}
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
                            <CircularProgress sx={{ color: COLORS.primary.main }} />
                        </Box>
                    ) : filteredGroups.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <Avatar sx={{ width: 60, height: 60, mx: 'auto', mb: 2, bgcolor: COLORS.neutral.gray100 }}>
                                <Group sx={{ fontSize: 30, color: COLORS.neutral.gray400 }} />
                            </Avatar>
                            <Typography sx={{ color: COLORS.neutral.gray500 }}>Aucun groupe trouvé</Typography>
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: '55vh', overflowY: 'auto', pr: 1 }}>
                            {getGroupedGroups().map(({ school, groups: schoolGroups }) => {
                                const { checked: schoolChecked, indeterminate: schoolIndeterminate } = getSchoolSelectionState(schoolGroups);
                                const isSchoolExpanded = expandedSchoolIds.includes(school.id);
                                return (
                                    <Box key={school.id} sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        {/* School Header Card */}
                                        <Paper
                                            elevation={0}
                                            sx={{
                                                border: `1.5px solid ${isSchoolExpanded ? COLORS.primary.main : COLORS.neutral.gray200}`,
                                                borderRadius: '14px',
                                                transition: 'all 0.2s ease',
                                                bgcolor: isSchoolExpanded ? 'rgba(212,175,55,0.02)' : COLORS.neutral.white,
                                                '&:hover': { borderColor: COLORS.primary.main, boxShadow: '0 2px 8px rgba(212,175,55,0.08)' }
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex', alignItems: 'center', px: 2, py: 1.5, gap: 1.5, cursor: 'pointer'
                                                }}
                                                onClick={() => toggleSchoolExpanded(school.id)}
                                            >
                                                <Checkbox
                                                    checked={schoolChecked}
                                                    indeterminate={schoolIndeterminate}
                                                    sx={{ p: 0.5, color: COLORS.primary.main, '&.Mui-checked': { color: COLORS.primary.main } }}
                                                    onClick={(e) => e.stopPropagation()}
                                                    onChange={() => toggleSchoolGroups(school.id, schoolGroups)}
                                                />
                                                <Avatar sx={{
                                                    width: 40, height: 40,
                                                    bgcolor: isSchoolExpanded ? COLORS.neutral.black : COLORS.neutral.gray100,
                                                    color: isSchoolExpanded ? COLORS.primary.main : COLORS.neutral.gray500,
                                                    transition: 'all 0.2s ease'
                                                }}>
                                                    <School sx={{ fontSize: 20 }} />
                                                </Avatar>
                                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                                    <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: COLORS.neutral.gray900 }}>
                                                        {school.nom}
                                                    </Typography>
                                                    <Typography sx={{ fontSize: '0.75rem', color: COLORS.neutral.gray500 }}>
                                                        {schoolGroups.length} groupe{schoolGroups.length > 1 ? 's' : ''}
                                                    </Typography>
                                                </Box>
                                                <IconButton
                                                    size="small"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleSchoolExpanded(school.id);
                                                    }}
                                                    sx={{ color: COLORS.neutral.gray400 }}
                                                >
                                                    {isSchoolExpanded ? <ExpandLess /> : <ExpandMore />}
                                                </IconButton>
                                            </Box>
                                        </Paper>

                                        {/* School Groups Collapse */}
                                        <Collapse in={isSchoolExpanded}>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pl: 3, pr: 0.5, py: 0.5 }}>
                                                {schoolGroups.map(group => {
                                                    const isSelected = selectedGroupIds.includes(group.id);
                                                    const isExpanded = expandedGroupId === group.id;
                                                    const adherentCount = group.adherents?.length || 0;
                                                    const phoneCount = group.adherents?.filter(a => a.phone && a.phone.trim() !== '').length || 0;

                                                    return (
                                                        <Paper
                                                            key={group.id}
                                                            elevation={0}
                                                            sx={{
                                                                border: `1.5px solid ${isSelected ? COLORS.primary.main : COLORS.neutral.gray200}`,
                                                                borderRadius: '14px',
                                                                overflow: 'hidden',
                                                                flexShrink: 0,
                                                                transition: 'all 0.2s ease',
                                                                bgcolor: isSelected ? 'rgba(212,175,55,0.04)' : COLORS.neutral.white,
                                                                '&:hover': { borderColor: COLORS.primary.main, boxShadow: '0 2px 12px rgba(212,175,55,0.12)' }
                                                            }}
                                                        >
                                                            <Box sx={{
                                                                display: 'flex', alignItems: 'center', px: 2, py: 1.5, gap: 1.5, cursor: 'pointer'
                                                            }}
                                                                onClick={() => toggleGroup(group.id)}
                                                            >
                                                                <Checkbox
                                                                    checked={isSelected}
                                                                    sx={{ p: 0.5, color: COLORS.primary.main, '&.Mui-checked': { color: COLORS.primary.main } }}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    onChange={() => toggleGroup(group.id)}
                                                                />
                                                                <Avatar sx={{
                                                                    width: 40, height: 40,
                                                                    bgcolor: isSelected ? COLORS.neutral.black : COLORS.neutral.gray100,
                                                                    color: isSelected ? COLORS.primary.main : COLORS.neutral.gray500,
                                                                    fontWeight: 800, fontSize: '0.85rem',
                                                                    transition: 'all 0.2s ease'
                                                                }}>
                                                                    <Group sx={{ fontSize: 20 }} />
                                                                </Avatar>
                                                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                                                    <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: COLORS.neutral.gray900 }}>
                                                                        {group.nom}
                                                                    </Typography>
                                                                    <Typography sx={{ fontSize: '0.75rem', color: COLORS.neutral.gray500 }}>
                                                                        {adherentCount} adhérent{adherentCount > 1 ? 's' : ''} • {phoneCount} avec tél.
                                                                    </Typography>
                                                                </Box>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setExpandedGroupId(isExpanded ? null : group.id);
                                                                    }}
                                                                    sx={{ color: COLORS.neutral.gray400 }}
                                                                >
                                                                    {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                                                </IconButton>
                                                            </Box>

                                                            <Collapse in={isExpanded}>
                                                                <Box sx={{
                                                                    px: 2, pb: 2, pt: 0.5,
                                                                    borderTop: `1px solid ${COLORS.neutral.gray100}`,
                                                                    maxHeight: 200, overflowY: 'auto'
                                                                }}>
                                                                    {(group.adherents || []).length === 0 ? (
                                                                        <Typography sx={{ fontSize: '0.8rem', color: COLORS.neutral.gray400, fontStyle: 'italic', py: 1 }}>
                                                                            Aucun adhérent dans ce groupe
                                                                        </Typography>
                                                                    ) : (
                                                                        (group.adherents || []).map(adherent => (
                                                                            <Box key={adherent.id} sx={{
                                                                                display: 'flex', alignItems: 'center', gap: 1.5,
                                                                                py: 0.8, borderBottom: `1px solid ${COLORS.neutral.gray50}`
                                                                            }}>
                                                                                <Avatar sx={{
                                                                                    width: 28, height: 28, fontSize: '0.65rem',
                                                                                    bgcolor: COLORS.primary.light, color: COLORS.primary.dark, fontWeight: 800
                                                                                }}>
                                                                                    {adherent.prenom?.charAt(0)}{adherent.nom?.charAt(0)}
                                                                                </Avatar>
                                                                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                                                                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: COLORS.neutral.gray800 }}>
                                                                                        {adherent.prenom} {adherent.nom}
                                                                                    </Typography>
                                                                                </Box>
                                                                                {adherent.phone ? (
                                                                                    <Chip
                                                                                        icon={<Phone sx={{ fontSize: 12 }} />}
                                                                                        label={adherent.phone}
                                                                                        size="small"
                                                                                        sx={{
                                                                                            height: 22, fontSize: '0.68rem',
                                                                                            bgcolor: `${COLORS.state.success}12`, color: COLORS.state.success,
                                                                                            fontWeight: 600, '& .MuiChip-icon': { color: COLORS.state.success }
                                                                                        }}
                                                                                    />
                                                                                ) : (
                                                                                    <Chip
                                                                                        label="Pas de tél."
                                                                                        size="small"
                                                                                        sx={{
                                                                                            height: 22, fontSize: '0.68rem',
                                                                                            bgcolor: `${COLORS.state.error}12`, color: COLORS.state.error,
                                                                                            fontWeight: 600
                                                                                        }}
                                                                                    />
                                                                                )}
                                                                            </Box>
                                                                        ))
                                                                    )}
                                                                </Box>
                                                            </Collapse>
                                                        </Paper>
                                                    );
                                                })}
                                            </Box>
                                        </Collapse>
                                    </Box>
                                );
                            })}
                        </Box>
                    )}
                </Box>

                {/* Right Panel: Message Composer */}
                <Box sx={{ width: { xs: '100%', md: 400 }, flexShrink: 0 }}>
                    <Paper elevation={0} sx={{
                        border: `1.5px solid ${COLORS.neutral.gray200}`, borderRadius: '16px',
                        p: 3, position: 'sticky', top: 20
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                            <Avatar sx={{ bgcolor: COLORS.neutral.black, width: 40, height: 40 }}>
                                <Sms sx={{ fontSize: 20, color: COLORS.primary.main }} />
                            </Avatar>
                            <Typography sx={{ fontWeight: 700, fontSize: '1rem', color: COLORS.neutral.gray900 }}>
                                Composer le message
                            </Typography>
                        </Box>

                        {/* Summary */}
                        <Box sx={{
                            mb: 3, p: 2, borderRadius: '12px',
                            bgcolor: COLORS.neutral.gray50,
                            border: `1px solid ${COLORS.neutral.gray100}`
                        }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography sx={{ fontSize: '0.8rem', color: COLORS.neutral.gray500 }}>Groupes sélectionnés</Typography>
                                <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: COLORS.primary.dark }}>
                                    {selectedGroupIds.length}
                                </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography sx={{ fontSize: '0.8rem', color: COLORS.neutral.gray500 }}>Destinataires (avec tél.)</Typography>
                                <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: COLORS.state.success }}>
                                    {selectedAdherents.length}
                                </Typography>
                            </Box>
                        </Box>

                        {/* Selected group names */}
                        {selectedGroupIds.length > 0 && (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                                {groups.filter(g => selectedGroupIds.includes(g.id)).map(g => (
                                    <Chip
                                        key={g.id}
                                        label={g.nom}
                                        size="small"
                                        onDelete={() => toggleGroup(g.id)}
                                        sx={{
                                            height: 24, fontSize: '0.7rem', fontWeight: 600,
                                            bgcolor: COLORS.neutral.black, color: COLORS.primary.main,
                                            '& .MuiChip-deleteIcon': { color: 'rgba(212,175,55,0.5)', '&:hover': { color: COLORS.primary.main } }
                                        }}
                                    />
                                ))}
                            </Box>
                        )}

                        {/* Adherents list per selected group */}
                        {selectedGroupIds.length > 0 && (
                            <Box sx={{
                                mb: 2, maxHeight: 220, overflowY: 'auto',
                                borderRadius: '12px',
                                border: `1px solid ${COLORS.neutral.gray200}`,
                                '&::-webkit-scrollbar': { width: 5 },
                                '&::-webkit-scrollbar-thumb': { bgcolor: COLORS.neutral.gray300, borderRadius: 10 }
                            }}>
                                {groups.filter(g => selectedGroupIds.includes(g.id)).map(g => (
                                    <Box key={g.id}>
                                        {/* Group header */}
                                        <Box sx={{
                                            px: 1.5, py: 0.8,
                                            bgcolor: COLORS.neutral.black,
                                            display: 'flex', alignItems: 'center', gap: 1,
                                            position: 'sticky', top: 0, zIndex: 1
                                        }}>
                                            <Group sx={{ fontSize: 14, color: COLORS.primary.main }} />
                                            <Typography sx={{
                                                fontSize: '0.72rem', fontWeight: 700,
                                                color: COLORS.primary.main, letterSpacing: '0.02em'
                                            }}>
                                                {g.nom}
                                            </Typography>
                                            <Typography sx={{
                                                fontSize: '0.65rem', color: COLORS.neutral.gray400, ml: 'auto'
                                            }}>
                                                {(g.adherents || []).filter(a => a.phone && a.phone.trim() !== '').length} tél.
                                            </Typography>
                                        </Box>
                                        {/* Adherents of this group */}
                                        {(g.adherents || []).length === 0 ? (
                                            <Typography sx={{
                                                fontSize: '0.72rem', color: COLORS.neutral.gray400,
                                                fontStyle: 'italic', px: 1.5, py: 1
                                            }}>
                                                Aucun adhérent
                                            </Typography>
                                        ) : (
                                            (g.adherents || []).map(adherent => (
                                                <Box key={`${g.id}-${adherent.id}`} sx={{
                                                    display: 'flex', alignItems: 'center', gap: 1,
                                                    px: 1.5, py: 0.6,
                                                    borderBottom: `1px solid ${COLORS.neutral.gray100}`,
                                                    '&:last-child': { borderBottom: 'none' },
                                                    '&:hover': { bgcolor: COLORS.neutral.gray50 }
                                                }}>
                                                    <Avatar sx={{
                                                        width: 24, height: 24, fontSize: '0.6rem',
                                                        bgcolor: COLORS.primary.light,
                                                        color: COLORS.primary.dark, fontWeight: 800
                                                    }}>
                                                        {adherent.prenom?.charAt(0)}{adherent.nom?.charAt(0)}
                                                    </Avatar>
                                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                                        <Typography sx={{
                                                            fontSize: '0.73rem', fontWeight: 600,
                                                            color: COLORS.neutral.gray800,
                                                            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                                        }}>
                                                            {adherent.prenom} {adherent.nom}
                                                        </Typography>
                                                    </Box>
                                                    {adherent.phone && adherent.phone.trim() !== '' ? (
                                                        <Box sx={{
                                                            display: 'flex', alignItems: 'center', gap: 0.3,
                                                            bgcolor: `${COLORS.state.success}12`,
                                                            px: 0.8, py: 0.2, borderRadius: '6px'
                                                        }}>
                                                            <Phone sx={{ fontSize: 10, color: COLORS.state.success }} />
                                                            <Typography sx={{
                                                                fontSize: '0.65rem', fontWeight: 600,
                                                                color: COLORS.state.success
                                                            }}>
                                                                {adherent.phone}
                                                            </Typography>
                                                        </Box>
                                                    ) : (
                                                        <Box sx={{
                                                            display: 'flex', alignItems: 'center',
                                                            bgcolor: `${COLORS.state.error}12`,
                                                            px: 0.8, py: 0.2, borderRadius: '6px'
                                                        }}>
                                                            <Typography sx={{
                                                                fontSize: '0.65rem', fontWeight: 600,
                                                                color: COLORS.state.error
                                                            }}>
                                                                Pas de tél.
                                                            </Typography>
                                                        </Box>
                                                    )}
                                                </Box>
                                            ))
                                        )}
                                    </Box>
                                ))}
                            </Box>
                        )}

                        {/* Message field */}
                        <TextField
                            fullWidth
                            multiline
                            rows={5}
                            variant="outlined"
                            placeholder="Tapez votre message ici..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            disabled={sending}
                            sx={{
                                mb: 1,
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '12px',
                                    '& fieldset': { borderColor: COLORS.neutral.gray200 },
                                    '&:hover fieldset': { borderColor: COLORS.primary.main },
                                    '&.Mui-focused fieldset': { borderColor: COLORS.primary.main, borderWidth: '2px' }
                                }
                            }}
                        />
                        <Typography sx={{
                            fontSize: '0.72rem', color: COLORS.neutral.gray400, textAlign: 'right', mb: 2
                        }}>
                            {message.length} caractère{message.length > 1 ? 's' : ''}
                        </Typography>

                        {/* Send button */}
                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            onClick={handleSend}
                            disabled={sending || selectedGroupIds.length === 0 || !message.trim()}
                            startIcon={sending ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : <Send />}
                            sx={{
                                bgcolor: COLORS.neutral.black,
                                color: COLORS.primary.main,
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                borderRadius: '12px',
                                py: 1.5,
                                border: `1.5px solid ${COLORS.primary.main}`,
                                textTransform: 'none',
                                '&:hover': { bgcolor: '#222', boxShadow: `0 4px 20px rgba(212,175,55,0.3)` },
                                '&.Mui-disabled': { bgcolor: COLORS.neutral.gray100, color: COLORS.neutral.gray400, border: `1.5px solid ${COLORS.neutral.gray200}` }
                            }}
                        >
                            {sending ? 'Envoi en cours...' : `Envoyer à ${selectedAdherents.length} adhérent${selectedAdherents.length > 1 ? 's' : ''}`}
                        </Button>

                        {/* Send Result */}
                        {sendResult && (
                            <Box sx={{ mt: 2 }}>
                                <Alert
                                    severity={sendResult.failed === 0 ? 'success' : 'warning'}
                                    sx={{ borderRadius: '10px', fontSize: '0.82rem' }}
                                >
                                    <strong>{sendResult.successful}</strong> SMS envoyé{sendResult.successful > 1 ? 's' : ''} avec succès
                                    {sendResult.failed > 0 && (
                                        <> • <strong>{sendResult.failed}</strong> échoué{sendResult.failed > 1 ? 's' : ''}</>
                                    )}
                                </Alert>
                            </Box>
                        )}
                    </Paper>
                </Box>
            </Box>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                    severity={snackbar.severity}
                    sx={{ borderRadius: '12px', fontWeight: 600 }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SmsGroupePage;
