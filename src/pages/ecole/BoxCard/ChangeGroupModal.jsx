import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    CircularProgress
} from '@mui/material';
import axios from 'axios';

const ChangeGroupModal = ({ 
    open, 
    onClose, 
    adherent, 
    onSuccess, 
    API_BASE_URL, 
    groupeId, 
    groupe, 
    showSnackbar 
}) => {
    const [ecoles, setEcoles] = useState([]);
    const [groupes, setGroupes] = useState([]);
    const [selectedEcole, setSelectedEcole] = useState('');
    const [selectedGroupe, setSelectedGroupe] = useState('');
    const [loadingEcoles, setLoadingEcoles] = useState(false);
    const [loadingGroupes, setLoadingGroupes] = useState(false);
    const [saving, setSaving] = useState(false);
    const token = localStorage.getItem('authToken');

    // Charger la liste des écoles
    const fetchEcoles = async () => {
        setLoadingEcoles(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/ecole` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
            setEcoles(response.data || []);
        } catch (error) {
            console.error("Erreur lors du chargement des écoles:", error);
            showSnackbar('Erreur lors du chargement des écoles', 'error');
        } finally {
            setLoadingEcoles(false);
        }
    };

    // Charger les groupes en fonction de l'école sélectionnée
    const fetchGroupes = async (ecoleId) => {
        if (!ecoleId) {
            setGroupes([]);
            return;
        }

        setLoadingGroupes(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/abnmts/groupes/ecole/${ecoleId}` , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
            setGroupes(response.data.data || []);
        } catch (error) {
            console.error("Erreur lors du chargement des groupes:", error);
            setGroupes([]);
            showSnackbar('Erreur lors du chargement des groupes', 'error');
        } finally {
            setLoadingGroupes(false);
        }
    };

    // Gérer le changement d'école
    const handleEcoleChange = (event) => {
        const ecoleId = event.target.value;
        setSelectedEcole(ecoleId);
        setSelectedGroupe('');
        
        if (ecoleId) {
            fetchGroupes(ecoleId);
        } else {
            setGroupes([]);
        }
    };

    // Gérer le changement de groupe
    const handleGroupeChange = (event) => {
        setSelectedGroupe(event.target.value);
    };

    // Sauvegarder le changement de groupe
    const handleSaveGroupChange = async () => {
        if (!adherent || !selectedEcole || !selectedGroupe) {
            showSnackbar('Veuillez sélectionner une école et un groupe', 'error');
            return;
        }

        setSaving(true);
        try {
            const updatedData = {
                nom: adherent.nom,
                prenom: adherent.prenom,
                cour_id: selectedEcole,
                groupe_id: selectedGroupe
            };

            await axios.put(`${API_BASE_URL}/adherents/${adherent.id}`, updatedData , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
            onSuccess();
        } catch (error) {
            console.error('Erreur lors de la modification du groupe:', error);
            showSnackbar('Erreur lors de la modification du groupe', 'error');
        } finally {
            setSaving(false);
        }
    };

    // Réinitialiser les états quand la modale s'ouvre
    useEffect(() => {
        if (open && adherent) {
            setSelectedEcole(adherent.ecole_id?.toString() || '');
            setSelectedGroupe(adherent.groupe_id?.toString() || '');
            fetchEcoles();
            
            if (adherent.ecole_id) {
                fetchGroupes(adherent.ecole_id);
            }
        }
    }, [open, adherent]);

    // Réinitialiser les états quand la modale se ferme
    useEffect(() => {
        if (!open) {
            setSelectedEcole('');
            setSelectedGroupe('');
            setEcoles([]);
            setGroupes([]);
        }
    }, [open]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                Changer le groupe de l'adhérent
            </DialogTitle>
            <DialogContent>
                <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <Typography variant="body1" gutterBottom>
                        Modifier le groupe pour : <strong>{adherent?.prenom} {adherent?.nom}</strong>
                    </Typography>
                    
                    <FormControl fullWidth>
                        <InputLabel id="ecole-select-label">École</InputLabel>
                        <Select
                            labelId="ecole-select-label"
                            value={selectedEcole}
                            label="École"
                            onChange={handleEcoleChange}
                            disabled={loadingEcoles}
                        >
                            <MenuItem value="">
                                <em>Sélectionner une école</em>
                            </MenuItem>
                            {ecoles.map((ecole) => (
                                <MenuItem key={ecole.id} value={ecole.id.toString()}>
                                    {ecole.nom}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth disabled={!selectedEcole || loadingGroupes}>
                        <InputLabel id="groupe-select-label">Groupe</InputLabel>
                        <Select
                            labelId="groupe-select-label"
                            value={selectedGroupe}
                            label="Groupe"
                            onChange={handleGroupeChange}
                        >
                            <MenuItem value="">
                                <em>Sélectionner un groupe</em>
                            </MenuItem>
                            {groupes.map((groupe) => (
                                <MenuItem key={groupe.id} value={groupe.id.toString()}>
                                    {groupe.nom}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={saving}>
                    Annuler
                </Button>
                <Button 
                    onClick={handleSaveGroupChange} 
                    variant="contained"
                    disabled={!selectedEcole || !selectedGroupe || saving}
                    startIcon={saving ? <CircularProgress size={20} /> : null}
                >
                    {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ChangeGroupModal;