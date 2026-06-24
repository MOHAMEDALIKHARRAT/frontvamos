import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
    Typography,
    Alert,
    CircularProgress,
    IconButton,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Tooltip,
    Chip
} from "@mui/material";
import {
    Close as CloseIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Add as AddIcon,
    Category as CategoryIcon,
    Save as SaveIcon,
    Cancel as CancelIcon
} from "@mui/icons-material";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const GestionTypeDepenses = ({ open, onClose }) => {
    const [types, setTypes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Form state
    const [nom, setNom] = useState("");
    const [description, setDescription] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);

    const getToken = () => localStorage.getItem('authToken');

    const fetchTypes = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/type-depenses`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            setTypes(response.data || []);
        } catch (err) {
            setError("Erreur lors du chargement des types de dépenses");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            fetchTypes();
            resetForm();
        }
    }, [open]);

    const resetForm = () => {
        setNom("");
        setDescription("");
        setEditingId(null);
        setError("");
        setSuccess("");
    };

    const handleSubmit = async () => {
        if (!nom.trim()) {
            setError("Le nom est requis");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            if (editingId) {
                await axios.put(`${API_BASE_URL}/type-depenses/${editingId}`, {
                    nom: nom.trim(),
                    description: description.trim() || null
                }, {
                    headers: { 'Authorization': `Bearer ${getToken()}` }
                });
                setSuccess("Type de dépense modifié avec succès");
            } else {
                await axios.post(`${API_BASE_URL}/type-depenses`, {
                    nom: nom.trim(),
                    description: description.trim() || null
                }, {
                    headers: { 'Authorization': `Bearer ${getToken()}` }
                });
                setSuccess("Type de dépense créé avec succès");
            }
            resetForm();
            fetchTypes();
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de l'enregistrement");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (type) => {
        setEditingId(type.id);
        setNom(type.nom);
        setDescription(type.description || "");
        setError("");
        setSuccess("");
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce type de dépense ?")) return;

        try {
            await axios.delete(`${API_BASE_URL}/type-depenses/${id}`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            setSuccess("Type de dépense supprimé avec succès");
            fetchTypes();
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de la suppression");
        }
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    border: '2px solid #000',
                    bgcolor: '#fff',
                    overflow: 'hidden'
                }
            }}
        >
            {/* Barre décorative */}
            <Box sx={{
                position: 'absolute',
                top: 0, left: 0, right: 0,
                height: 4,
                background: 'linear-gradient(90deg, #d4af37 0%, #000 100%)',
            }} />

            <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{
                            width: 50, height: 50, borderRadius: 2,
                            bgcolor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: '2px solid #d4af37'
                        }}>
                            <CategoryIcon sx={{ fontSize: 28, color: '#d4af37' }} />
                        </Box>
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: '800', color: '#000' }}>
                                Gérer les Types de Dépenses
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#666' }}>
                                Ajouter, modifier ou supprimer les catégories
                            </Typography>
                        </Box>
                    </Box>
                    <IconButton onClick={handleClose} sx={{
                        color: '#000',
                        '&:hover': { color: '#d4af37', bgcolor: 'rgba(212,175,55,0.1)' }
                    }}>
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <Divider sx={{ borderColor: 'rgba(0,0,0,0.1)', mx: 3 }} />

            <DialogContent sx={{ pt: 3 }}>
                {error && (
                    <Alert severity="error" sx={{
                        mb: 2, borderRadius: 2, bgcolor: '#000', color: '#fff',
                        border: '2px solid #d4af37',
                        '& .MuiAlert-icon': { color: '#d4af37' }
                    }} onClose={() => setError("")}>
                        {error}
                    </Alert>
                )}
                {success && (
                    <Alert severity="success" sx={{
                        mb: 2, borderRadius: 2, bgcolor: '#d4af37', color: '#000',
                        border: '2px solid #000',
                        '& .MuiAlert-icon': { color: '#000' }
                    }} onClose={() => setSuccess("")}>
                        {success}
                    </Alert>
                )}

                {/* Formulaire d'ajout / modification */}
                <Paper sx={{
                    p: 2.5, mb: 3, borderRadius: 2,
                    border: editingId ? '2px solid #d4af37' : '2px solid #e0e0e0',
                    bgcolor: editingId ? 'rgba(212,175,55,0.05)' : '#fafafa',
                    transition: 'all 0.3s'
                }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: '700', mb: 2, color: '#000', display: 'flex', alignItems: 'center', gap: 1 }}>
                        {editingId ? <EditIcon sx={{ fontSize: 20, color: '#d4af37' }} /> : <AddIcon sx={{ fontSize: 20, color: '#d4af37' }} />}
                        {editingId ? "Modifier le type" : "Ajouter un nouveau type"}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
                        <TextField
                            label="Nom *"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            size="small"
                            sx={{
                                flex: 1, minWidth: 200,
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: '#000' },
                                    '&:hover fieldset': { borderColor: '#d4af37' },
                                    '&.Mui-focused fieldset': { borderColor: '#d4af37' }
                                }
                            }}
                            placeholder="Ex: Fournitures, Loyer..."
                        />
                        <TextField
                            label="Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            size="small"
                            sx={{
                                flex: 2, minWidth: 250,
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    '& fieldset': { borderColor: '#000' },
                                    '&:hover fieldset': { borderColor: '#d4af37' },
                                    '&.Mui-focused fieldset': { borderColor: '#d4af37' }
                                }
                            }}
                            placeholder="Description optionnelle..."
                        />
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button
                                variant="contained"
                                onClick={handleSubmit}
                                disabled={saving || !nom.trim()}
                                startIcon={saving ? <CircularProgress size={18} /> : <SaveIcon />}
                                sx={{
                                    borderRadius: 2, bgcolor: '#d4af37', color: '#000',
                                    fontWeight: '700', border: '2px solid #000',
                                    '&:hover': { bgcolor: '#b8941f', transform: 'translateY(-1px)' },
                                    '&:disabled': { bgcolor: '#e0e0e0', color: '#999', borderColor: '#ccc' },
                                    transition: 'all 0.3s', minWidth: 120
                                }}
                            >
                                {editingId ? "Modifier" : "Ajouter"}
                            </Button>
                            {editingId && (
                                <Button
                                    variant="outlined"
                                    onClick={handleCancelEdit}
                                    startIcon={<CancelIcon />}
                                    sx={{
                                        borderRadius: 2, borderColor: '#000', color: '#000',
                                        '&:hover': { borderColor: '#333', bgcolor: 'rgba(0,0,0,0.05)' }
                                    }}
                                >
                                    Annuler
                                </Button>
                            )}
                        </Box>
                    </Box>
                </Paper>

                {/* Table des types */}
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress sx={{ color: '#d4af37' }} />
                    </Box>
                ) : types.length === 0 ? (
                    <Box sx={{
                        textAlign: 'center', py: 6,
                        border: '2px dashed #e0e0e0', borderRadius: 2
                    }}>
                        <CategoryIcon sx={{ fontSize: 48, color: '#ccc', mb: 1 }} />
                        <Typography variant="body1" sx={{ color: '#999' }}>
                            Aucun type de dépense défini
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#bbb' }}>
                            Commencez par ajouter un type ci-dessus
                        </Typography>
                    </Box>
                ) : (
                    <TableContainer component={Paper} sx={{
                        borderRadius: 2, border: '2px solid #000',
                        '& .MuiTableCell-head': {
                            bgcolor: '#000', color: '#d4af37', fontWeight: '700',
                            fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em'
                        }
                    }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Nom</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell align="center" sx={{ width: 120 }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {types.map((type) => (
                                    <TableRow key={type.id} sx={{
                                        '&:hover': { bgcolor: 'rgba(212,175,55,0.06)' },
                                        transition: 'background-color 0.2s'
                                    }}>
                                        <TableCell>
                                            <Chip
                                                label={type.nom}
                                                size="small"
                                                sx={{
                                                    bgcolor: '#f5e6b3', color: '#000',
                                                    fontWeight: '600', border: '1px solid #d4af37'
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ color: '#666', fontSize: '0.875rem' }}>
                                            {type.description || "—"}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="Modifier">
                                                <IconButton size="small" onClick={() => handleEdit(type)} sx={{
                                                    color: '#d4af37', '&:hover': { bgcolor: 'rgba(212,175,55,0.1)' }
                                                }}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Supprimer">
                                                <IconButton size="small" onClick={() => handleDelete(type.id)} sx={{
                                                    color: '#c62828', '&:hover': { bgcolor: 'rgba(198,40,40,0.1)' }
                                                }}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>

            <DialogActions sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.02)' }}>
                <Button
                    onClick={handleClose}
                    variant="outlined"
                    sx={{
                        borderRadius: 2, borderColor: '#000', color: '#000',
                        fontWeight: '600', px: 4, py: 1.2,
                        '&:hover': { borderColor: '#333', bgcolor: 'rgba(0,0,0,0.05)' }
                    }}
                >
                    Fermer
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default GestionTypeDepenses;
