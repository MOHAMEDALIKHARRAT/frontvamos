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
} from "@mui/material";
import {
    ChevronLeft,
    ChevronRight,
} from "@mui/icons-material";



// Helper function to get week days
const getWeekDays = (startDate) => {
    const days = [];
    const date = new Date(startDate);

    // Set to previous Monday (or stay on Monday)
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

export default function PublicCalendar({
    id,
    nombreTerrains,
    duree_seance,
    nombre_seances,
    date_ouverture,
}) {
    const API_BASE_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Dynamic values
    const [currentTerrains, setCurrentTerrains] = useState([]);
    const [currentCreneaux, setCurrentCreneaux] = useState([]);

    const [currentWeek, setCurrentWeek] = useState(() => {
        const today = new Date();
        const monday = new Date(today);
        monday.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1));
        return monday;
    });

    const [blink, setBlink] = useState(false);
    const calendarRef = useRef();

    const weekDays = getWeekDays(currentWeek);
    const weekRange = `${weekDays[0].shortDate} - ${weekDays[6].shortDate}`;

    // Generate time slots
    const generateTimeSlots = () => {
        const slots = [];
        if (!date_ouverture || !duree_seance || !nombre_seances) return slots;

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

    // Initialize/Update structure when props change
    useEffect(() => {
        if (nombreTerrains) {
            const newTerrains = ["Heure"];
            const nbTerrains = parseInt(nombreTerrains);
            for (let i = 1; i <= nbTerrains; i++) {
                newTerrains.push(`T${i}`);
            }
            setCurrentTerrains(newTerrains);
        }

        if (date_ouverture && duree_seance && nombre_seances) {
            const newCreneaux = generateTimeSlots();
            setCurrentCreneaux(newCreneaux);
        }
    }, [nombreTerrains, duree_seance, nombre_seances, date_ouverture]);

    // Fetch reservations
    useEffect(() => {
        if (id) {
            fetchReservations();
        }
    }, [id, currentWeek]);

    const fetchReservations = async () => {
        if (!id) return;
        setLoading(true);
        try {
            // Using the endpoint similar to calendrier.jsx
            const response = await fetch(`${API_BASE_URL}/reservation/res?idEmplacement=${parseInt(id)}`);
            if (!response.ok) throw new Error('Erreur chargement réservations');
            const data = await response.json();
            setReservations(data);
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // Blink effect
    useEffect(() => {
        const interval = setInterval(() => setBlink(p => !p), 1000);
        return () => clearInterval(interval);
    }, []);

    // Helpers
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
        if (!isToday(dayDate)) return false;
        const [startTime, endTime] = creneau.split('-');
        const [startHour, startMinute] = startTime.split('h').map(Number);
        const [endHour, endMinute] = endTime.split('h').map(Number);
        const slotStart = new Date(now);
        slotStart.setHours(startHour, startMinute, 0, 0);
        const slotEnd = new Date(now);
        slotEnd.setHours(endHour, endMinute, 0, 0);
        return now >= slotStart && now <= slotEnd;
    };

    const getReservation = (terrain, day, creneau) => {
        return reservations.find(
            (res) =>
                res.terrain === terrain &&
                res.jour === day.formattedDate &&
                res.creneau === creneau
        );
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

    if (loading) return <Box display="flex" justifyContent="center" p={4}><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;

    return (
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Navigation */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                mb: 2,
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 1
            }}>
                <IconButton onClick={handlePrevWeek} sx={{ color: '#d4af37' }}>
                    <ChevronLeft />
                </IconButton>
                <Typography variant="h6" sx={{ mx: 2, textAlign: 'center', color: '#000' }}>
                    {weekRange}
                </Typography>
                <IconButton onClick={handleNextWeek} sx={{ color: '#d4af37' }}>
                    <ChevronRight />
                </IconButton>
            </Box>

            {/* Calendar Grid */}
            <Paper ref={calendarRef} sx={{
                p: 1,
                width: '100%',
                overflowX: 'auto',
                '&::-webkit-scrollbar': { height: '8px' },
                '&::-webkit-scrollbar-thumb': { background: '#d4af37', borderRadius: '4px' }
            }}>
                <Box sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    gap: 1,
                    minWidth: isMobile ? '800px' : 'auto'
                }}>
                    {weekDays.map((day) => {
                        let dayType = 'past';
                        if (isToday(day.fullDate)) dayType = 'today';
                        else if (isFutureDate(day.fullDate)) dayType = 'future';

                        return (
                            <Paper key={day.formattedDate} elevation={2} sx={{ minWidth: isMobile ? '120px' : '140px', bgcolor: !isToday(day.fullDate) ? '#f5f5f5' : 'background.paper' }}>
                                {/* Header */}
                                <Box sx={{
                                    bgcolor: !isToday(day.fullDate)
                                        ? (dayType === 'today' ? '#ffd448ff' : dayType === 'future' ? '#d4af37' : '#000000')
                                        : '#ffd448ff',
                                    color: '#ffffff',
                                    p: 1,
                                    textAlign: 'center',
                                    borderRadius: '4px 4px 0 0'
                                }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                        {day.dayName} <br /> {day.shortDate}
                                    </Typography>
                                </Box>

                                {/* Slots */}
                                <Box sx={{ p: 0.5 }}>
                                    {/* Terrain Headers */}
                                    <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${currentTerrains.length}, 1fr)`, gap: 0.5, mb: 0.5 }}>
                                        {currentTerrains.map(t => (
                                            <Box key={t} sx={{
                                                fontWeight: 'bold',
                                                textAlign: 'center',
                                                fontSize: '0.7rem',
                                                bgcolor: !isToday(day.fullDate) ? '#e0e0e0' : '#fff'
                                            }}>{t}</Box>
                                        ))}
                                    </Box>

                                    {/* Time Slots */}
                                    {currentCreneaux.map((creneau, idx) => (
                                        <Box key={idx} sx={{ display: 'grid', gridTemplateColumns: `repeat(${currentTerrains.length}, 1fr)`, gap: 0.5, mb: 0.5 }}>
                                            {currentTerrains.map((terrain, i) => {
                                                const reservation = getReservation(terrain, day, creneau);
                                                const isCurrentSlot = isCurrentTimeSlot(day.fullDate, creneau);
                                                const isGroupe = reservation?.type === "groupe";

                                                let bgColor = '#ffffff';
                                                let textColor = '#000';
                                                let blinkColor = blink ? '#ffd448ff' : '#989898ff';

                                                if (i === 0) { // Heure
                                                    bgColor = isCurrentSlot ? blinkColor : (!isToday(day.fullDate) ? '#e0e0e0' : '#ffffff');
                                                    textColor = (isCurrentSlot) ? '#fff' : '#000';
                                                } else if (reservation) {
                                                    bgColor = isGroupe ? '#bd1c1c' : '#7b6008ff';
                                                    textColor = '#fff';
                                                } else if (!isToday(day.fullDate)) {
                                                    bgColor = dayType === 'today' ? '#ffffff' : dayType === 'future' ? '#d4af37' : '#e0e0e0';
                                                } else if (isCurrentSlot) {
                                                    bgColor = blinkColor;
                                                }

                                                return (
                                                    <Box key={`${terrain}-${creneau}`} sx={{
                                                        minHeight: 30,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        bgcolor: bgColor,
                                                        color: textColor,
                                                        borderRadius: 0.5,
                                                        fontSize: '0.65rem',
                                                        border: (isCurrentSlot && terrain !== "Heure") ? `1px solid ${blinkColor}` : 'none',
                                                        animation: (isCurrentSlot && terrain !== "Heure") ? 'pulse 1s infinite' : 'none',
                                                        '@keyframes pulse': {
                                                            '0%': { transform: 'scale(1)' },
                                                            '50%': { transform: 'scale(1.02)' },
                                                            '100%': { transform: 'scale(1)' }
                                                        }
                                                    }}>
                                                        {i === 0 ? (
                                                            <span style={{ fontWeight: 'bold' }}>{creneau}</span>
                                                        ) : reservation ? (
                                                            <span>{isGroupe ? "GRP" : "RÉSERVÉ"}</span>
                                                        ) : null}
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

            {isMobile && (
                <Typography variant="caption" sx={{ textAlign: 'center', mt: 1, display: 'block' }}>
                    ↻ Faites défiler horizontalement
                </Typography>
            )}
        </Box>
    );
}
