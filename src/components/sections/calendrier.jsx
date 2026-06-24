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
  Stack
} from "@mui/material";
import {
  AddBox as AddBoxIcon,
  ChevronLeft,
  ChevronRight,
  Sync as SyncIcon
} from "@mui/icons-material";
import axios from 'axios';
import { useSnackbar } from '../../hooks/useSnackbar';



// Get week days with full dates - DÉPLACER LA FONCTION AVANT LE COMPOSANT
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

export default function CalendarPage({
  id,
  nombreTerrains,
  duree_seance,
  nombre_seances,
  date_ouverture,
  prix
}) {
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('authToken');
  const isAdmin = localStorage.getItem('userRole') === 'admin';
  const params = useParams();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { showSnackbar } = useSnackbar();


  // Utiliser un ref pour suivre les paramètres précédents
  const prevParamsRef = useRef(params);

  const [reservations, setReservations] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState(null);

  // États pour stocker les valeurs dynamiques
  const [currentTerrains, setCurrentTerrains] = useState([]);
  const [currentCreneaux, setCurrentCreneaux] = useState([]);
  const [currentPrix, setCurrentPrix] = useState(0);

  // Convertir le prix en nombre, avec une valeur par défaut de 0 si non défini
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

  // Définir weekDays et weekRange ici, AVANT tous les autres hooks
  const weekDays = getWeekDays(currentWeek);
  const weekRange = `${weekDays[0].shortDate} - ${weekDays[6].shortDate}`;

  // Fonction de synchronisation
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



      const response = await axios.post(`${API_BASE_URL}/api/reservation/synchronization`, requestBody);


      // Mettre à jour les réservations après synchronisation
      await fetchReservations();

      setSyncMessage({
        text: "✅ Synchronisation terminée avec succès",
        type: "success"
      });

      // Effacer le message après 5 secondes
      setTimeout(() => {
        setSyncMessage(null);
      }, 5000);

    } catch (error) {
      console.error("Erreur lors de la synchronisation:", error);
      setSyncMessage({
        text: `❌ Erreur lors de la synchronisation: ${error.message}`,
        type: "error"
      });

      // Effacer le message après 5 secondes
      setTimeout(() => {
        setSyncMessage(null);
      }, 5000);
    } finally {
      setIsSyncing(false);
    }
  };

  // Generate time slots dynamically - DÉPLACER LA FONCTION À L'INTÉRIEUR DU COMPOSANT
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
      const response = await fetch(`${API_BASE_URL}/api/emplacements/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des détails de l\'emplacement');
      }

      const data = await response.json();

      // Déterminer le sportId en fonction du nom de l'emplacement
      let sportId = 1; // Par défaut Padel
      if (data.nom.toLowerCase().includes('tennis')) {
        sportId = 3;
      } else if (data.nom.toLowerCase().includes('football')) {
        sportId = 2;
      }

      // Mettre à jour l'objet emplacement
      const emplacementData = {
        ...data,
        sportId: sportId
      };

      setEmplacement(emplacementData);

      // Mettre à jour currentReservation avec les données de l'emplacement
      setCurrentReservation(prev => ({
        ...prev,
        emplacement: data.nom || "",
        sportId: sportId,
        prixTotal: data.tarif_seance || prixInitial
      }));


    } catch (err) {
      console.error('Erreur lors du chargement de l\'emplacement:', err);
    } finally {
      setLoadingEmplacement(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchEmplacementDetails();
    }
  }, [id]);

  // Effect pour mettre à jour les terrains et créneaux quand les paramètres changent
  useEffect(() => {
    const hasParamsChanged =
      prevParamsRef.current.nombreTerrains !== nombreTerrains ||
      prevParamsRef.current.duree_seance !== duree_seance ||
      prevParamsRef.current.nombre_seances !== nombre_seances ||
      prevParamsRef.current.date_ouverture !== date_ouverture ||
      prevParamsRef.current.prix !== prix;

    if (hasParamsChanged) {

      // Mettre à jour les terrains
      const newTerrains = ["Heure"];
      const nbTerrains = parseInt(nombreTerrains);
      for (let i = 1; i <= nbTerrains; i++) {
        newTerrains.push(`T${i}`);
      }
      setCurrentTerrains(newTerrains);

      // Mettre à jour les créneaux
      const newCreneaux = generateTimeSlots();
      setCurrentCreneaux(newCreneaux);

      // Mettre à jour le prix
      setCurrentPrix(prixInitial);

      // Réinitialiser la réservation courante avec le nouveau prix
      setCurrentReservation(prev => ({
        ...prev,
        idEmplacement: parseInt(id),
        prixTotal: prixInitial
      }));

      // Rafraîchir les réservations
      fetchReservations();

      // Mettre à jour les paramètres précédents
      prevParamsRef.current = params;
    }
  }, [params, nombreTerrains, duree_seance, nombre_seances, date_ouverture, prix, prixInitial, id]);

  // Effect pour l'initialisation
  useEffect(() => {
    // Initialiser les terrains
    const initialTerrains = ["Heure"];
    const nbTerrains = parseInt(nombreTerrains);
    for (let i = 1; i <= nbTerrains; i++) {
      initialTerrains.push(`T${i}`);
    }
    setCurrentTerrains(initialTerrains);

    // Initialiser les créneaux
    const initialCreneaux = generateTimeSlots();
    setCurrentCreneaux(initialCreneaux);

    // Initialiser le prix
    setCurrentPrix(prixInitial);

    // Charger les réservations initiales
    fetchReservations();

    // Mettre à jour les paramètres précédents
    prevParamsRef.current = params;
  }, []); // Seulement au montage initial

  // Effect pour le clignotement
  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(prev => !prev);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Calculate rest à payer
  const restAPayer = currentReservation.prixTotal - currentReservation.avance;

  // Vérifier si une date est aujourd'hui
  const isToday = (dayDate) => {
    const today = new Date();
    return (
      dayDate.getDate() === today.getDate() &&
      dayDate.getMonth() === today.getMonth() &&
      dayDate.getFullYear() === today.getFullYear()
    );
  };

  // Vérifier si une date est dans le futur
  const isFutureDate = (dayDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dayDate > today;
  };

  // Vérifier si un créneau horaire est actuellement en cours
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

  const handleReservationClick = (terrain, day, creneau) => {
    const existingReservation = getReservation(terrain, day, creneau);

    if (existingReservation?.type === "groupe") return;

    if (existingReservation) {
      setCurrentReservation({
        ...existingReservation,
        telephone: existingReservation.telephone || "",
        remarque: existingReservation.remarque || "",
        avance: existingReservation.avance || 0,
        prixTotal: existingReservation.prixTotal || currentPrix,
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
        prixTotal: currentPrix,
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
        // Validation frontend supplémentaire
        if (!reservationData.client || reservationData.client.trim() === "") {
          throw new Error('Le nom du client est obligatoire');
        }

        // Ajouter dateDeReservation si elle n'existe pas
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

          // Gestion spécifique de l'erreur "client requis"
          if (errorData.error === 'CLIENT_REQUIRED' || errorData.message.includes('client')) {
            throw new Error('Le nom du client est obligatoire pour créer une réservation');
          }

          throw new Error(errorData.message || 'Erreur lors de la création');
        }

        savedReservation = await response.json();
      }

      // Afficher un message sur la synchronisation VAMOS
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
      // Récupérer les informations nécessaires depuis currentReservation
      const dateDeReservation = currentReservation.dateDeReservation;
      const terrain = currentReservation.terrain;
      const sportId = currentReservation.sportId;

      // Construire l'URL avec les paramètres nécessaires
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

      // Afficher un message à l'utilisateur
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
      width: '100%',
      overflowX: 'hidden',
      minHeight: '600px',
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
      </Box>

      {/* Bouton de synchronisation */}
      <Stack
        direction="row"
        justifyContent="center"
        alignItems="center"
        spacing={2}
        sx={{ mb: 2, flexShrink: 0 }}
      >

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

      <Paper
        ref={calendarRef}
        sx={{
          flex: 1,
          overflowX: 'auto',
          overflowY: 'auto',
          p: { xs: 1, sm: 2 },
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
          }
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
                  minWidth: '140px',
                  flex: 1,
                  backgroundColor: !isToday(day.fullDate) ? '#f5f5f5' : 'background.paper',
                }}
              >
                <Box
                  sx={{
                    bgcolor: !isToday(day.fullDate)
                      ? (dayType === 'today' ? '#ffd448ff' :
                        dayType === 'future' ? '#d4af37' : '#000000')
                      : '#ffd448ff',
                    color: '#ffffff',
                    p: 1.5,
                    textAlign: 'center',
                    borderRadius: '4px 4px 0 0',
                    width: '100%',
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontSize: { xs: '0.85rem', sm: '0.95rem' }, whiteSpace: 'nowrap' }}>
                    {day.dayName} {day.shortDate}
                  </Typography>
                </Box>

                <Box sx={{ width: '100%' }}>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${parseInt(nombreTerrains) + 1}, 1fr)`,
                      gap: 0,
                      mb: 1,
                      width: '100%',
                    }}
                  >
                    {currentTerrains.map((terrain) => (
                      <Box
                        key={terrain}
                        sx={{
                          fontWeight: 'bold',
                          p: 1,
                          textAlign: 'center',
                          bgcolor: !isToday(day.fullDate) ? '#e0e0e0' : '#ffffff',
                          borderRadius: 1,
                          fontSize: { xs: '0.8rem', sm: '0.9rem' }
                        }}
                      >
                        {terrain}
                      </Box>
                    ))}
                  </Box>

                  {currentCreneaux.map((creneau, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${parseInt(nombreTerrains) + 1}, 1fr)`,
                        gap: 0,
                        mb: 1,
                        width: '100%',
                      }}
                    >
                      {currentTerrains.map((terrain, i) => {
                        const reservation = getReservation(terrain, day, creneau);
                        const isGroupe = reservation?.type === "groupe";
                        const clientName = "Réservé";
                        const shortName = "Réservé";
                        const isCurrentSlot = isCurrentTimeSlot(day.fullDate, creneau);

                        let bgColor;
                        let blinkColor = blink ? '#ffd448ff' : '#989898ff';

                        if (i === 0) {
                          // Colonne "Heure"
                          if (isCurrentSlot) {
                            bgColor = blinkColor;
                          } else {
                            bgColor = !isToday(day.fullDate) ? '#e0e0e0' : '#ffffff';
                          }
                        } else if (reservation) {
                          // Réservations
                          bgColor = '#bd1c1c'; // Rouge pour toutes les réservations
                        } else {
                          // Cellules vides
                          if (!isToday(day.fullDate)) {
                            bgColor = dayType === 'today' ? '#ffffff' :
                              dayType === 'future' ? '#d4af37' : '#e0e0e0';
                          } else {
                            bgColor = isCurrentSlot ? blinkColor : '#ffffff';
                          }
                        }

                        return (
                          <Box
                            key={`${terrain}-${creneau}`}
                            sx={{
                              margin: 0.25,
                              p: 0.5,
                              textAlign: 'center',
                              minHeight: 40,
                              maxHeight: 40,
                              maxWidth: 50,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              bgcolor: bgColor,
                              color: reservation ? '#ffffff' :
                                (isCurrentSlot && i === 0) ? '#ffffff' :
                                  (isCurrentSlot) ? '#000000' : 'text.primary',
                              cursor:
                                terrain !== "Heure" && (!reservation || reservation.type !== "groupe")
                                  ? 'pointer'
                                  : 'default',
                              borderRadius: 1,
                              '&:hover': {
                                bgcolor:
                                  terrain !== "Heure" && !reservation && isToday(day.fullDate)
                                    ? '#f0f0f0'
                                    : undefined,
                              },
                              border: isCurrentSlot && terrain !== "Heure" ? `2px solid ${blinkColor}` : 'none',
                              transition: 'all 0.3s ease-in-out',
                              animation: isCurrentSlot ? 'pulse 1s infinite' : 'none',
                              fontSize: { xs: '0.75rem', sm: '0.85rem' },
                              '@keyframes pulse': {
                                '0%': {
                                  transform: 'scale(1)',
                                },
                                '50%': {
                                  transform: 'scale(1.02)',
                                },
                                '100%': {
                                  transform: 'scale(1)',
                                }
                              }
                            }}
                            onClick={() => {
                              if (terrain !== "Heure" && (!reservation || reservation.type !== "groupe")) {
                                handleReservationClick(terrain, day, creneau);
                              }
                            }}
                          >
                            {i === 0 ? (
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: isCurrentSlot ? 'bold' : 'normal',
                                  color: isCurrentSlot ? '#ffffff' : 'inherit',
                                  animation: isCurrentSlot ? 'blink 1s infinite' : 'none',
                                  fontSize: { xs: '0.7rem', sm: '0.8rem' },
                                  '@keyframes blink': {
                                    '0%': { opacity: 1 },
                                    '50%': { opacity: 0.7 },
                                    '100%': { opacity: 1 }
                                  }
                                }}
                              >
                                {creneau}
                              </Typography>
                            ) : reservation ? (
                              <span
                                style={{
                                  fontWeight: 'bold',
                                  height: '40px',
                                  width: '48px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  backgroundColor: '#bd1c1c',
                                  color: '#ffffff',
                                  textTransform: 'uppercase',
                                  padding: '2px',
                                  animation: isCurrentSlot ? 'pulse 1s infinite' : 'none',
                                  fontSize: '9px',
                                }}
                              >
                                {shortName}
                              </span>
                            ) : (
                              <AddBoxIcon
                                sx={{
                                  color: isCurrentSlot ? '#000000' : undefined,
                                  animation: isCurrentSlot ? 'blink 1s infinite' : 'none',
                                  fontSize: { xs: '1rem', sm: '1.25rem' },
                                  '@keyframes blink': {
                                    '0%': { opacity: 1 },
                                    '50%': { opacity: 0.5 },
                                    '100%': { opacity: 1 }
                                  }
                                }}
                              />
                            )}
                          </Box>
                        );
                      })}
                    </Box>
                  ))}
                </Box>
              </Paper>
            );
          })}
        </Box>
      </Paper>

      {/* Indicateur pour le scroll sur mobile */}
      {isMobile && (
        <Box sx={{ textAlign: 'center', mt: 2, flexShrink: 0 }}>
          <Typography variant="caption" color="text.secondary">
            ↻ Faites défiler horizontalement pour voir tous les jours
          </Typography>
        </Box>
      )}


    </Box>
  );
}