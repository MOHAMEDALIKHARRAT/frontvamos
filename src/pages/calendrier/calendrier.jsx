import { useParams } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Paper,
  useTheme,
  useMediaQuery,
  Button,
  Stack,
  Tooltip
} from "@mui/material";
import {
  Add as AddIcon,
  ChevronLeft,
  ChevronRight,
  Sync as SyncIcon
} from "@mui/icons-material";
import axios from 'axios';
import ReservationModal from './ReservationModal';
import ReservationReceipt from './ReservationReceipt';
import { useSnackbar } from '../../hooks/useSnackbar';

// Get week days with full dates
const getWeekDays = (startDate) => {
  const days = [];
  const date = new Date(startDate);

  date.setDate(date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1));

  for (let i = 0; i < 7; i++) {
    const dayDate = new Date(date);
    dayDate.setDate(date.getDate() + i);

    const dayName = dayDate.toLocaleDateString('fr-FR', { weekday: 'long' });
    const formattedDate = dayDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    days.push({
      fullDate: dayDate,
      dayName: dayName.charAt(0).toUpperCase() + dayName.slice(1),
      formattedDate: `${dayName} ${formattedDate}`,
      shortDate: formattedDate
    });
  }

  return days;
};

export default function CalendarPage() {
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('authToken');
  const isAdmin = localStorage.getItem('userRole') === 'admin';
  const params = useParams();
  const { id, nombreTerrains, duree_seance, nombre_seances, date_ouverture, date_fermeture, prix } = params;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { showSnackbar } = useSnackbar();

  const prevParamsRef = useRef(params);

  const [reservations, setReservations] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  const [currentTerrains, setCurrentTerrains] = useState([]);
  const [currentCreneaux, setCurrentCreneaux] = useState([]);
  const [currentPrix, setCurrentPrix] = useState(0);
  const [periodes, setPeriodes] = useState([]);
  const [rawCreneaux, setRawCreneaux] = useState([]);

  const prixInitial = prix ? parseFloat(prix) : 0;

  const [currentReservation, setCurrentReservation] = useState({
    idEmplacement: parseInt(id),
    terrain: "",
    jour: "",
    creneau: "",
    client: "",
    telephone: "",
    remarque: "",
    statut: "réservé",
    type: "passager",
    dateDeReservation: "",
    avance: 0,
    prixTotal: prixInitial,
    emplacement: "",
    sportId: 1
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
    return monday;
  });
  const [blink, setBlink] = useState(false);

  const calendarRef = useRef();
  const [emplacement, setEmplacement] = useState(null);
  const [loadingEmplacement, setLoadingEmplacement] = useState(false);

  const weekDays = getWeekDays(currentWeek);
  const weekRange = `${weekDays[0].shortDate} - ${weekDays[6].shortDate}`;

  const handleSync = async () => {
    try {
      if (!weekRange || !id) {
        setSyncMessage({ text: "Données manquantes pour la synchronisation", type: "error" });
        return;
      }

      setIsSyncing(true);
      setSyncMessage({ text: "Synchronisation en cours...", type: "info" });

      const requestBody = {
        weekRange: weekRange,
        idEmplacement: parseInt(id),
        terrain: currentReservation.terrain,
        sportId: currentReservation.sportId,
        type: "passager",
        statut: "réservé",
      };

      const response = await axios.post(`${API_BASE_URL}/api/reservation/synchronization`, requestBody, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      await fetchReservations();

      setSyncMessage({
        text: "✅ Synchronisation terminée avec succès",
        type: "success"
      });

      setTimeout(() => {
        setSyncMessage(null);
      }, 5000);

    } catch (error) {
      console.error("Erreur lors de la synchronisation:", error);
      setSyncMessage({
        text: `❌ Erreur lors de la synchronisation: ${error.message}`,
        type: "error"
      });

      setTimeout(() => {
        setSyncMessage(null);
      }, 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  const generateTimeSlots = () => {
    const slots = [];
    let currentTime = new Date(date_ouverture);
    const duration = parseInt(duree_seance);
    const totalSlots = parseInt(nombre_seances);

    const formatTime = (date) => {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}h${minutes}`;
    };

    for (let i = 0; i < totalSlots; i++) {
      const startTime = new Date(currentTime);
      const endTime = new Date(currentTime);
      endTime.setMinutes(endTime.getMinutes() + duration);

      slots.push(`${formatTime(startTime)}-${formatTime(endTime)}`);
      currentTime = endTime;
    }

    return slots;
  };

  const fetchEmplacementDetails = async () => {
    setLoadingEmplacement(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/emplacements/with-creneaux/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des détails de l\'emplacement');
      }

      const data = await response.json();
      console.log("Emplacement avec créneaux:", data);

      // Fetch periodes
      try {
        const periodesRes = await fetch(`${API_BASE_URL}/api/periodes`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (periodesRes.ok) {
          const periodesData = await periodesRes.json();
          setPeriodes(periodesData);
        }
      } catch (err) {
        console.error('Erreur chargement périodes:', err);
      }

      let sportId = 1;
      if (data.nom.toLowerCase().includes('tennis')) {
        sportId = 3;
      } else if (data.nom.toLowerCase().includes('football')) {
        sportId = 2;
      }

      const emplacementData = {
        ...data,
        sportId: sportId
      };

      setEmplacement(emplacementData);

      // Store raw creneaux for period-based filtering
      setRawCreneaux(data.creneaux || []);

      // Générer les créneaux depuis les données API (fallback: all creneaux)
      if (data.creneaux && data.creneaux.length > 0) {
        const formatTimeFromAPI = (timeStr) => {
          const [hours, minutes] = timeStr.split(':');
          return `${hours}h${minutes}`;
        };

        const creneauxFormatted = data.creneaux.map(c => 
          `${formatTimeFromAPI(c.heure_debut)}-${formatTimeFromAPI(c.heure_fin)}`
        );
        setCurrentCreneaux(creneauxFormatted);
      }

      // Générer les terrains depuis les données API
      if (data.nombre_terrains) {
        const terrains = ["Heure"];
        for (let i = 1; i <= data.nombre_terrains; i++) {
          terrains.push(`T${i}`);
        }
        setCurrentTerrains(terrains);
      }

      setCurrentPrix(parseFloat(data.tarif_seance) || prixInitial);

      setCurrentReservation(prev => ({
        ...prev,
        emplacement: data.nom || "",
        sportId: sportId,
        prixTotal: data.tarif_seance || prixInitial
      }));

      // Charger les réservations après avoir les détails
      fetchReservations();

    } catch (err) {
      console.error('Erreur lors du chargement de l\'emplacement:', err);
    } finally {
      setLoadingEmplacement(false);
    }
  };

  // Helper: find the most specific active period for a given date
  const getActivePeriodeForDate = (date) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const activePeriodes = periodes.filter(p => {
      if (p.status !== 'active') return false;
      const start = new Date(p.date_debut); start.setHours(0, 0, 0, 0);
      const end = new Date(p.date_fin); end.setHours(23, 59, 59, 999);
      return targetDate >= start && targetDate <= end;
    });
    if (activePeriodes.length === 0) return null;
    // Most specific = shortest date range
    activePeriodes.sort((a, b) => (new Date(a.date_fin) - new Date(a.date_debut)) - (new Date(b.date_fin) - new Date(b.date_debut)));
    return activePeriodes[0];
  };

  // Helper: get creneaux for a specific day based on active period
  const formatTimeFromAPI = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    return `${hours}h${minutes}`;
  };

  const getCreneauxForDay = (dayDate) => {
    const daysOfWeekMapping = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    const dayNameFrench = daysOfWeekMapping[dayDate.getDay()];

    if (!rawCreneaux || rawCreneaux.length === 0) return currentCreneaux.map(str => ({ str, tarif: null }));
    const activePeriode = getActivePeriodeForDate(dayDate);
    let dayCreneaux = [];
    if (activePeriode) {
      dayCreneaux = rawCreneaux.filter(c => c.periode_id === activePeriode.id && c.jour_semaine === dayNameFrench);
    }
    // Fallback: creneaux without period
    if (dayCreneaux.length === 0) {
      dayCreneaux = rawCreneaux.filter(c => !c.periode_id && c.jour_semaine === dayNameFrench);
    }
    // Fallback: all creneaux (deduplicated by time)
    if (dayCreneaux.length === 0) {
      const seen = new Set();
      dayCreneaux = rawCreneaux.filter(c => {
        if (c.jour_semaine !== dayNameFrench) return false;
        const key = `${c.heure_debut}-${c.heure_fin}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    return dayCreneaux.map(c => ({
      str: `${formatTimeFromAPI(c.heure_debut)}-${formatTimeFromAPI(c.heure_fin)}`,
      tarif: c.tarif_seance != null ? parseFloat(c.tarif_seance) : null,
      raw: c
    }));
  };

  useEffect(() => {
    if (id) {
      fetchEmplacementDetails();
    }
  }, [id]);

  useEffect(() => {
    const hasParamsChanged =
      prevParamsRef.current.nombreTerrains !== nombreTerrains ||
      prevParamsRef.current.duree_seance !== duree_seance ||
      prevParamsRef.current.nombre_seances !== nombre_seances ||
      prevParamsRef.current.date_ouverture !== date_ouverture ||
      prevParamsRef.current.prix !== prix;

    if (hasParamsChanged) {
      const newTerrains = ["Heure"];
      const nbTerrains = parseInt(nombreTerrains);
      for (let i = 1; i <= nbTerrains; i++) {
        newTerrains.push(`T${i}`);
      }
      setCurrentTerrains(newTerrains);

      const newCreneaux = generateTimeSlots();
      setCurrentCreneaux(newCreneaux);

      setCurrentPrix(prixInitial);

      setCurrentReservation(prev => ({
        ...prev,
        idEmplacement: parseInt(id),
        prixTotal: prixInitial
      }));

      fetchReservations();

      prevParamsRef.current = params;
    }
  }, [params, nombreTerrains, duree_seance, nombre_seances, date_ouverture, prix, prixInitial, id]);

  useEffect(() => {
    const initialTerrains = ["Heure"];
    const nbTerrains = parseInt(nombreTerrains);
    for (let i = 1; i <= nbTerrains; i++) {
      initialTerrains.push(`T${i}`);
    }
    setCurrentTerrains(initialTerrains);

    const initialCreneaux = generateTimeSlots();
    setCurrentCreneaux(initialCreneaux);

    setCurrentPrix(prixInitial);

    fetchReservations();

    prevParamsRef.current = params;
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(prev => !prev);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const restAPayer = currentReservation.prixTotal - currentReservation.avance;

  const isToday = (dayDate) => {
    const today = new Date();
    return (
      dayDate.getDate() === today.getDate() &&
      dayDate.getMonth() === today.getMonth() &&
      dayDate.getFullYear() === today.getFullYear()
    );
  };

  const isFutureDate = (dayDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dayDate > today;
  };

  const isCurrentTimeSlot = (dayDate, creneau) => {
    const now = new Date();
    const today = new Date();

    if (!isToday(dayDate)) return false;

    const [startTime, endTime] = creneau.split('-');
    const [startHour, startMinute] = startTime.split('h').map(Number);
    const [endHour, endMinute] = endTime.split('h').map(Number);

    const slotStart = new Date(today);
    slotStart.setHours(startHour, startMinute, 0, 0);

    const slotEnd = new Date(today);
    slotEnd.setHours(endHour, endMinute, 0, 0);

    return now >= slotStart && now <= slotEnd;
  };

  const fetchReservations = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/reservation/res?idEmplacement=${parseInt(id)}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Erreur lors du chargement des réservations');
      const data = await response.json();
      setReservations(data.filter(res => res.idEmplacement === parseInt(id)));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  const getReservation = (terrain, day, creneau) => {
    return reservations.find(
      (res) =>
        res.terrain === terrain &&
        res.jour === day.formattedDate &&
        res.creneau === creneau &&
        res.idEmplacement === parseInt(id)
    );
  };

  const handleReservationClick = (terrain, day, creneau, customTarif) => {
    const existingReservation = getReservation(terrain, day, creneau);

    if (existingReservation?.type === "groupe") return;

    const resolvedPrix = customTarif != null ? customTarif : currentPrix;

    if (existingReservation) {
      setCurrentReservation({
        ...existingReservation,
        telephone: existingReservation.telephone || "",
        remarque: existingReservation.remarque || "",
        avance: existingReservation.avance || 0,
        prixTotal: existingReservation.prixTotal || resolvedPrix,
        emplacement: emplacement?.nom || existingReservation.emplacement || "",
        sportId: emplacement?.sportId || existingReservation.sportId || 1
      });
    } else {
      setCurrentReservation({
        idEmplacement: parseInt(id),
        terrain,
        jour: day.formattedDate,
        creneau,
        client: "",
        telephone: "",
        remarque: "",
        statut: "réservé",
        type: "passager",
        dateDeReservation: "",
        avance: 0,
        prixTotal: resolvedPrix,
        emplacement: emplacement?.nom || "",
        sportId: emplacement?.sportId || 1
      });
    }
    setModalOpen(true);
  };

  const handleSaveReservation = async (reservationData) => {
    try {
      const isExisting = reservations.some(res =>
        res.terrain === reservationData.terrain &&
        res.jour === reservationData.jour &&
        res.creneau === reservationData.creneau &&
        res.idEmplacement === parseInt(id)
      );

      let savedReservation;

      if (isExisting) {
        const response = await fetch(
          `${API_BASE_URL}/api/reservation/res/${reservationData.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              ...reservationData,
              emplacement: emplacement?.nom || reservationData.emplacement || "",
              sportId: emplacement?.sportId || reservationData.sportId || 1
            })
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Erreur lors de la mise à jour');
        }

        savedReservation = await response.json();
      } else {
        if (!reservationData.client || reservationData.client.trim() === "") {
          throw new Error('Le nom du client est obligatoire');
        }

        const convertirDateDeReservation = (reservation) => {
          try {
            const dateMatch = reservation.jour.match(/\d{2}\/\d{2}\/\d{4}/);
            const heureFinMatch = reservation.creneau.match(/-(\d{2})h(\d{2})/);

            if (dateMatch && heureFinMatch) {
              const [jour, mois, annee] = dateMatch[0].split('/');
              const heures = heureFinMatch[1];
              const minutes = heureFinMatch[2];
              return `${annee}-${mois}-${jour}T${heures}:${minutes}:00`;
            }
          } catch (error) {
            console.error('Erreur de conversion de date:', error);
          }
          return new Date().toISOString().split('.')[0];
        };

        const reservationToSend = {
          ...reservationData,
          emplacement: emplacement?.nom || "",
          sportId: emplacement?.sportId || 1,
          dateDeReservation: reservationData.dateDeReservation ||
            convertirDateDeReservation(reservationData)
        };

        const response = await fetch(`${API_BASE_URL}/api/reservation/resNew`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(reservationToSend)
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.error === 'CLIENT_REQUIRED' || errorData.message.includes('client')) {
            throw new Error('Le nom du client est obligatoire pour créer une réservation');
          }
          throw new Error(errorData.message || 'Erreur lors de la création');
        }

        savedReservation = await response.json();
      }

      if (savedReservation.vamosReservation) {
        if (savedReservation.vamosReservation.success) {
          showSnackbar('✅ Réservation créée et synchronisée avec VAMOS', 'success');
        } else {
          showSnackbar('✅ Réservation créée localement (erreur VAMOS)', 'warning');
        }
      } else {
        showSnackbar('✅ Réservation créée localement', 'success');
      }

      if (!reservationData.withPayment) {
        setModalOpen(false);
      }

      await fetchReservations();
      setError(null);

      return savedReservation;

    } catch (err) {
      setError(err.message);
      console.error('Erreur détaillée:', err);
      throw err;
    }
  };

  const handleModificationReservation = async (reservationData) => {
    try {
      const isExisting = reservations.some(res =>
        res.terrain === reservationData.terrain &&
        res.jour === reservationData.jour &&
        res.creneau === reservationData.creneau &&
        res.idEmplacement === parseInt(id)
      );

      let savedReservation;

      if (isExisting) {
        const response = await fetch(
          `${API_BASE_URL}/api/reservation/res/${reservationData.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(reservationData)
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Erreur lors de la mise à jour');
        }

        savedReservation = await response.json();
      } else {
        const response = await fetch(`${API_BASE_URL}/api/reservation/resNew`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(reservationData)
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Erreur lors de la création');
        }

        savedReservation = await response.json();
      }

      setModalOpen(false);
      await fetchReservations();
      setError(null);

      setCurrentReceipt(savedReservation);
      setReceiptOpen(true);

      return savedReservation;

    } catch (err) {
      setError(err.message);
      console.error('Erreur:', err);
      throw err;
    }
  };

  const handleCancelReservation = async (reservationId) => {
    try {
      const dateDeReservation = currentReservation.dateDeReservation;
      const terrain = currentReservation.terrain;
      const sportId = currentReservation.sportId;

      let url = `${API_BASE_URL}/api/reservation/res/${reservationId}?idEmplacement=${parseInt(id)}&sportId=${sportId}&dateDeReservation=${dateDeReservation}&terrain=${terrain}`;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'annulation');
      }

      const result = await response.json();

      await fetchReservations();
      setModalOpen(false);
      setError(null);

      const message = 'Réservation annulée avec succès' +
        (result.vamosLiberation?.success ?
          ' (et synchronisée avec VAMOS)' :
          result.vamosLiberation ?
            ' (mais erreur VAMOS)' :
            '');
      showSnackbar(message, 'success');

    } catch (err) {
      setError(err.message);
      console.error('Erreur:', err);
    }
  };

  const handlePrevWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() - 7);
    setCurrentWeek(newWeek);
  };

  const handleNextWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() + 7);
    setCurrentWeek(newWeek);
  };

  if (loading) return (
    <Box display="flex" justifyContent="center" p={4}>
      <CircularProgress />
    </Box>
  );

  if (error) return (
    <Box p={2}>
      <Alert severity="error">{error}</Alert>
    </Box>
  );

  return (
    <Box sx={{
      p: { xs: 1, sm: 2, md: 0 },
      marginLeft: { xs: 0, md: "0px" },
      width: '100%',
      overflowX: 'hidden',
      height: 'calc(100vh - 20px)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {isRefreshing && (
        <Box
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bgcolor: '#d4af37',
            color: 'white',
            p: 1,
            textAlign: 'center',
            zIndex: 9999,
          }}
        >
          Mise à jour des données...
        </Box>
      )}

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          mb: 3,
          mt: 3,
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 2, sm: 0 },
          flexShrink: 0
        }}
      >
        <IconButton onClick={handlePrevWeek} sx={{ color: '#d4af37' }}>
          <ChevronLeft />
        </IconButton>

        <Typography
          variant="h6"
          component="div"
          sx={{
            mx: 2,
            textAlign: 'center',
            fontSize: { xs: '1rem', sm: '1.25rem' }
          }}
        >
          {weekRange} - {nombreTerrains} terrain{parseInt(nombreTerrains) > 1 ? 's' : ''}
        </Typography>

        <IconButton onClick={handleNextWeek} sx={{ color: '#d4af37' }}>
          <ChevronRight />
        </IconButton>

        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          spacing={2}
          sx={{ flexShrink: 0 }}
        >
          <Button
            variant="contained"
            startIcon={<SyncIcon />}
            onClick={handleSync}
            disabled={isSyncing}
            sx={{
              bgcolor: '#1976d2',
              '&:hover': {
                bgcolor: '#1565c0',
              },
              minWidth: '200px'
            }}
          >
            {isSyncing ? 'Synchronisation...' : 'Synchroniser avec VAMOS'}
          </Button>

          {syncMessage && (
            <Alert
              severity={syncMessage.type}
              sx={{
                py: 0.5,
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {syncMessage.text}
            </Alert>
          )}
        </Stack>
      </Box>

      <Paper
        ref={calendarRef}
        sx={{
          flex: 1,
          overflowX: 'auto',
          overflowY: 'auto',
          paddingLeft: { xs: 1, sm: 2 },
          paddingRight: { xs: 1, sm: 2 },
          mb: 3,
          width: '100%',
          minHeight: '500px',
          '&::-webkit-scrollbar': {
            height: '8px',
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#d4af37',
            borderRadius: '4px',
            '&:hover': {
              background: '#b8941f',
            }
          },

        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 1,
            minWidth: isMobile ? '800px' : 'auto',
            width: isMobile ? '800px' : '100%',
          }}
        >
          {weekDays.map((day) => {
            let dayType = 'past';
            if (isToday(day.fullDate)) {
              dayType = 'today';
            } else if (isFutureDate(day.fullDate)) {
              dayType = 'future';
            }

            return (
              <Paper
                key={day.formattedDate}
                elevation={2}
                sx={{
                  minWidth: '200px',
                  maxWidth: '225px',
                  backgroundColor: !isToday(day.fullDate) ? '#f5f5f5' : 'background.paper',
                  display: 'flex',
                  flexDirection: 'column',
                  height: 'auto',

                }}
              >
                {/* En-tête de date fixe */}
                <Box
                  sx={{
                    bgcolor: isToday(day.fullDate) ? '#808080' : (dayType === 'future' ? '#d4af37' : '#000000'),
                    color: '#ffffff',
                    p: 1,
                    textAlign: 'center',
                    borderRadius: '4px 4px 0 0',
                    width: '100%',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    {day.dayName} {day.shortDate}
                  </Typography>
                </Box>

                {/* Contenu scrollable */}
                <Box sx={{
                  p: 0,
                }}>
                  {/* En-tête des terrains - sticky */}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${parseInt(nombreTerrains)}, 1fr)`,
                      gap: 0,
                      mb: 0,
                      position: 'sticky',
                      top: '44px',
                      backgroundColor: !isToday(day.fullDate) ? '#f5f5f5' : '#ffffff',
                      zIndex: 5,
                      pt: 0,
                      pb: 0
                    }}
                  >
                    {currentTerrains.filter(t => t !== "Heure").map((terrain) => (
                      <Box
                        key={terrain}
                        sx={{
                          fontWeight: 'bold',
                          p: 1,
                          textAlign: 'center',
                          bgcolor: !isToday(day.fullDate) ? '#e0e0e0' : '#ffffff',
                          borderRadius: 1,
                          fontSize: { xs: '0.8rem', sm: '0.9rem' },
                          borderBottom: `2px solid #d4af37`
                        }}
                      >
                        {terrain}
                      </Box>
                    ))}
                  </Box>

                  {/* Créneaux horaires */}
                  {getCreneauxForDay(day.fullDate).map((slot, index) => {
                    const creneau = slot.str;
                    const isCurrentSlot = isCurrentTimeSlot(day.fullDate, creneau);
                    const blinkColor = blink ? '#ffd448ff' : '#989898ff';

                    return (
                      <Box key={index} sx={{ width: '100%', mb: 0.5 }}>
                        <Box
                          sx={{
                            width: '100%',
                            textAlign: 'center',
                            p: 0.5,
                            bgcolor: isCurrentSlot ? blinkColor : '#000000',
                            borderRadius: '4px 4px 0 0',
                            transition: 'all 0.3s ease-in-out',
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: isCurrentSlot ? 'bold' : '600',
                              color: '#ffffff',
                              animation: isCurrentSlot ? 'blink 1s infinite' : 'none',
                              fontSize: { xs: '0.75rem', sm: '0.85rem' },
                              '@keyframes blink': {
                                '0%': { opacity: 1 },
                                '50%': { opacity: 0.7 },
                                '100%': { opacity: 1 }
                              }
                            }}
                          >
                            {creneau}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: `repeat(${parseInt(nombreTerrains)}, 1fr)`,
                            gap: 0,
                            width: '100%',
                          }}
                        >
                          {currentTerrains.filter(t => t !== "Heure").map((terrain) => {
                            const reservation = getReservation(terrain, day, creneau);
                            const isGroupe = reservation?.type === "groupe";
                            const clientName = isGroupe ? "Groupe" : reservation?.client || "Réservé";

                            let bgColor;
                            let textColor = '#ffffff';

                            if (reservation) {
                              // Case réservée
                              bgColor = isGroupe ? '#bd1c1c' : '#7b6008ff';
                              textColor = '#ffffff';
                            } else {
                              // Case vide - couleur verte pour indiquer disponible
                              if (isToday(day.fullDate)) {
                                bgColor = isCurrentSlot ? blinkColor : '#22c55e';
                              } else if (dayType === 'future') {
                                bgColor = '#22c55e';
                              } else {
                                bgColor = '#e0e0e0';
                              }
                              textColor = '#ffffff';
                            }

                            return (
                              <Box
                                key={`${terrain}-${creneau}`}
                                sx={{
                                  margin: 0.15,
                                  p: 0.5,
                                  textAlign: 'center',
                                  minHeight: 80,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  bgcolor: bgColor,
                                  color: textColor,
                                  cursor: (!reservation || reservation.type !== "groupe")
                                    ? 'pointer'
                                    : 'default',
                                  borderRadius: 1,
                                  '&:hover': {
                                    bgcolor: !reservation && (isToday(day.fullDate) || dayType === 'future')
                                      ? '#16a34a' : undefined,
                                  },
                                  border: isCurrentSlot ? `2px solid ${blinkColor}` : 'none',
                                  transition: 'all 0.3s ease-in-out',
                                  animation: isCurrentSlot ? 'pulse 1s infinite' : 'none',
                                  fontSize: { xs: '0.75rem', sm: '0.85rem' },
                                  '@keyframes pulse': {
                                    '0%': { transform: 'scale(1)' },
                                    '50%': { transform: 'scale(1.02)' },
                                    '100%': { transform: 'scale(1)' },
                                  }
                                }}
                                onClick={() => {
                                  if (!reservation || reservation.type !== "groupe") {
                                    handleReservationClick(terrain, day, creneau, slot.tarif);
                                  }
                                }}
                              >
                                {reservation ? (
                                  <Tooltip
                                    title={
                                      <Box sx={{ p: 1 }}>
                                        <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, borderBottom: '1px solid rgba(255,255,255,0.2)', pb: 0.5 }}>
                                          Détails de la réservation
                                        </Typography>
                                        <Typography variant="body2"><strong>Client:</strong> {reservation.client || (reservation.type === 'groupe' ? 'Groupe' : 'Inconnu')}</Typography>
                                        {reservation.telephone && <Typography variant="body2"><strong>Tél:</strong> {reservation.telephone}</Typography>}
                                        <Typography variant="body2"><strong>Type:</strong> {reservation.type}</Typography>
                                        <Typography variant="body2"><strong>Date:</strong> {reservation.jour}</Typography>
                                        <Typography variant="body2"><strong>Créneau:</strong> {reservation.creneau}</Typography>
                                        <Typography variant="body2"><strong>Terrain:</strong> {reservation.terrain}</Typography>
                                        <Typography variant="body2"><strong>Prix:</strong> {reservation.prixTotal} DTN (Avance: {reservation.avance} DTN)</Typography>
                                        <Typography variant="body2"><strong>Reste:</strong> {reservation.prixTotal - reservation.avance} DTN</Typography>
                                        {reservation.remarque && (
                                          <Typography variant="body2" sx={{ mt: 1, fontStyle: 'italic' }}>
                                            " {reservation.remarque} "
                                          </Typography>
                                        )}
                                      </Box>
                                    }
                                    arrow
                                    placement="top"
                                  >
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: isGroupe ? '#bd1c1c' : '#7b6008ff',
                                        color: '#ffffff',
                                        padding: '0px',
                                        borderRadius: '4px',
                                        width: '100%',
                                        height: '100%',
                                        minHeight: '50px',
                                        animation: isCurrentSlot ? 'pulse 1s infinite' : 'none',
                                      }}
                                    >
                                      <Typography
                                        sx={{
                                          fontSize: '18px',
                                          fontWeight: 'bold',
                                          textAlign: 'center',
                                          lineHeight: 1.2,
                                          wordBreak: 'break-word',
                                          maxHeight: '44px',
                                          overflow: 'hidden',
                                          padding: '1px 2px'
                                        }}
                                      >
                                        {isGroupe ? reservation.client : clientName}
                                      </Typography>
                                      <Typography
                                        sx={{
                                          fontSize: '14px',
                                          mt: 0.5,
                                          opacity: 0.9
                                        }}
                                      >
                                        Av: {reservation.avance} Dt
                                      </Typography>
                                    </Box>
                                  </Tooltip>
                                ) : (
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      width: '100%',
                                      height: '100%',
                                      minHeight: '50px',
                                    }}
                                  >
                                    <AddIcon
                                      sx={{
                                        color: '#ffffff',
                                        animation: isCurrentSlot ? 'blink 1s infinite' : 'none',
                                        fontSize: { xs: '1rem', sm: '1.25rem' },
                                        '@keyframes blink': {
                                          '0%': { opacity: 1 },
                                          '50%': { opacity: 0.5 },
                                          '100%': { opacity: 1 }
                                        }
                                      }}
                                    />
                                    <Typography
                                      sx={{
                                        fontSize: '10px',
                                        color: '#ffffff',
                                        mt: 0.5,
                                        opacity: 0.8
                                      }}
                                    >
                                      Disponible
                                    </Typography>
                                  </Box>
                                )}
                              </Box>
                            );
                          })}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              </Paper>
            );
          })}
        </Box>
      </Paper>

      {isMobile && (
        <Box sx={{ textAlign: 'center', mt: 2, flexShrink: 0 }}>
          <Typography variant="caption" color="text.secondary">
            ↻ Faites défiler horizontalement pour voir tous les jours
          </Typography>
        </Box>
      )}

      {isAdmin && (
        <ReservationModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          currentReservation={currentReservation}
          setCurrentReservation={setCurrentReservation}
          reservations={reservations}
          id={id}
          prixInitial={currentPrix}
          restAPayer={restAPayer}
          onSave={handleSaveReservation}
          onModification={handleModificationReservation}
          onCancel={handleCancelReservation}
          error={error}
          setError={setError}
        />
      )}

      <ReservationReceipt
        reservation={currentReceipt}
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
      />
    </Box>
  );
}