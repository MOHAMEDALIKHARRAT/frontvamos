import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Calendar as CalendarIcon,
  X,
  Trash,
  RefreshCw,
  Info,
  ChevronDown,
  Clock,
  User,
  Euro,
  MapPin,
  PlusCircle,
  FileText,
} from "lucide-react";
import styles from './Calendar.module.css';



export default function Calendar() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState('');
  const [date, setDate] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [selectedEventDetails, setSelectedEventDetails] = useState(null);
  const [emplacementOptions, setEmplacementOptions] = useState([]);
  const [selectedEmplacementName, setSelectedEmplacementName] = useState('');
  const [coursOptions, setCoursOptions] = useState([]);
  const [selectedCoursName, setSelectedCoursName] = useState('');
  const [coachOptions, setCoachOptions] = useState([]);
  const [selectedCoachName, setSelectedCoachName] = useState('');
  const [adherentOptions, setAdherentOptions] = useState([]);
  const [selectedAdherentName, setSelectedAdherentName] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');

  const emptyRes = {
    date: '',
    start_time: '',
    end_time: '',
    status: '',
    clientName: '',
    prix: '',
    emplacementId: ''
  };
  const emptySea = {
    nom: '',
    emplacementId: '',
    coachId: '',
    coursId: '',
    dateSeance: '',
    heureDebut: '',
    heureFin: '',
    prix: '',
    statut: ''
  };
  const [form, setForm] = useState({});

  // Format time to HH:mm:ss
  const formatTime = (time) => (time && time.length === 5 ? `${time}:00` : time);

  // Generate time slots with backend verification
  const generateTimeSlots = async (selectedDate, emplacementId, isReservation) => {
    const slots = [];
    const startHour = 8; // 8:00 AM
    const endHour = 22; // 10:00 PM
    const slotDuration = 60; // 1 hour in minutes

    const endpoint = isReservation ? '/api/reservations/check-emplacement' : '/api/seances/check-emplacement';
    for (let hour = startHour; hour < endHour; hour++) {
      const startTime = `${hour.toString().padStart(2, '0')}:00:00`;
      const endTime = `${(hour + 1).toString().padStart(2, '0')}:00:00`;

      try {
        const { data } = await axios.post(endpoint, {
          emplacementId,
          date: selectedDate,
          start_time: startTime,
          end_time: endTime,
        });
        if (data.message?.includes('disponible') || data.available === true) {
          slots.push(`${startTime.slice(0, 5)}-${endTime.slice(0, 5)}`);
        }
      } catch (err) {
        console.error(`Erreur vérification emplacement [${startTime}-${endTime}]:`, err.response?.data || err.message);
      }
    }
    return slots;
  };

  // Load existing events
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [resList, seaList] = await Promise.all([
          axios.get('/api/reservations'),
          axios.get('/api/seances')
        ]);
        const mapRes = resList.data.map(r => ({
          id: `res-${r.id}`,
          title: `Réservation – ${r.status}`,
          start: r.date || new Date().toISOString().split('T')[0],
          end: r.date || new Date().toISOString().split('T')[0],
          backgroundColor: '#2563eb',
          borderColor: '#2563eb',
          editable: true,
          extendedProps: { 
            type: 'reservation', 
            emplacementId: r.emplacementId, 
            start_time: r.start_time, 
            end_time: r.end_time,
            factureId: r.factureId,
            numero_facture: r.numero_facture,
            montant_total: r.montant_total
          }
        }));
        const mapSea = seaList.data
          .filter((s) => s.dateSeance)
          .map((s) => ({
            id: `sea-${s.id}`,
            title: s.nom || "Séance",
            start: s.dateSeance,
            end: s.dateSeance,
            backgroundColor: '#5CB85C',
            borderColor: '#5CB85C',
            editable: true,
            extendedProps: { 
              type: 'seance', 
              emplacementId: s.emplacementId, 
              coachId: s.coachId, 
              heureDebut: s.heureDebut, 
              heureFin: s.heureFin,
              factureId: s.factureId,
              numero_facture: s.numero_facture,
              montant_total: s.montant_total
            }
          }));

        setEvents([...mapRes, ...mapSea]);
      } catch (err) {
        console.error('Erreur chargement événements:', err);
        setError('Erreur lors du chargement des événements');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Load form options and generate time slots
  useEffect(() => {
    if (showForm) {
      async function fetchOptions() {
        setLoading(true);
        try {
          const promises = [
            axios.get('/api/emplacements' , {
              headers: {
                'Authorization': `Bearer ${token}` 
              }
            }),
            axios.get('/api/cours'   , {
              headers: {
                'Authorization': `Bearer ${token}` 
              }
            } ),
            axios.get('/api/adherents' , {
              headers: {
                'Authorization': `Bearer ${token}` 
              }
            })
          ];
          if (type === 's') {
            promises.push(axios.get(`${import.meta.env.VITE_API_BASE_URL}/coaches`  , {
              headers: {
                'Authorization': `Bearer ${token}` 
              }
            }));
          }
          const responses = await Promise.all(promises);
          const [emplacementResponse, coursResponse, adherentResponse, coachResponse] = responses;
          const emplacements = emplacementResponse.data.map(emp => ({ id: emp.id, nom: emp.nom }));
          setEmplacementOptions(emplacements);
          setCoursOptions(coursResponse.data.map(c => ({ id: c.id, nom: c.nom })));
          setAdherentOptions(adherentResponse.data.map(a => ({
            id: a.id,
            full_name: `${a.prenom} ${a.nom}`
          })));
          if (type === 's') {
            setCoachOptions(coachResponse.data.map(c => ({
              id: c.id,
              full_name: `${c.prenom} ${c.nom}`
            })));
          }
          // Generate time slots when emplacement and date are selected
          if (selectedEmplacementName && (form.date || form.dateSeance)) {
            const selectedEmplacement = emplacements.find(emp => emp.nom === selectedEmplacementName);
            const selectedDate = type === 'r' ? form.date : form.dateSeance;
            const slots = await generateTimeSlots(selectedDate, selectedEmplacement?.id, type === 'r');
            setAvailableTimeSlots(slots);
          }
        } catch (err) {
          console.error('Erreur chargement options:', err);
          setError('Erreur lors de la récupération des options');
        } finally {
          setLoading(false);
        }
      }
      fetchOptions();
    }
  }, [showForm, type, selectedEmplacementName, form.date, form.dateSeance]);

  // Handle event drag and drop
  async function handleEventDrop(info) {
    setLoading(true);
    try {
      const [prefix, id] = info.event.id.split('-');
      const newDate = info.event.startStr.split('T')[0];

      const today = new Date().toISOString().split('T')[0];
      if (newDate < today) {
        setError('Impossible de déplacer vers une date passée');
        info.revert();
        return;
      }

      if (prefix === 'res') {
        const reservation = await axios.get(`/api/reservations/${id}`).then(res => res.data);
        if (!reservation.emplacementId) {
          setError('Emplacement non défini pour cette réservation');
          info.revert();
          return;
        }

        if (!reservation.start_time || !reservation.end_time) {
          setError('Heures de début et de fin requises');
          info.revert();
          return;
        }

        const startTime = formatTime(reservation.start_time);
        const endTime = formatTime(reservation.end_time);
        const { data } = await axios.post('/api/reservations/check-emplacement', {
          emplacementId: reservation.emplacementId,
          date: newDate,
          start_time: startTime,
          end_time: endTime,
        });
        if (!data.message?.includes('disponible') && data.available !== true) {
          setError('Emplacement non disponible pour ce créneau');
          info.revert();
          return;
        }

        await axios.put(`/api/reservations/${id}/date`, { date: newDate });
        setEvents(prevEvents =>
          prevEvents.map(ev =>
            ev.id === info.event.id ? { ...ev, start: newDate, end: newDate } : ev
          )
        );
      } else if (prefix === 'sea') {
        const seance = await axios.get(`/api/seances/${id}`).then(res => res.data);
        if (!seance.emplacementId) {
          setError('Emplacement non défini pour cette séance');
          info.revert();
          return;
        }
        if (!seance.coachId) {
          setError('Coach non défini pour cette séance');
          info.revert();
          return;
        }
        if (!seance.heureDebut || !seance.heureFin) {
          setError('Heures de début et de fin requises');
          info.revert();
          return;
        }

        const startTime = formatTime(seance.heureDebut);
        const endTime = formatTime(seance.heureFin);

        const { data: emplacementData } = await axios.post('/api/seances/check-emplacement', {
          emplacementId: seance.emplacementId,
          date: newDate,
          start_time: startTime,
          end_time: endTime,
        });
        if (!emplacementData.message?.includes('disponible') && emplacementData.available !== true) {
          setError('Emplacement non disponible pour ce créneau');
          info.revert();
          return;
        }

        const { data: coachData } = await axios.post('/api/seances/check-coach', {
          coachId: seance.coachId,
          date: newDate,
          start_time: startTime,
          end_time: endTime,
        });
        if (!coachData.available) {
          setError('Coach non disponible pour ce créneau');
          info.revert();
          return;
        }

        await axios.put(`/api/seances/${id}/date`, { dateSeance: newDate });
        setEvents(prevEvents =>
          prevEvents.map(ev =>
            ev.id === info.event.id ? { ...ev, start: newDate, end: newDate } : ev
          )
        );
      }

      setError('Événement déplacé avec succès');
      setTimeout(() => setError(null), 3000);
    } catch (err) {
      console.error('Erreur handleEventDrop:', err.response?.data || err.message);
      setError(`Erreur: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function onDateClick(info) {
    setDate(info.dateStr);
    setShowForm(true);
    setForm(type === 'r' ? { ...emptyRes, date: info.dateStr } : { ...emptySea, dateSeance: info.dateStr });
    setFormErrors({});
    setSelectedTimeSlot('');
  }

  function validateForm() {
    const errors = {};
    if (type === 'r') {
      if (!form.date) errors.date = 'La date est requise';
      if (!form.status) errors.status = 'Le statut est requis';
      if (!selectedTimeSlot) errors.timeSlot = 'Le créneau horaire est requis';
      if (!selectedEmplacementName) errors.emplacement = 'L’emplacement est requis';
      if (!form.prix) errors.prix = 'Le prix est requis';
    } else {
      if (!form.dateSeance) errors.dateSeance = 'La date est requise';
      if (!form.statut) errors.statut = 'Le statut est requis';
      if (!selectedTimeSlot) errors.timeSlot = 'Le créneau horaire est requis';
      if (!selectedEmplacementName) errors.emplacement = 'L’emplacement est requis';
      if (!selectedCoachName) errors.coach = 'Le coach est requis';
      if (!form.prix) errors.prix = 'Le prix est requis';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function onSubmit() {
    setLoading(true);
    try {
      // Validate form fields
      if (!validateForm()) {
        setError('Veuillez corriger les erreurs dans le formulaire');
        return;
      }

      // Check if the selected date is in the past
      const today = new Date().toISOString().split('T')[0];
      const selectedDate = type === 'r' ? form.date : form.dateSeance;
      if (selectedDate < today) {
        setError('Impossible de créer un événement à une date passée');
        return;
      }

      const selectedAdherent = selectedAdherentName ? adherentOptions.find(a => a.full_name === selectedAdherentName) : null;
      const selectedEmplacement = selectedEmplacementName ? emplacementOptions.find(emp => emp.nom === selectedEmplacementName) : null;
      const selectedCoach = type === 's' && selectedCoachName ? coachOptions.find(c => c.full_name === selectedCoachName) : null;
      const [startTime, endTime] = selectedTimeSlot ? selectedTimeSlot.split('-').map(formatTime) : [null, null];

      if (!startTime || !endTime) {
        setError('Créneau horaire invalide');
        return;
      }

      // Verify emplacement availability
      const checkEndpoint = type === 'r' ? '/api/reservations/check-emplacement' : '/api/seances/check-emplacement';
      const { data: emplacementData } = await axios.post(checkEndpoint, {
        emplacementId: selectedEmplacement.id,
        date: type === 'r' ? form.date : form.dateSeance,
        start_time: startTime,
        end_time: endTime,
      });
      if (emplacementData.message === 'Emplacement indisponible' || (!emplacementData.message?.includes('disponible') && emplacementData.available !== true)) {
        setError(type === 'r' ? 'Emplacement non disponible pour ce créneau' : 'Emplacement déjà réservé');
        return;
      }

      // Verify coach availability for sessions
      if (type === 's') {
        if (!selectedCoach?.id) {
          setError('Coach requis pour la séance');
          return;
        }
        const { data: coachData } = await axios.post('/api/seances/check-coach', {
          coachId: selectedCoach.id,
          date: form.dateSeance,
          start_time: startTime,
          end_time: endTime,
        });
        if (!coachData.available) {
          setError('Coach non disponible pour ce créneau');
          return;
        }
      }

      if (type === 'r') {
        const payload = {
          date: form.date,
          start_time: startTime,
          end_time: endTime,
          status: form.status,
          adherentId: selectedAdherent?.id || null,
          clientName: form.clientName || null,
          prix: parseFloat(form.prix) || null,
          emplacementId: selectedEmplacement.id,
        };
        const { data } = await axios.post('/api/reservations', payload);
        setEvents(e => [...e, {
          id: `res-${data.reservationId}`,
          title: `Réservation – ${payload.status}`,
          start: payload.date,
          end: payload.date,
          backgroundColor: '#2563eb',
          borderColor: '#2563eb',
          editable: true,
          extendedProps: { 
            type: 'reservation', 
            emplacementId: payload.emplacementId, 
            start_time: startTime, 
            end_time: endTime,
            factureId: data.facture_id,
            numero_facture: data.numero_facture,
            montant_total: data.montant_total
          }
        }]);
      } else {
        const selectedCours = selectedCoursName ? coursOptions.find(c => c.nom === selectedCoursName) : null;
        const seancePayload = {
          nom: form.nom || null,
          adherentId: selectedAdherent?.id || null,
          emplacementId: selectedEmplacement.id,
          coachId: selectedCoach.id,
          coursId: selectedCours?.id || null,
          dateSeance: form.dateSeance,
          heureDebut: startTime,
          heureFin: endTime,
          prix: parseFloat(form.prix) || null,
          statut: form.statut,
        };
        const { data: seanceData } = await axios.post('/api/seances', seancePayload);

        setEvents(e => [...e, {
          id: `sea-${seanceData.seanceId}`,
          title: seancePayload.nom || 'Séance',
          start: seancePayload.dateSeance,
          end: seancePayload.dateSeance,
          backgroundColor: '#5CB85C',
          borderColor: '#5CB85C',
          editable: true,
          extendedProps: { 
            type: 'seance', 
            emplacementId: seancePayload.emplacementId, 
            coachId: seancePayload.coachId, 
            heureDebut: startTime, 
            heureFin: endTime,
            factureId: seanceData.facture_id,
            numero_facture: seanceData.numero_facture,
            montant_total: seanceData.montant_total
          }
        }]);
      }
      resetForm();
      setShowForm(false);
      setError('Événement ajouté avec succès');
      setTimeout(() => setError(null), 3000);
    } catch (err) {
      console.error('Erreur création événement:', err.response?.data || err.message);
      setError(`Erreur: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function onAdd() {
    onSubmit();
  }

  async function onEventClick(clickInfo) {
    setLoading(true);
    try {
      const [t, id] = clickInfo.event.id.split('-');
      if (t === 'res') {
        const { data } = await axios.get(`/api/reservations/full-details/${id}`);
        setSelectedEventDetails({ 
          type: 'reservation', 
          data: {
            ...data,
            factureId: data.facture_id || clickInfo.event.extendedProps.factureId,
            numero_facture: data.numero_facture || clickInfo.event.extendedProps.numero_facture,
            montant_total: data.montant_total || clickInfo.event.extendedProps.montant_total
          }
        });
      } else {
        const { data } = await axios.get(`/api/seances/details/${id}`);
        setSelectedEventDetails({ 
          type: 'seance', 
          data: {
            ...data,
            factureId: data.facture_id || clickInfo.event.extendedProps.factureId,
            numero_facture: data.numero_facture || clickInfo.event.extendedProps.numero_facture,
            montant_total: data.montant_total || clickInfo.event.extendedProps.montant_total,
            montant_ht: data.montant_ht,
            montant_tva: data.montant_tva,
            taux_tva: data.taux_tva
          }
        });
      }
      setShowDetails(true);
    } catch (err) {
      console.error('Erreur récupération détails:', err.response?.data || err.message);
      setError(`Erreur détails: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function onDeleteEvent() {
    if (!window.confirm(`Supprimer ${selectedEventDetails.type === 'reservation' ? 'la réservation' : 'la séance'} ?`)) return;
    setLoading(true);
    try {
      const prefix = selectedEventDetails.type === 'reservation' ? 'res' : 'sea';
      const id = selectedEventDetails.data.id;
      if (prefix === 'res') {
        await axios.delete(`/api/reservations/${id}`);
      } else {
        await axios.delete(`/api/seances/${id}`);
      }
      setEvents(e => e.filter(ev => ev.id !== `${prefix}-${id}`));
      setShowDetails(false);
      setSelectedEventDetails(null);
      setError('Événement supprimé avec succès');
      setTimeout(() => setError(null), 3000);
    } catch (err) {
      console.error('Erreur suppression événement:', err.response?.data || err.message);
      setError(`Erreur suppression: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function handleViewInvoice() {
    if (selectedEventDetails?.data?.factureId) {
      navigate(`/factures/${selectedEventDetails.data.factureId}`);
    } else {
      setError('Aucune facture associée à cette séance ou facture ID manquant');
      setTimeout(() => setError(null), 3000);
    }
  }

  function resetForm() {
    setShowForm(false);
    setType('');
    setDate('');
    setForm({});
    setSelectedEmplacementName('');
    setSelectedCoursName('');
    setSelectedCoachName('');
    setSelectedAdherentName('');
    setSelectedTimeSlot('');
    setAvailableTimeSlots([]);
    setFormErrors({});
    setError(null);
  }

  function formatValue(value) {
    return value !== null && value !== undefined ? value : 'N/A';
  }

  return (
    <TooltipProvider>
    
      <div className={styles.container}>
        <Card className={styles.card}>
          <CardHeader className={styles.cardHeader}>
            <CardTitle className={styles.cardTitle}>
              <CalendarIcon className={styles.icon} />
              Calendrier des Événements
            </CardTitle>
          </CardHeader>
          <CardContent className={styles.cardContent}>
            {loading && (
              <div className={styles.loading}>
                <RefreshCw className={styles.loadingIcon} /> Chargement...
              </div>
            )}
            {error && (
              <div className={`${styles.alert} ${error.includes('succès') ? styles.alertSuccess : styles.alertError}`}>
                <Info className={styles.alertIcon} /> {error}
              </div>
            )}

            {/* Calendar Controls */}
            <div className={styles.controls}>
              <Tabs
                defaultValue=""
                onValueChange={(value) => {
                  if (value) {
                    setType(value);
                    setShowForm(true);
                    setForm(value === 'r' ? { ...emptyRes, date } : { ...emptySea, dateSeance: date });
                  }
                }}
                className={styles.tabs}
              >
                <TabsList className={styles.tabsList}>
                  <TabsTrigger value="r" className={styles.tabTrigger}>Réservation</TabsTrigger>
                  <TabsTrigger value="s" className={styles.tabTrigger}>Séance</TabsTrigger>
                </TabsList>
              </Tabs>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                    className={styles.refreshButton}
                  >
                    <RefreshCw className={styles.buttonIcon} /> Recharger
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Rafraîchir le calendrier</p>
                </TooltipContent>
              </Tooltip>
            </div>

            {/* Add Event Form */}
            {showForm && (
              <Card className={styles.formCard}>
                <CardHeader className={styles.formCardHeader}>
                  <CardTitle className={styles.formCardTitle}>
                    {type === 'r' ? 'Nouvelle Réservation' : 'Nouvelle Séance'}
                  </CardTitle>
                </CardHeader>
                <CardContent className={styles.formCardContent}>
                  <div className={styles.formSections}>
                    <fieldset className={styles.fieldset}>
                      <legend className={styles.legend}>
                        <Clock className={styles.sectionIcon} /> Planification
                      </legend>
                      <div className={styles.grid}>
                        <div>
                          <Label className={styles.label}>
                            <CalendarIcon className={styles.labelIcon} /> Date
                          </Label>
                          <Input
                            type="date"
                            className={`${styles.input} ${formErrors.date || formErrors.dateSeance ? styles.inputError : ''}`}
                            value={type === 'r' ? form.date : form.dateSeance}
                            onChange={e => {
                              const newDate = e.target.value;
                              if (type === 'r') setForm(f => ({ ...f, date: newDate }));
                              else setForm(f => ({ ...f, dateSeance: newDate }));
                              if (selectedEmplacementName) {
                                const selectedEmplacement = emplacementOptions.find(emp => emp.nom === selectedEmplacementName);
                                generateTimeSlots(newDate, selectedEmplacement?.id, type === 'r').then(slots => {
                                  setAvailableTimeSlots(slots);
                                  setSelectedTimeSlot('');
                                });
                              }
                            }}
                          />
                          {(formErrors.date || formErrors.dateSeance) && (
                            <p className={styles.errorText}>{formErrors.date || formErrors.dateSeance}</p>
                          )}
                        </div>
                        <div>
                          <Label className={styles.label}>
                            <Clock className={styles.labelIcon} /> Créneau horaire
                          </Label>
                          <Select
                            value={selectedTimeSlot}
                            onValueChange={value => {
                              setSelectedTimeSlot(value);
                              const [startTime, endTime] = value.split('-').map(formatTime);
                              if (type === 'r') {
                                setForm(f => ({ ...f, start_time: startTime, end_time: endTime }));
                              } else {
                                setForm(f => ({ ...f, heureDebut: startTime, heureFin: endTime }));
                              }
                            }}
                            disabled={!selectedEmplacementName || !(form.date || form.dateSeance)}
                          >
                            <SelectTrigger className={`${styles.select} ${formErrors.timeSlot ? styles.selectError : ''}`}>
                              <SelectValue placeholder={selectedEmplacementName && (form.date || form.dateSeance) ? "Sélectionner un créneau" : "Sélectionner date et emplacement d'abord"} />
                            </SelectTrigger>
                            <SelectContent className={styles.selectContent}>
                              {availableTimeSlots.length > 0 ? (
                                availableTimeSlots.map(slot => (
                                  <SelectItem key={slot} value={slot}>{slot}</SelectItem>
                                ))
                              ) : (
                                <div className={styles.noSlots}>Aucun créneau disponible</div>
                              )}
                            </SelectContent>
                          </Select>
                          {formErrors.timeSlot && (
                            <p className={styles.errorText}>{formErrors.timeSlot}</p>
                          )}
                        </div>
                        <div>
                          <Label className={styles.label}>
                            <Info className={styles.labelIcon} /> Statut
                          </Label>
                          <Select
                            value={type === 'r' ? form.status : form.statut}
                            onValueChange={value => {
                              if (type === 'r') setForm(f => ({ ...f, status: value }));
                              else setForm(f => ({ ...f, statut: value }));
                            }}
                          >
                            <SelectTrigger className={`${styles.select} ${formErrors.status || formErrors.statut ? styles.selectError : ''}`}>
                              <SelectValue placeholder="Sélectionner un statut" />
                            </SelectTrigger>
                            <SelectContent className={styles.selectContent}>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          {(formErrors.status || formErrors.statut) && (
                            <p className={styles.errorText}>{formErrors.status || formErrors.statut}</p>
                          )}
                        </div>
                      </div>
                    </fieldset>
                    <fieldset className={styles.fieldset}>
                      <legend className={styles.legend}>
                        <User className={styles.sectionIcon} /> Détails
                      </legend>
                      <div className={styles.grid}>
                        {type === 'r' ? (
                          <>
                            <div>
                              <Label className={styles.label}>
                                <User className={styles.labelIcon} /> Adhérent
                              </Label>
                              <Select value={selectedAdherentName} onValueChange={setSelectedAdherentName}>
                                <SelectTrigger className={styles.select}>
                                  <SelectValue placeholder="Sélectionner un adhérent" />
                                </SelectTrigger>
                                <SelectContent className={styles.selectContent}>
                                  {adherentOptions.map(adherent => (
                                    <SelectItem key={adherent.id} value={adherent.full_name}>
                                      {adherent.full_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <User className={styles.labelIcon} /> Nom du client
                              </Label>
                              <Input
                                type="text"
                                className={styles.input}
                                value={form.clientName}
                                onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))}
                                placeholder="Entrer le nom du client"
                              />
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <Euro className={styles.labelIcon} /> Prix (TND)
                              </Label>
                              <Input
                                type="number"
                                className={`${styles.input} ${formErrors.prix ? styles.inputError : ''}`}
                                value={form.prix}
                                onChange={e => setForm(f => ({ ...f, prix: e.target.value }))}
                                placeholder="Entrer le prix"
                              />
                              {formErrors.prix && (
                                <p className={styles.errorText}>{formErrors.prix}</p>
                              )}
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <MapPin className={styles.labelIcon} /> Emplacement
                              </Label>
                              <Select value={selectedEmplacementName} onValueChange={value => {
                                setSelectedEmplacementName(value);
                                const selectedEmplacement = emplacementOptions.find(emp => emp.nom === value);
                                const selectedDate = type === 'r' ? form.date : form.dateSeance;
                                if (selectedDate) {
                                  generateTimeSlots(selectedDate, selectedEmplacement?.id, type === 'r').then(slots => {
                                    setAvailableTimeSlots(slots);
                                    setSelectedTimeSlot('');
                                  });
                                }
                              }}>
                                <SelectTrigger className={`${styles.select} ${formErrors.emplacement ? styles.selectError : ''}`}>
                                  <SelectValue placeholder="Sélectionner un emplacement" />
                                </SelectTrigger>
                                <SelectContent className={styles.selectContent}>
                                  {emplacementOptions.map(emp => (
                                    <SelectItem key={emp.id} value={emp.nom}>{emp.nom}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {formErrors.emplacement && (
                                <p className={styles.errorText}>{formErrors.emplacement}</p>
                              )}
                            </div>
                          </>
                        ) : (
                          <>
                            <div>
                              <Label className={styles.label}>
                                <Info className={styles.labelIcon} /> Nom de la séance
                              </Label>
                              <Input
                                type="text"
                                className={styles.input}
                                value={form.nom}
                                onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
                                placeholder="Entrer le nom de la séance"
                              />
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <User className={styles.labelIcon} /> Adhérent
                              </Label>
                              <Select value={selectedAdherentName} onValueChange={setSelectedAdherentName}>
                                <SelectTrigger className={styles.select}>
                                  <SelectValue placeholder="Sélectionner un adhérent" />
                                </SelectTrigger>
                                <SelectContent className={styles.selectContent}>
                                  {adherentOptions.map(adherent => (
                                    <SelectItem key={adherent.id} value={adherent.full_name}>
                                      {adherent.full_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <MapPin className={styles.labelIcon} /> Emplacement
                              </Label>
                              <Select value={selectedEmplacementName} onValueChange={value => {
                                setSelectedEmplacementName(value);
                                const selectedEmplacement = emplacementOptions.find(emp => emp.nom === value);
                                const selectedDate = type === 'r' ? form.date : form.dateSeance;
                                if (selectedDate) {
                                  generateTimeSlots(selectedDate, selectedEmplacement?.id, type === 'r').then(slots => {
                                    setAvailableTimeSlots(slots);
                                    setSelectedTimeSlot('');
                                  });
                                }
                              }}>
                                <SelectTrigger className={`${styles.select} ${formErrors.emplacement ? styles.selectError : ''}`}>
                                  <SelectValue placeholder="Sélectionner un emplacement" />
                                </SelectTrigger>
                                <SelectContent className={styles.selectContent}>
                                  {emplacementOptions.map(emp => (
                                    <SelectItem key={emp.id} value={emp.nom}>{emp.nom}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {formErrors.emplacement && (
                                <p className={styles.errorText}>{formErrors.emplacement}</p>
                              )}
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <User className={styles.labelIcon} /> Coach
                              </Label>
                              <Select value={selectedCoachName} onValueChange={setSelectedCoachName}>
                                <SelectTrigger className={`${styles.select} ${formErrors.coach ? styles.selectError : ''}`}>
                                  <SelectValue placeholder="Sélectionner un coach" />
                                </SelectTrigger>
                                <SelectContent className={styles.selectContent}>
                                  {coachOptions.map(coach => (
                                    <SelectItem key={coach.id} value={coach.full_name}>
                                      {coach.full_name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              {formErrors.coach && (
                                <p className={styles.errorText}>{formErrors.coach}</p>
                              )}
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <Info className={styles.labelIcon} /> Cours
                              </Label>
                              <Select value={selectedCoursName} onValueChange={setSelectedCoursName}>
                                <SelectTrigger className={styles.select}>
                                  <SelectValue placeholder="Sélectionner un cours" />
                                </SelectTrigger>
                                <SelectContent className={styles.selectContent}>
                                  {coursOptions.map(cours => (
                                    <SelectItem key={cours.id} value={cours.nom}>{cours.nom}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label className={styles.label}>
                                <Euro className={styles.labelIcon} /> Prix (TND)
                              </Label>
                              <Input
                                type="number"
                                className={`${styles.input} ${formErrors.prix ? styles.inputError : ''}`}
                                value={form.prix}
                                onChange={e => setForm(f => ({ ...f, prix: e.target.value }))}
                                placeholder="Entrer le prix"
                              />
                              {formErrors.prix && (
                                <p className={styles.errorText}>{formErrors.prix}</p>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </fieldset>
                  </div>
                  <div className={styles.formButtons}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="outline"
                          onClick={resetForm}
                          className={styles.cancelButton}
                        >
                          <X className={styles.buttonIcon} /> Annuler
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Annuler et réinitialiser le formulaire</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={onAdd}
                          disabled={loading}
                          className={styles.submitButton}
                        >
                          <PlusCircle className={styles.buttonIcon} /> Ajouter
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Ajouter l'événement</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Event Details Modal */}
            <Dialog open={showDetails} onOpenChange={setShowDetails}>
              <DialogContent className={styles.dialogContent}>
                <DialogHeader>
                  <DialogTitle className={styles.dialogTitle}>
                    <Info className={styles.dialogIcon} />
                    Détails {selectedEventDetails?.type === 'reservation' ? 'de la Réservation' : 'de la Séance'}
                  </DialogTitle>
                </DialogHeader>
                {selectedEventDetails && (
                  <div className={styles.dialogBody}>
                    <Collapsible defaultOpen>
                      <CollapsibleTrigger className={styles.collapsibleTrigger}>
                        <ChevronDown className={styles.collapsibleIcon} /> Informations Générales
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className={styles.detailGrid}>
                         
                          {selectedEventDetails.type === 'reservation' ? (
                            <>
                              <div>
                                <Label className={styles.detailLabel}>Date</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.date)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Heure de début</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.start_time)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Heure de fin</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.end_time)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Statut</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.status)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Nom du client</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.clientName)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Prix (TND)</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.prix)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Emplacement</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.emplacement_nom)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Adhérent</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.adherent_nom ? `${selectedEventDetails.data.adherent_prenom} ${selectedEventDetails.data.adherent_nom}` : 'N/A')}</p>
                              </div>
                            </>
                          ) : (
                            <>
                              <div>
                                <Label className={styles.detailLabel}>Nom</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.nom)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Date</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.dateSeance)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Heure de début</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.heureDebut)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Heure de fin</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.heureFin)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Statut</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.statut)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Prix (TND)</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.prix)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Cours</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.cours_nom)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Coach</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.coach_nom)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Emplacement</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.emplacement_nom)}</p>
                              </div>
                              <div>
                                <Label className={styles.detailLabel}>Adhérent</Label>
                                <p className={styles.detailText}>{formatValue(selectedEventDetails.data.adherent_nom ? `${selectedEventDetails.data.adherent_prenom} ${selectedEventDetails.data.adherent_nom}` : 'N/A')}</p>
                              </div>
                            </>
                          )}
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                )}
                <DialogFooter className={styles.dialogFooter}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        onClick={handleViewInvoice}
                        disabled={selectedEventDetails?.type === 'seance' && !selectedEventDetails?.data?.factureId}
                        className={styles.viewInvoiceButton}
                      >
                        <FileText className={styles.buttonIcon} /> Voir Facture
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{selectedEventDetails?.type === 'seance' && !selectedEventDetails?.data?.factureId ? 'Aucune facture disponible' : 'Voir les détails de la facture'}</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="destructive"
                        onClick={onDeleteEvent}
                        disabled={loading}
                        className={styles.deleteButton}
                      >
                        <Trash className={styles.buttonIcon} /> Supprimer
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Supprimer cet événement</p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        onClick={() => setShowDetails(false)}
                        disabled={loading}
                        className={styles.closeButton}
                      >
                        <X className={styles.buttonIcon} /> Fermer
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Fermer les détails</p>
                    </TooltipContent>
                  </Tooltip>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Calendar */}
            <Card className={styles.calendarCard}>
              <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                events={events}
                dateClick={onDateClick}
                eventClick={onEventClick}
                eventDrop={handleEventDrop}
                editable
                selectable
                height="auto"
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,dayGridWeek'
                }}
                locale="fr"
                buttonText={{
                  today: 'Aujourd’hui',
                  month: 'Mois',
                  week: 'Semaine'
                }}
                eventDisplay="block"
                eventBorderColor="transparent"
                dayMaxEventRows={3}
                moreLinkContent={({ num }) => `+${num} autres`}
                moreLinkClassNames="text-blue-600 hover:underline cursor-pointer"
                eventContent={renderEventContent}
              />
            </Card>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );

  function renderEventContent(eventInfo) {
    return (
      <div className={styles.eventContent}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={styles.eventTitle}>{eventInfo.event.title}</span>
          </TooltipTrigger>
          <TooltipContent className={styles.tooltipContent}>
            <p>{eventInfo.event.title}</p>
            <p>Type: {eventInfo.event.extendedProps.type === 'reservation' ? 'Réservation' : 'Séance'}</p>
            <p>Date: {eventInfo.event.startStr.split('T')[0]}</p>
            <p>Numéro de facture: {formatValue(eventInfo.event.extendedProps.numero_facture)}</p>
            <p>Montant total: {formatValue(eventInfo.event.extendedProps.montant_total)} TND</p>
          </TooltipContent>
        </Tooltip>
      </div>
    );
  }
}