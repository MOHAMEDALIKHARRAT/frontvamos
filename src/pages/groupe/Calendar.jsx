import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Modal,
  TextField,
  Alert,
  useTheme,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DangerousIcon from '@mui/icons-material/Dangerous';
import PeopleIcon from '@mui/icons-material/People';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import PresenceModal from './PresenceModal';
import axios from 'axios';

// Définir les styles localement
const localStyles = {
  primary: {
    color: "#D9D932"
  }
};

const reservationModalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: '#FFFFFF',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
  border: '1px solid #E5E5E5'
};

export default function Calendar({
  id,
  nombreTerrains,
  duree_seance,
  nombre_seances,
  date_ouverture,
  date_fermeture,
  reservations,
  onSaveReservation,
  onCancelReservation,
  idGroupe,
  nomGroupe,
  aderentGroupe,
  idCour,
  groupeCoach,
  userRole,
  sportId
}) {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const theme = useTheme();

  // États principaux
  const [modalOpen, setModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(() => {
    const today = new Date();
    // On commence toujours par le lundi de la semaine en cours
    const monday = new Date(today);
    monday.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
    return monday;
  });
  const [blink, setBlink] = useState(false);

  // États pour la réservation courante
  const [currentReservation, setCurrentReservation] = useState({
    idEmplacement: parseInt(id),
    terrain: '',
    jour: '',
    creneau: '',
    client: nomGroupe,
    statut: 'réservé',
    type: 'groupe',
    telephone: '',
    remarque: ''
  });

  // États pour la gestion des présences
  const [presenceModalOpen, setPresenceModalOpen] = useState(false);
  const [presences, setPresences] = useState([]);
  const [coachPresences, setCoachPresences] = useState([]);

  // États pour la duplication
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [dateFinDuplication, setDateFinDuplication] = useState('');
  const [isDuplicating, setIsDuplicating] = useState(false);

  // Effect pour le clignotement
  useEffect(() => {
    const interval = setInterval(() => {
      setBlink(prev => !prev);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Initialiser les présences des coachs quand groupeCoach change
  useEffect(() => {
    if (groupeCoach && groupeCoach.length > 0) {
      setCoachPresences(groupeCoach.map(coach => ({
        ...coach,
        present: coach.present || false
      })));
    }
  }, [groupeCoach]);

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
    if (!isToday(dayDate)) return false;

    const [startTime, endTime] = creneau.split('-');
    const [startHour, startMinute] = startTime.split('h').map(Number);
    const [endHour, endMinute] = endTime.split('h').map(Number);

    const slotStart = new Date();
    slotStart.setHours(startHour, startMinute, 0, 0);

    const slotEnd = new Date();
    slotEnd.setHours(endHour, endMinute, 0, 0);

    return now >= slotStart && now <= slotEnd;
  };

  // Génération des terrains
  const [terrains, setTerrains] = useState(['Heure', ...Array.from({ length: parseInt(nombreTerrains) }, (_, i) => `T${i + 1}`)]);

  // Créneaux horaires depuis l'API
  const [creneauxHoraires, setCreneauxHoraires] = useState([]);
  const [periodes, setPeriodes] = useState([]);
  const [rawCreneaux, setRawCreneaux] = useState([]);

  // Charger les créneaux depuis l'API
  useEffect(() => {
    const fetchCreneaux = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/emplacements/with-creneaux/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = response.data;

        // Fetch periodes
        try {
          const periodesRes = await axios.get(`${API_BASE_URL}/periodes`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          setPeriodes(periodesRes.data || []);
        } catch (err) {
          console.error("Erreur lors du chargement des périodes:", err);
        }

        setRawCreneaux(data.creneaux || []);

        if (data.creneaux && data.creneaux.length > 0) {
          const formatTimeFromAPI = (timeStr) => {
            const [hours, minutes] = timeStr.split(':');
            return `${hours}h${minutes}`;
          };
          const formatted = data.creneaux.map(c =>
            `${formatTimeFromAPI(c.heure_debut)}-${formatTimeFromAPI(c.heure_fin)}`
          );
          setCreneauxHoraires(formatted);
        }

        if (data.nombre_terrains) {
          setTerrains(['Heure', ...Array.from({ length: data.nombre_terrains }, (_, i) => `T${i + 1}`)]);
        }
      } catch (err) {
        console.error('Erreur lors du chargement des créneaux:', err);
      }
    };

    if (id) fetchCreneaux();
  }, [id]);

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

  const getCreneauxForDay = (dayDate) => {
    const daysOfWeekMapping = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    const dayNameFrench = daysOfWeekMapping[dayDate.getDay()];

    if (!rawCreneaux || rawCreneaux.length === 0) return creneauxHoraires;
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
    const formatTimeFromAPI = (timeStr) => {
      const [hours, minutes] = timeStr.split(':');
      return `${hours}h${minutes}`;
    };
    return dayCreneaux.map(c =>
      `${formatTimeFromAPI(c.heure_debut)}-${formatTimeFromAPI(c.heure_fin)}`
    );
  };

  // Génération des 7 jours de la semaine (toujours 7 jours, quel que soit le rôle)
  const getWeekDays = (startDate) => {
    const numberOfDays = 7;
    return Array.from({ length: numberOfDays }, (_, i) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);

      const dayName = date.toLocaleDateString('fr-FR', { weekday: 'long' });
      const formattedDate = date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      return {
        fullDate: date,
        dayName: dayName.charAt(0).toUpperCase() + dayName.slice(1),
        formattedDate: `${dayName} ${formattedDate}`,
        shortDate: formattedDate
      };
    });
  };

  // Gestion des réservations
  const getReservation = (terrain, day, creneau) => {
    return reservations.find(
      res =>
        res.terrain === terrain &&
        res.jour === day.formattedDate &&
        res.creneau === creneau &&
        res.idEmplacement === parseInt(id)
    );
  };

  const handleReservationClick = (terrain, day, creneau, clientName) => {
    const existingReservation = getReservation(terrain, day, creneau);

    if (existingReservation) {
      if (existingReservation.type === 'passager') return;
      setCurrentReservation(existingReservation);
    } else {
      setCurrentReservation({
        idEmplacement: parseInt(id),
        terrain,
        jour: day.formattedDate,
        creneau,
        client: nomGroupe,
        statut: 'réservé',
        type: 'groupe',
        telephone: '',
        remarque: ''
      });
    }
    setModalOpen((clientName === nomGroupe) || clientName === "Réservé");
  };

  const handleSaveReservation = async () => {
    setIsSaving(true);
    setError(null);
    try {
      await onSaveReservation(currentReservation);
      setModalOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelReservation = async () => {
    try {
      await onCancelReservation(currentReservation);
      setModalOpen(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOpenDuplicateModal = () => {
    const defaultEndDate = new Date();
    defaultEndDate.setMonth(defaultEndDate.getMonth() + 3);
    setDateFinDuplication(defaultEndDate.toISOString().split('T')[0]);
    setDuplicateModalOpen(true);
  };

  const handleDuplicateReservation = async () => {
    if (!dateFinDuplication) {
      setError('Veuillez sélectionner une date de fin');
      return;
    }

    setIsDuplicating(true);
    setError(null);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/reservation/dupliquer/${currentReservation.id}`,
        { dateFin: dateFinDuplication, sportId: sportId }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }
      );

      if (response.data.success) {
        setDuplicateModalOpen(false);
        setModalOpen(false);
        window.location.reload();
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur lors de la duplication');
    } finally {
      setIsDuplicating(false);
    }
  };

  function convertirEnDateMySQL(dateEncodee) {
    const decoded = decodeURIComponent(dateEncodee);
    const partieDate = decoded.split(" ")[1];
    if (!partieDate || !/^\d{2}\/\d{2}\/\d{4}$/.test(partieDate)) {
      throw new Error("Format de date invalide !");
    }
    const [jour, mois, annee] = partieDate.split("/");
    return `${annee}-${mois}-${jour}`;
  }

  const openPresenceModal = async () => {
    try {
      const [presencesResponse, groupeResponse] = await Promise.all([
        axios.get(`${API_BASE_URL}/reservation/${currentReservation.id}/adherents`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        axios.get(`${API_BASE_URL}/adherents/groupe/${idGroupe}/date/${convertirEnDateMySQL(currentReservation.jour)}/ecole/${idCour}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      ]);

      const existingPresences = presencesResponse.data;
      const adherentsDuGroupe = groupeResponse.data;

      setPresences(adherentsDuGroupe.map(member => {
        const existing = existingPresences.find(p => p.id === member.id);
        return {
          ...member,
          present: existing ? existing.present : false
        };
      }));

      try {
        const coachPresencesResponse = await axios.get(
          `${API_BASE_URL}/reservation/${currentReservation.id}/coaches`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const existingCoachPresences = coachPresencesResponse.data;

        setCoachPresences(prev =>
          prev.map(coach => {
            const existing = existingCoachPresences.find(c => c.id === coach.id);
            return {
              ...coach,
              present: existing ? existing.present : false
            };
          })
        );
      } catch (err) {
        console.log("Aucune présence coach existante, initialisation par défaut");
      }

      setPresenceModalOpen(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const togglePresence = (memberId) => {
    setPresences(prev => prev.map(member =>
      member.id === memberId ? { ...member, present: !member.present } : member
    ));
  };

  const toggleCoachPresence = (coachId) => {
    setCoachPresences(prev =>
      prev.map(coach =>
        coach.id === coachId
          ? { ...coach, present: !coach.present }
          : coach
      )
    );
  };

  const handleSavePresences = () => {
    setPresenceModalOpen(false);
  };

  // Navigation entre semaines (toujours 7 jours)
  const handleWeekNavigation = (direction) => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() + (direction === 'prev' ? -7 : 7));
    setCurrentWeek(newWeek);
  };

  const weekDays = getWeekDays(currentWeek);
  const weekRange = `${weekDays[0].shortDate} - ${weekDays[6].shortDate}`;

  return (
    <Box sx={{
      backgroundColor: '#FFFFFF',
      p: 3,
      borderRadius: 2,
      border: '1px solid #E5E5E5',
      width: '100%',
      overflowX: 'auto'
    }}>
      {/* Header */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2,
        [theme.breakpoints.down('sm')]: {
          flexDirection: 'column',
        }
      }}>
        <Button onClick={() => handleWeekNavigation('prev')} variant="outlined" sx={{ borderColor: '#D9D932', color: '#000000' }}>
          Semaine précédente
        </Button>
        <Typography style={{ margin: '0 20px 0 20px' }} variant="h6" textAlign="center" sx={{ color: '#000000' }}>
          {weekRange} - {nombreTerrains} terrain{parseInt(nombreTerrains) > 1 ? 's' : ''}
        </Typography>
        <Button onClick={() => handleWeekNavigation('next')} variant="outlined" sx={{ borderColor: '#D9D932', color: '#000000' }}>
          Semaine suivante
        </Button>
      </Box>

      {/* Calendrier - 7 jours avec en-têtes fixes */}
      <Box sx={{ display: 'flex', overflowX: 'auto', overflowY: 'auto', gap: 0.5, pb: 2, maxHeight: 'calc(100vh - 200px)' }}>
        {weekDays.map((day) => {
          let dayType = 'past';
          if (isToday(day.fullDate)) {
            dayType = 'today';
          } else if (isFutureDate(day.fullDate)) {
            dayType = 'future';
          }

          return (
            <Box key={day.formattedDate} sx={{
              border: '1px solid #ddd',
              borderRadius: 1,
              width: '14.1%',
              minWidth: '200px',
              flexShrink: 0,
              backgroundColor: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              height: 'auto'
            }}>
              {/* En-tête de date fixe */}
              <Box sx={{
                bgcolor: dayType === 'today' ? '#808080' :
                  dayType === 'future' ? '#d4af37' : '#000000',
                color: '#FFFFFF',
                p: 1,
                textAlign: 'center',
                position: 'sticky',
                top: 0,
                zIndex: 10,
                borderRadius: '4px 4px 0 0'
              }}>
                <Typography sx={{ color: '#FFFFFF', fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                  {day.formattedDate}
                </Typography>
              </Box>

              {/* En-tête des terrains - sticky */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: `repeat(${parseInt(nombreTerrains)}, 1fr)`,
                gap: 0,
                position: 'sticky',
                top: '38px',
                backgroundColor: '#FFFFFF',
                zIndex: 5,
                px: 1,
                pt: 0.5,
                pb: 0.5
              }}>
                {terrains.filter(t => t !== 'Heure').map((terrain) => (
                  <Box key={terrain} sx={{
                    fontWeight: 'bold',
                    padding: "5px 0 5px 0",
                    textAlign: 'center',
                    bgcolor: !isToday(day.fullDate) ? '#e0e0e0' : '#ffffff',
                    color: '#000000',
                    borderRadius: 1,
                    fontSize: { xs: '0.8rem', sm: '0.9rem' },
                    borderBottom: `2px solid ${localStyles.primary.color}`
                  }}>
                    {terrain}
                  </Box>
                ))}
              </Box>

              {/* Contenu */}
              <Box sx={{ p: 1 }}>

                {/* Créneaux horaires */}
                {getCreneauxForDay(day.fullDate).map((creneau, index) => {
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

                      <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(${parseInt(nombreTerrains)}, 1fr)`,
                        gap: 0,
                      }}>
                        {terrains.filter(t => t !== 'Heure').map((terrain) => {
                          const reservation = getReservation(terrain, day, creneau);
                          const isPassager = reservation?.type === 'passager';
                          const clientName = reservation?.client || 'Réservé';

                          let bgColor;
                          let textColor = '#ffffff';

                          if (reservation) {
                            // Case réservée - couleur rouge/marron
                            bgColor = isPassager || (clientName !== nomGroupe) ? '#bd1c1c' : '#7b6008ff';
                            textColor = '#ffffff';
                          } else {
                            // Case vide - couleur verte pour indiquer disponible
                            if (dayType === 'past') {
                              bgColor = '#e0e0e0'; // Gris pour les dates passées
                              textColor = '#000000';
                            } else if (dayType === 'today') {
                              if (isCurrentSlot) {
                                bgColor = blinkColor; // Couleur clignotante pour le créneau actuel
                                textColor = '#000000';
                              } else {
                                bgColor = '#22c55e'; // Vert pour les cases vides aujourd'hui
                                textColor = '#ffffff';
                              }
                            } else {
                              // dayType === 'future'
                              bgColor = '#22c55e'; // Vert pour les cases vides dans le futur
                              textColor = '#ffffff';
                            }
                          }

                          return (
                            <Box
                              key={`${terrain}-${creneau}`}
                              sx={{
                                margin: 0.15,
                                p: 0.5,
                                textAlign: 'center',
                                minHeight: 80,
                                borderRadius: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: bgColor,
                                color: textColor,
                                cursor: (!reservation || reservation.type !== 'passager') ? 'pointer' : 'default',
                                '&:hover': {
                                  bgcolor: !reservation && (dayType === 'today' || dayType === 'future') ? '#16a34a' : undefined
                                },
                                border: isCurrentSlot ? `2px solid ${blinkColor}` : 'none',
                                transition: 'all 0.3s ease-in-out',
                                animation: isCurrentSlot ? 'pulse 1s infinite' : 'none',
                                '@keyframes pulse': {
                                  '0%': { transform: 'scale(1)' },
                                  '50%': { transform: 'scale(1.02)' },
                                  '100%': { transform: 'scale(1)' },
                                }
                              }}
                              onClick={() => (!reservation || reservation.type !== 'passager')
                                && handleReservationClick(terrain, day, creneau, clientName)
                              }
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
                                      backgroundColor: isPassager ? '#bd1c1c' : clientName === nomGroupe ? '#7b6008ff' : '#bd1c1c',
                                      color: '#FFFFFF',
                                      padding: '2px',
                                      borderRadius: '4px',
                                      width: '100%',
                                      height: '100%',
                                      minHeight: '40px',
                                      animation: isCurrentSlot ? 'pulse 1s infinite' : 'none',
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        minHeight: '44px',
                                        fontSize: '18px',
                                        fontWeight: 'bold',
                                        textAlign: 'center',
                                        lineHeight: 1.2,
                                        wordBreak: 'break-word',
                                        maxHeight: '34px',
                                        overflow: 'hidden'
                                      }}
                                    >
                                      {clientName}
                                    </Typography>
                                    {reservation.avance !== undefined && (
                                      <Typography
                                        sx={{
                                          fontSize: '10px',
                                          mt: 0.5,
                                          opacity: 0.9
                                        }}
                                      >
                                        Av: {reservation.avance} Dt
                                      </Typography>
                                    )}
                                  </Box>
                                </Tooltip>
                              ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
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
            </Box>
          );
        })}
      </Box>

      {/* Modale de réservation */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '90%', sm: '80%', md: 600 },
          maxWidth: '350px',
          bgcolor: '#FFFFFF',
          boxShadow: 24,
          p: { xs: 2, sm: 3, md: 4 },
          borderRadius: 2,
          border: '1px solid #E5E5E5',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <IconButton
            onClick={() => setModalOpen(false)}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: '#000000',
            }}
          >
            <CloseIcon />
          </IconButton>

          <Typography variant="h6" component="h2" sx={{ mb: 2, color: '#000000' }}>
            {currentReservation.id ? 'Détails de la réservation' : 'Nouvelle réservation'}
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Terrain"
              value={currentReservation.terrain}
              InputProps={{ readOnly: true }}
            />
            <TextField
              label="Jour"
              value={currentReservation.jour}
              InputProps={{ readOnly: true }}
            />
            <TextField
              label="Créneau horaire"
              value={currentReservation.creneau}
              InputProps={{ readOnly: true }}
            />

            {currentReservation.type !== 'passager' && (
              <TextField
                label="Client"
                value={currentReservation.client}
                onChange={(e) => setCurrentReservation({
                  ...currentReservation,
                })}
              />
            )}

            {error && <Alert severity="error" sx={{ color: '#000000', bgcolor: '#FFEBEE' }}>{error}</Alert>}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, gap: 1, flexWrap: 'wrap' }}>
              {currentReservation.id && (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="contained"
                    onClick={openPresenceModal}
                    startIcon={<PeopleIcon />}
                    sx={{ bgcolor: '#D9D932', color: '#000000', '&:hover': { bgcolor: '#C4C42D' } }}
                  >
                    Présence
                  </Button>
                  {userRole !== 'coach' && (
                    <Button
                      variant="contained"
                      onClick={handleOpenDuplicateModal}
                      startIcon={<ContentCopyIcon />}
                      sx={{ bgcolor: '#D9D932', color: '#000000', '&:hover': { bgcolor: '#C4C42D' } }}
                    >
                      Dupliquer
                    </Button>
                  )}
                  <Button
                    variant="contained"
                    onClick={handleCancelReservation}
                    startIcon={<DangerousIcon />}
                    sx={{ bgcolor: '#000000', color: '#FFFFFF', '&:hover': { bgcolor: '#333333' } }}
                  >
                    supprimer
                  </Button>
                </Box>
              )}

              {(!currentReservation.id || userRole !== 'coach') && (
                <Button
                  variant="contained"
                  onClick={handleSaveReservation}
                  disabled={isSaving}
                  sx={{ bgcolor: '#D9D932', color: '#000000', '&:hover': { bgcolor: '#C4C42D' } }}
                >
                  {isSaving ? 'En cours...' : currentReservation.id ? 'Mettre à jour' : 'Sauvegarder'}
                </Button>
              )}
            </Box>
          </Box>
        </Box>
      </Modal>

      {/* Modale de duplication */}
      <Dialog open={duplicateModalOpen} onClose={() => setDuplicateModalOpen(false)}>
        <DialogTitle sx={{ color: '#000000' }}>
          Dupliquer la réservation
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2, color: '#000000' }}>
            La réservation sera dupliquée tous les 7 jours jusqu'à la date de fin spécifiée.
          </Typography>

          <TextField
            label="Date de fin de duplication"
            type="date"
            value={dateFinDuplication}
            onChange={(e) => setDateFinDuplication(e.target.value)}
            fullWidth
            InputLabelProps={{
              shrink: true,
            }}
            sx={{ mt: 2 }}
          />

          {error && (
            <Alert severity="error" sx={{ mt: 2, color: '#000000', bgcolor: '#FFEBEE' }}>
              {error}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDuplicateModalOpen(false)} sx={{ color: '#000000' }}>
            Annuler
          </Button>
          <Button
            onClick={handleDuplicateReservation}
            variant="contained"
            disabled={isDuplicating || !dateFinDuplication}
            sx={{ bgcolor: '#D9D932', color: '#000000', '&:hover': { bgcolor: '#C4C42D' } }}
          >
            {isDuplicating ? 'Duplication...' : 'Dupliquer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modale de présence */}
      <PresenceModal
        open={presenceModalOpen}
        onClose={() => setPresenceModalOpen(false)}
        presences={presences}
        currentReservation={currentReservation}
        onTogglePresence={togglePresence}
        onToggleCoachPresence={toggleCoachPresence}
        onSavePresences={handleSavePresences}
        idGroupe={idGroupe}
        idCour={idCour}
        groupeCoach={coachPresences}
      />
    </Box>
  );
}