import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  ReceiptLong as ReceiptLongIcon,
  TrendingDown as TrendingDownIcon,
  Settings as SettingsIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import GestionDepenses from './GestionDepenses';
import GestionTypeDepenses from './GestionTypeDepenses';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const moneyFormatter = new Intl.NumberFormat('fr-FR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('fr-FR');
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fr-FR');
};

const DepensesPage = () => {
  const token = localStorage.getItem('authToken');
  const [depenses, setDepenses] = useState([]);
  const [totalDepenses, setTotalDepenses] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDepensesDialog, setOpenDepensesDialog] = useState(false);
  const [openTypeDepensesDialog, setOpenTypeDepensesDialog] = useState(false);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const isAdmin = localStorage.getItem('userRole') === 'admin';

  const fetchDepenses = async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      const [depensesResponse, totalResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/depenses`, {
          params,
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_BASE_URL}/depenses/total`, {
          params,
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setDepenses(depensesResponse.data || []);
      setTotalDepenses(totalResponse.data?.total_depenses || 0);
    } catch (fetchError) {
      console.error('Erreur lors du chargement des dépenses:', fetchError);
      setError("Impossible de charger la liste des dépenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepenses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate]);

  const filteredDepenses = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return depenses;

    return depenses.filter((depense) => {
      const description = (depense.description || '').toLowerCase();
      const typeName = (depense.type_depense_nom || '').toLowerCase();
      const montant = String(depense.montant ?? '').toLowerCase();
      const date = String(depense.created_at ?? '').toLowerCase();
      return (
        description.includes(needle) ||
        typeName.includes(needle) ||
        montant.includes(needle) ||
        date.includes(needle)
      );
    });
  }, [depenses, search]);

  const handleDepenseAdded = () => {
    setOpenDepensesDialog(false);
    fetchDepenses();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Confirmez-vous la suppression de cette dépense ?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/depenses/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDepenses();
    } catch (err) {
      console.error('Erreur suppression dépense', err);
      setError("Impossible de supprimer la dépense.");
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, bgcolor: '#f5f3ea', minHeight: '100%' }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          borderRadius: 4,
          border: '1px solid rgba(0,0,0,0.08)',
          bgcolor: '#fffdf8',
          mb: 3,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', md: 'center' }}
          spacing={2}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: '#000', color: '#d4af37' }}>
              <ReceiptLongIcon />
            </Avatar>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 800, color: '#111' }}>
                Dépenses
              </Typography>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Consultez l’historique des dépenses et ajoutez-en une nouvelle.
              </Typography>
            </Box>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignSelf: { xs: 'stretch', md: 'center' } }}>
            {isAdmin && (
              <Button
                onClick={() => setOpenTypeDepensesDialog(true)}
                variant="outlined"
                startIcon={<SettingsIcon />}
                sx={{
                  borderColor: '#000',
                  color: '#000',
                  fontWeight: 700,
                  borderRadius: 2.5,
                  px: 2.5,
                  '&:hover': {
                    borderColor: '#d4af37',
                    bgcolor: 'rgba(212,175,55,0.1)',
                    color: '#d4af37',
                  },
                }}
              >
                Gérer les Types de Dépenses
              </Button>
            )}

            <Button
              onClick={() => setOpenDepensesDialog(true)}
              variant="contained"
              startIcon={<AddIcon />}
              sx={{
                bgcolor: '#d4af37',
                color: '#000',
                fontWeight: 700,
                border: '2px solid #000',
                borderRadius: 2.5,
                px: 3,
                '&:hover': {
                  bgcolor: '#b8941f',
                },
              }}
            >
              Ajouter dépense
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            p: 2.5,
            borderRadius: 3,
            border: '1px solid rgba(0,0,0,0.08)',
            bgcolor: '#fff',
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: 'rgba(212,175,55,0.16)', color: '#000' }}>
              <TrendingDownIcon />
            </Avatar>
            <Box>
              <Typography variant="body2" sx={{ color: '#666' }}>
                Total des dépenses
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#111' }}>
                {moneyFormatter.format(totalDepenses)} dt
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            flex: 1,
            p: 2.5,
            borderRadius: 3,
            border: '1px solid rgba(0,0,0,0.08)',
            bgcolor: '#fff',
          }}
        >
          <Typography variant="body2" sx={{ color: '#666' }}>
            Nombre de dépenses affichées
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#111' }}>
            {filteredDepenses.length}
          </Typography>
        </Paper>
      </Stack>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 4,
          border: '1px solid rgba(0,0,0,0.08)',
          bgcolor: '#fff',
          mb: 3,
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            label="Recherche"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: '#d4af37' }} />,
            }}
          />
          <TextField
            label="Du"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Au"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="outlined"
            onClick={() => {
              setSearch('');
              setStartDate('');
              setEndDate('');
            }}
            sx={{ minWidth: 140 }}
          >
            Réinitialiser
          </Button>
          <Button
            variant="contained"
            startIcon={<RefreshIcon />}
            onClick={fetchDepenses}
            sx={{
              minWidth: 140,
              bgcolor: '#111',
              color: '#d4af37',
              '&:hover': { bgcolor: '#000' },
            }}
          >
            Actualiser
          </Button>
        </Stack>
      </Paper>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          overflow: 'hidden',
          border: '1px solid rgba(0,0,0,0.08)',
          bgcolor: '#fff',
        }}
      >
        <Box sx={{ px: 3, py: 2.5, borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#111' }}>
            Historique des dépenses
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
            <CircularProgress sx={{ color: '#d4af37' }} />
          </Box>
        ) : filteredDepenses.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <Typography variant="body1" sx={{ color: '#666', mb: 2 }}>
              Aucune dépense trouvée.
            </Typography>
            <Button
              onClick={() => setOpenDepensesDialog(true)}
              variant="contained"
              sx={{ bgcolor: '#d4af37', color: '#000', '&:hover': { bgcolor: '#b8941f' } }}
            >
              Ajouter une dépense
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: '#faf8ef' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Montant</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 700, width: 120 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredDepenses.map((depense) => (
                  <TableRow key={depense.id} hover>
                    <TableCell>{formatDate(depense.created_at)}</TableCell>
                    <TableCell>
                      <Chip
                        label={`${moneyFormatter.format(depense.montant || 0)} dt`}
                        sx={{ bgcolor: 'rgba(212,175,55,0.14)', fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>{depense.type_depense_nom || 'Général'}</TableCell>
                    <TableCell>{depense.description || '—'}</TableCell>
                    <TableCell>
                      <Tooltip title="Supprimer">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(depense.id)}
                          sx={{ color: '#f44336' }}
                        >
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
      </Paper>

      <GestionDepenses
        open={openDepensesDialog}
        onClose={() => setOpenDepensesDialog(false)}
        onDepenseAdded={handleDepenseAdded}
      />

      <GestionTypeDepenses
        open={openTypeDepensesDialog}
        onClose={() => setOpenTypeDepensesDialog(false)}
      />
    </Box>
  );
};

export default DepensesPage;