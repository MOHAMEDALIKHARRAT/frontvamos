import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  CircularProgress,
  Alert,
  Stack,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  ListItemAvatar,
  ListItemText,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Snackbar
} from '@mui/material';
import {
  ArrowBack,
  Group,
  Person,
  Place,
  Email,
  Phone,
  Visibility,
  Note,
  EditCalendar,
  Edit,
  Star,
  Search,
  SwapHoriz
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Calendar from './Calendar';
import PresenceModal from './PresenceModal';
import PrintGroupeAdherents from './PrintGroupeAdherents';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logoVamos from '../../assets/logo.png';

export default function GroupeDetails() {
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const token = localStorage.getItem('authToken');
  const { idGroupe, idEcole } = useParams();
  const navigate = useNavigate();
  const userRole = (localStorage.getItem('userRole') || '').toLowerCase();
  const canViewAdherentsTable = ['admin', 'coach', 'recepcioniste', 'receptionist'].includes(userRole);
  const canEditAbonnementInfo = ['admin', 'recepcioniste', 'receptionist'].includes(userRole);
  const [groupe, setGroupe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCoaches, setSelectedCoaches] = useState([]);
  const [selectedAdherents, setSelectedAdherents] = useState([]);
  const [selectedEmplacement, setSelectedEmplacement] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [adherents, setAdherents] = useState([]);
  const [adherentsLoading, setAdherentsLoading] = useState(false);
  const [sportId, setSportId] = useState(1);


  // ÉTATS MIS À JOUR POUR LA MODALE DE MODIFICATION
  const [modifyInfoModalOpen, setModifyInfoModalOpen] = useState(false);
  const [selectedAdherent, setSelectedAdherent] = useState(null);
  const [newDateFin, setNewDateFin] = useState('');
  const [newRemarque, setNewRemarque] = useState('');
  const [modifyInfoLoading, setModifyInfoLoading] = useState(false);
  const [modifyInfoError, setModifyInfoError] = useState(null);
  const [modifyInfoSuccess, setModifyInfoSuccess] = useState(false);

  // ÉTATS POUR LA GESTION DES PRÉSENCES
  const [presenceModalOpen, setPresenceModalOpen] = useState(false);
  const [currentReservation, setCurrentReservation] = useState(null);
  const [presences, setPresences] = useState([]);
  const [groupeCoach, setGroupeCoach] = useState([]);
  const [presenceLoading, setPresenceLoading] = useState(false);

  // ÉTATS POUR LA LISTE DE PRÉSENCE (Tab 1)
  const [attendanceData, setAttendanceData] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [attendanceStartDate, setAttendanceStartDate] = useState('');
  const [attendanceEndDate, setAttendanceEndDate] = useState('');

  // ÉTATS POUR LE CHANGEMENT DE GROUPE
  const [changeGroupeModalOpen, setChangeGroupeModalOpen] = useState(false);
  const [selectedAdherentForChange, setSelectedAdherentForChange] = useState(null);
  const [changeGroupeLoading, setChangeGroupeLoading] = useState(false);
  const [changeGroupeError, setChangeGroupeError] = useState(null);
  const [changeGroupeSuccess, setChangeGroupeSuccess] = useState(false);
  const [ecolesList, setEcolesList] = useState([]);
  const [groupesList, setGroupesList] = useState([]);
  const [newEcoleId, setNewEcoleId] = useState('');
  const [newGroupeId, setNewGroupeId] = useState('');



  // Styles pour les couleurs
  // Styles pour les couleurs et le design premium
  const styles = {
    glass: {
      background: 'rgba(255, 255, 255, 0.7)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
    },
    primary: {
      color: "#D9D932", // Jaune principal
      light: "#F2F2A1",
      dark: "#252501",
      hover: "#C4C42D",
      gradient: 'linear-gradient(135deg, #D9D932 0%, #B8B82A 100%)'
    },
    neutral: {
      white: "#FFFFFF",
      gray50: "#F9FAFB",
      gray100: "#F3F4F6",
      gray200: "#E5E7EB",
      gray300: "#D1D5DB",
      gray400: "#9CA3AF",
      gray500: "#6B7280",
      gray600: "#4B5563",
      gray700: "#374151",
      gray800: "#1F2937",
      gray900: "#111827",
    },
    state: {
      success: "#10B981",
      error: "#EF4444",
      warning: "#F59E0B",
      info: "#3B82F6",
    }
  };

  const responsiveSpacing = { xs: 2, sm: 3, md: 4 };

  // États pour la pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // État pour la recherche coach et membre
  const [coachSearchQuery, setCoachSearchQuery] = useState("");
  const [memberSearchQuery, setMemberSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(0);

  // État pour le snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fonction pour afficher le snackbar
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  useEffect(() => {
    const fetchGroupe = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/groups/${idGroupe}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setGroupe(response.data);

        // Sélectionner automatiquement le premier emplacement de type "reservation" par défaut
        const emplacementsReservation = response.data?.emplacements?.filter(e => e.type === 'reservation') || [];
        if (emplacementsReservation.length > 0) {
          const firstEmplacement = emplacementsReservation[0];
          setSelectedEmplacement(firstEmplacement);

          // Déterminer le sport en fonction du nom de l'emplacement
          if (firstEmplacement.nom.toLowerCase().includes('tennis')) {
            setSportId(3);
          } else if (firstEmplacement.nom.toLowerCase().includes('football')) {

            setSportId(2);
          }

          // Charger les réservations pour le premier emplacement
          setReservationsLoading(true);
          try {
            const reservationsResponse = await axios.get(`${API_BASE_URL}/api/reservation/res?idEmplacement=${firstEmplacement.id}`, {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            setReservations(reservationsResponse.data);
          } catch (err) {
            console.error("Erreur lors du chargement des réservations:", err);
          } finally {
            setReservationsLoading(false);
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGroupe();
  }, [idGroupe]);

  useEffect(() => {
    const fetchAdherents = async () => {
      setAdherentsLoading(true);
      try {
        const date = new Date().toISOString().split('T')[0];
        const response = await axios.get(
          `${API_BASE_URL}/api/adherents/groupe/${idGroupe}/date/${date}/ecole/${idEcole}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
        );
        setAdherents(response.data || []);
      } catch (err) {
        setError("Erreur lors du chargement des adhérents");
        setAdherents([]);
      } finally {
        setAdherentsLoading(false);
      }
    };

    fetchAdherents();
  }, [idGroupe, idEcole]);

  // Fetch Attendance Data
  useEffect(() => {
    if (activeTab === 1 && idGroupe && idEcole) {
      const fetchAttendance = async () => {
        setAttendanceLoading(true);
        try {
          const response = await axios.get(`${API_BASE_URL}/api/groups/${idGroupe}/attendance?cours_id=${idEcole}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          setAttendanceData(response.data);
        } catch (err) {
          console.error("Erreur lors du chargement des présences:", err);
          showSnackbar("Erreur lors du chargement des présences", "error");
        } finally {
          setAttendanceLoading(false);
        }
      };
      fetchAttendance();
    }
  }, [activeTab, idGroupe, idEcole]);

  // Parse DD/MM/YYYY text date to a Date object 
  const parseDateStr = (dateStr) => {
    if (!dateStr) return null;
    const match = dateStr.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (match) {
      return new Date(`${match[3]}-${match[2]}-${match[1]}`);
    }
    return null;
  };

  // Traitement des données pour la table de présence
  const getProcessedAttendance = () => {
    // Filtrage par dates
    const filteredRecord = attendanceData.filter(item => {
      if (!item.date_reservation) return true;
      const rDate = parseDateStr(item.date_reservation);
      if (!rDate) return true;

      let startMatch = true;
      let endMatch = true;
      if (attendanceStartDate) {
        startMatch = rDate >= new Date(attendanceStartDate);
      }
      if (attendanceEndDate) {
        endMatch = rDate <= new Date(attendanceEndDate);
      }
      return startMatch && endMatch;
    });

    // Extraction des dates uniques pour les colonnes
    let uniqueDates = [...new Set(filteredRecord.filter(d => d.date_reservation).map(d => d.date_reservation))];
    uniqueDates.sort((a, b) => {
      const dateA = parseDateStr(a);
      const dateB = parseDateStr(b);
      if (dateA && dateB) return dateA - dateB;
      return 0;
    });

    // Groupement par adhérent
    const adherentsMap = {};
    filteredRecord.forEach(row => {
      if (!row.adherent_id) return;
      if (!adherentsMap[row.adherent_id]) {
        adherentsMap[row.adherent_id] = {
          id: row.adherent_id,
          nom: row.nom_adherent,
          prenom: row.prenom_adherent,
          annee: row.annee_naissance_adherent,
          finAbon: row.date_expiration_abonnement ? row.date_expiration_abonnement.split('T')[0] : '-',
          presences: {}
        };
      }
      if (row.date_reservation && row.present === 1) {
        const currentCount = adherentsMap[row.adherent_id].presences[row.date_reservation] || 0;
        adherentsMap[row.adherent_id].presences[row.date_reservation] = currentCount + 1;
      }
    });

    // Les transformer en tableau et trier par nom
    const pivotData = Object.values(adherentsMap);
    pivotData.sort((a, b) => a.nom?.localeCompare(b.nom));

    return { uniqueDates, pivotData };
  };

  const { uniqueDates: attendanceDates, pivotData: attendancePivot } = getProcessedAttendance();

  // Export PDF / Impression
  const generateAttendancePDF = (print = false) => {
    if (print) {
      // Create HTML content with logo for printing
      const printContent = `
          <!DOCTYPE html>
          <html>
          <head>
              <title>Liste de Présence - ${groupe?.nom}</title>
              <meta charset="UTF-8">
              <style>
                  body { margin: 10px; font-family: Arial, sans-serif; font-size: 10px; background: white; color: black; -webkit-print-color-adjust: exact; }
                  .print-header { text-align: center; margin-top: 30px; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #333; }
                  .logo-container { display: flex; align-items: center; justify-content: center; margin-bottom: 10px; }
                  .logo { width: 100px; height: 100px; margin-right: 10px; object-fit: contain; }
                  .header-text { text-align: center; }
                  .print-header h1 { color: #333; margin: 0 0 5px 0; font-size: 16px; }
                  .print-header h2 { color: #666; margin: 3px 0; font-size: 12px; }
                  .print-table { width: 100%; border-collapse: collapse; font-size: 9px; }
                  .print-table th { background-color: #f5f5f5 !important; color: #333 !important; font-weight: bold; padding: 4px 2px; border: 1px solid #ddd; text-align: center; }
                  .print-table th:nth-child(2) { text-align: left; }
                  .print-table td { padding: 3px 2px; border: 1px solid #ddd; text-align: center; vertical-align: middle; }
                  .print-table td:nth-child(2) { text-align: left; }
                  .print-table tr:nth-child(even) { background-color: #f9f9f9 !important; }
                  .present { font-weight: bold; }
                  @media print {
                      @page { size: landscape; margin: 0 !important; }
                      body { margin: 10mm !important; padding: 10px !important; }
                  }
              </style>
          </head>
          <body>
              <div class="print-header">
                  <div class="logo-container">
                      <img src="${logoVamos}" alt="Logo Vamos" class="logo" />
                      <div class="header-text">
                          <h1>Liste de Présence - Groupe: ${groupe?.nom}</h1>
                          <h2>Période: ${attendanceStartDate ? new Date(attendanceStartDate).toLocaleDateString('fr-FR') : 'Toutes'} au ${attendanceEndDate ? new Date(attendanceEndDate).toLocaleDateString('fr-FR') : 'Toutes'}</h2>
                          <p>Date d'impression: ${new Date().toLocaleDateString('fr-FR')}</p>
                      </div>
                  </div>
              </div>

              <table class="print-table">
                  <thead>
                      <tr>
                          <th>N°</th>
                          <th>Nom & Prénom</th>
                          <th>Année</th>
                          ${attendanceDates.map(d => `<th>${d.match(/\d{2}\/\d{2}/) ? d.match(/\d{2}\/\d{2}/)[0] : d}</th>`).join('')}
                          <th>Fin Abon</th>
                      </tr>
                  </thead>
                  <tbody>
                      ${attendancePivot.map((row, index) => `
                          <tr>
                              <td>${index + 1}</td>
                              <td>${row.nom} ${row.prenom}</td>
                              <td>${row.annee || '-'}</td>
                              ${attendanceDates.map(date => { const count = row.presences[date]; const label = count ? (count > 1 ? count + 'P' : 'P') : '-'; return `<td class="${count ? 'present' : ''}">${label}</td>`; }).join('')}
                              <td>${row.finAbon}</td>
                          </tr>
                      `).join('')}
                  </tbody>
              </table>
          </body>
          </html>
      `;
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert("Veuillez autoriser les pop-ups pour l'impression");
        return;
      }
      printWindow.document.write(printContent);
      printWindow.document.title = "Liste de Présence";
      printWindow.document.close();
      printWindow.onload = function () {
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
          printWindow.onafterprint = function () { printWindow.close(); };
          setTimeout(() => { if (!printWindow.closed) printWindow.close(); }, 1000);
        }, 500);
      };
      return;
    }

    const img = new Image();
    img.src = logoVamos;

    const finalizePDF = (imgData) => {
      const doc = new jsPDF('landscape');

      if (imgData) {
        doc.addImage(imgData, 'PNG', 14, 10, 25, 25);
      }

      doc.setFontSize(16);
      doc.text(`Liste de Présence - ${groupe?.nom || 'Groupe'}`, imgData ? 45 : 14, 20);

      doc.setFontSize(11);
      const periodText = `Période: ${attendanceStartDate || 'Toutes'} au ${attendanceEndDate || 'Toutes'}`;
      doc.text(periodText, imgData ? 45 : 14, 28);

      const head = [
        ['N°', 'Nom & Prénom', 'Année', ...attendanceDates.map(d => d.match(/\d{2}\/\d{2}/) ? d.match(/\d{2}\/\d{2}/)[0] : d), 'Fin Abon']
      ];

      const body = attendancePivot.map((adherent, index) => {
        const row = [
          index + 1,
          `${adherent.nom} ${adherent.prenom}`,
          adherent.annee || '-',
        ];

        attendanceDates.forEach(date => {
          const count = adherent.presences[date];
          row.push(count ? (count > 1 ? count + 'P' : 'P') : '-');
        });

        row.push(adherent.finAbon);
        return row;
      });

      doc.autoTable({
        startY: imgData ? 40 : 35,
        head: head,
        body: body,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2, halign: 'center' },
        columnStyles: {
          0: { halign: 'center' },
          1: { halign: 'left' }
        },
        headStyles: { fillColor: [217, 217, 50], textColor: [37, 37, 1] }
      });

      doc.save(`Presence_${groupe?.nom}_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      let imgData;
      try {
        imgData = canvas.toDataURL('image/png');
      } catch (e) {
        imgData = null; // Canvas error
      }
      finalizePDF(imgData);
    };

    img.onerror = () => {
      // Fallback si l'image ne charge pas
      finalizePDF(null);
    };
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Fonction pour vérifier si l'abonnement est actif
  const isAbonnementActif = (adherent) => {
    const dateExpiration = adherent.date_expiration_abonnement;
    if (!dateExpiration || dateExpiration === '-') return false;

    try {
      const expiration = new Date(dateExpiration);
      const aujourdhui = new Date();
      return expiration >= aujourdhui;
    } catch {
      return false;
    }
  };

  const fetchReservations = async (emplacementId) => {
    setReservationsLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/reservation/res?idEmplacement=${emplacementId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setReservations(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setReservationsLoading(false);
    }
  };

  const handleEmplacementChange = (emplacementId) => {
    const emp = groupe.emplacements.find(e => e.id === emplacementId);
    if (emp.nom.toLowerCase().includes('tennis')) {
      setSportId(3)
    } else if (emp.nom.toLowerCase().includes('football')) {
      setSportId(2)
    }
    setSelectedEmplacement(emp);

    if (emp) {
      fetchReservations(emp.id);
    }
  };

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

  const handleSaveReservation = async (reservationData) => {
    // Convertir la date de réservation
    const dateDeReservation = convertirDateDeReservation(reservationData);

    // Créer l'objet complet avec la date convertie
    const reservationComplete = {
      ...reservationData,
      dateDeReservation,
      sportId
    };

    try {
      if (reservationData.id) {
        // Mise à jour
        await axios.put(`${API_BASE_URL}/api/reservation/res/${reservationData.id}`,
          reservationComplete,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
      } else {
        // Création
        await axios.post(`${API_BASE_URL}/api/reservation/resNew`,
          reservationComplete,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
      }
      await fetchReservations(selectedEmplacement.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelReservation = async (currentReservation) => {
    // Calculer dateDeReservation à partir des données de la réservation
    const dateDeReservation = convertirDateDeReservation(currentReservation);
    const terrain = currentReservation.terrain;

    try {
      await axios.delete(
        `${API_BASE_URL}/api/reservation/res/${currentReservation.id}?idEmplacement=${selectedEmplacement.id}&sportId=${sportId}&dateDeReservation=${encodeURIComponent(dateDeReservation)}&terrain=${terrain}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      await fetchReservations(selectedEmplacement.id);
    } catch (err) {
      setError(err.message);
    }
  };

  // FONCTIONS POUR LA GESTION DES PRÉSENCES
  const handleReservationClick = async (reservation) => {
    setCurrentReservation(reservation);
    setPresenceLoading(true);

    try {
      // Charger les adhérents avec leur statut de présence pour cette réservation
      const adherentsWithPresence = adherents.map(adherent => ({
        ...adherent,
        present: false // Par défaut absent, sera mis à jour par l'API si déjà marqué présent
      }));

      // Charger les coachs avec leur statut de présence
      const coachesWithPresence = groupe.coaches?.map(coach => ({
        ...coach,
        present: false // Par défaut absent
      })) || [];

      // Récupérer les présences existantes depuis l'API
      try {
        const [adherentsRes, coachesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/reservation/${reservation.id}/adherents`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/api/reservation/${reservation.id}/coaches`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        const existingAdherents = adherentsRes.data || [];
        const existingCoaches = coachesRes.data || [];

        // Mettre à jour les adhérents avec les présences existantes
        adherentsWithPresence.forEach(adherent => {
          const found = existingAdherents.find(p => p.id === adherent.id);
          if (found) {
            adherent.present = found.present === 1;
          }
        });

        // Mettre à jour les coachs avec les présences existantes
        coachesWithPresence.forEach(coach => {
          const found = existingCoaches.find(p => p.id === coach.id);
          if (found) {
            coach.present = found.present === 1;
          }
        });
      } catch (err) {
        console.log("Erreur lors du chargement des présences existantes:");
      }

      setPresences(adherentsWithPresence);
      setGroupeCoach(coachesWithPresence);
      setPresenceModalOpen(true);
    } catch (err) {
      setError("Erreur lors du chargement des présences");
    } finally {
      setPresenceLoading(false);
    }
  };

  const handleTogglePresence = (adherentId) => {
    setPresences(prev =>
      prev.map(adherent =>
        adherent.id === adherentId
          ? { ...adherent, present: !adherent.present }
          : adherent
      )
    );
  };

  const handleToggleCoachPresence = (coachId) => {
    setGroupeCoach(prev =>
      prev.map(coach =>
        coach.id === coachId
          ? { ...coach, present: !coach.present }
          : coach
      )
    );
  };

  const handleSavePresences = () => {
    // Recharger les réservations après sauvegarde
    if (selectedEmplacement) {
      fetchReservations(selectedEmplacement.id);
    }
  };

  const handleClosePresenceModal = () => {
    setPresenceModalOpen(false);
    setCurrentReservation(null);
  };

  // Gestion de la pagination
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 25));
    setPage(0);
  };

  // Adhérents filtrés pour admin/receptioniste
  const filteredAdherents = adherents.filter(a => {
    if (!memberSearchQuery) return true;
    const q = memberSearchQuery.toLowerCase();
    return (a.nom?.toLowerCase().includes(q) ||
      a.prenom?.toLowerCase().includes(q) ||
      a.phone?.toLowerCase().includes(q));
  });

  // Adhérents paginés
  const paginatedAdherents = filteredAdherents.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleViewProfile = (adherent) => {
    if (adherent && adherent.id) {
      navigate(`/profile/${adherent.id}`);
    } else {
      console.error("Cannot navigate to profile: Adherent ID is missing", adherent);
      showSnackbar("Erreur: ID de l'adhérent manquant", "error");
    }
  };

  // FONCTIONS MISES À JOUR POUR LA MODIFICATION DES INFORMATIONS
  const handleOpenModifyInfoModal = (adherent) => {
    setSelectedAdherent(adherent);
    setNewDateFin(adherent.date_expiration_abonnement ?
      adherent.date_expiration_abonnement.split('T')[0] : '');
    setNewRemarque(adherent.remarque || '');
    setModifyInfoError(null);
    setModifyInfoSuccess(false);
    setModifyInfoModalOpen(true);
  };

  const handleCloseModifyInfoModal = () => {
    setModifyInfoModalOpen(false);
    setSelectedAdherent(null);
    setNewDateFin('');
    setNewRemarque('');
    setModifyInfoError(null);
    setModifyInfoSuccess(false);
  };

  const handleModifyInfo = async () => {
    if (!selectedAdherent || !newDateFin) {
      setModifyInfoError("Veuillez remplir tous les champs obligatoires");
      return;
    }

    setModifyInfoLoading(true);
    setModifyInfoError(null);

    try {
      // Utiliser l'ID d'abonnement de l'adhérent
      const abonnementId = selectedAdherent.abonnement_id;

      if (!abonnementId) {
        setModifyInfoError("Aucun abonnement trouvé pour cet adhérent");
        setModifyInfoLoading(false);
        return;
      }

      // Appel API pour mettre à jour la date de fin et la remarque
      const response = await axios.patch(
        `${API_BASE_URL}/api/abnmts/${abonnementId}/modify-info`,
        {
          date_fin: newDateFin,
          remarque: newRemarque
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setModifyInfoSuccess(true);

        // Mettre à jour la liste des adhérents
        setAdherents(prevAdherents =>
          prevAdherents.map(adherent =>
            adherent.id === selectedAdherent.id
              ? {
                ...adherent,
                date_expiration_abonnement: `${newDateFin}T23:00:00.000Z`,
                remarque: newRemarque
              }
              : adherent
          )
        );

        setTimeout(() => {
          handleCloseModifyInfoModal();
        }, 2000);
      }
    } catch (err) {
      setModifyInfoError(err.response?.data?.message || "Erreur serveur");
    } finally {
      setModifyInfoLoading(false);
    }
  };

  // FONCTIONS POUR LE CHANGEMENT DE GROUPE
  const handleOpenChangeGroupeModal = async (adherent) => {
    setSelectedAdherentForChange(adherent);
    setNewEcoleId(adherent.ecole_id || idEcole);
    setNewGroupeId(adherent.groupe_id || idGroupe);
    setChangeGroupeError(null);
    setChangeGroupeSuccess(false);
    setChangeGroupeModalOpen(true);

    if (ecolesList.length === 0 || groupesList.length === 0) {
      try {
        const [ecolesRes, groupesRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/ecole`, { headers: { 'Authorization': `Bearer ${token}` } }),
          axios.get(`${API_BASE_URL}/api/groups`, { headers: { 'Authorization': `Bearer ${token}` } })
        ]);
        setEcolesList(ecolesRes.data);
        setGroupesList(groupesRes.data);
      } catch (err) {
        setChangeGroupeError("Erreur lors du chargement des écoles et groupes.");
      }
    }
  };

  const handleCloseChangeGroupeModal = () => {
    setChangeGroupeModalOpen(false);
    setSelectedAdherentForChange(null);
    setNewEcoleId('');
    setNewGroupeId('');
    setChangeGroupeError(null);
    setChangeGroupeSuccess(false);
  };

  const handleChangeGroupeSubmit = async () => {
    if (!newEcoleId || !newGroupeId) {
      setChangeGroupeError("Veuillez sélectionner une école et un groupe.");
      return;
    }

    setChangeGroupeLoading(true);
    setChangeGroupeError(null);

    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/adherents/${selectedAdherentForChange.id}/change-groupe`,
        { ecole_id: newEcoleId, groupe_id: newGroupeId },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.data.success) {
        setChangeGroupeSuccess(true);
        // Retirer l'adhérent de la liste actuelle car il a changé de groupe
        setAdherents(prev => prev.filter(a => a.id !== selectedAdherentForChange.id));

        setTimeout(() => {
          handleCloseChangeGroupeModal();
        }, 1500);
      }
    } catch (err) {
      setChangeGroupeError(err.response?.data?.message || "Erreur serveur lors du changement de groupe");
    } finally {
      setChangeGroupeLoading(false);
    }
  };




  if (loading) return (
    <Container maxWidth="md" sx={{
      py: 4,
      display: 'flex',
      justifyContent: 'center',
      backgroundColor: styles.neutral.white
    }}>
      <CircularProgress sx={{ color: styles.primary.color }} />
    </Container>
  );

  if (error) return (
    <Container maxWidth="md" sx={{ py: 4, backgroundColor: styles.neutral.white }}>
      <Alert severity="error" sx={{
        backgroundColor: `${styles.state.error}20`,
        color: styles.state.error,
        border: `1px solid ${styles.state.error}40`
      }}>
        {error}
      </Alert>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{
          mt: 2,
          color: styles.primary.dark,
          borderColor: styles.primary.color,
          '&:hover': {
            backgroundColor: styles.primary.light
          }
        }}
        variant="outlined"
      >
        RETOUR
      </Button>
    </Container>
  );

  if (!groupe) return (
    <Container maxWidth="md" sx={{
      py: 4,
      backgroundColor: styles.neutral.white
    }}>
      <Typography sx={{ color: styles.neutral.gray700 }}>
        Aucune donnée disponible
      </Typography>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{
          mt: 2,
          color: styles.primary.dark,
          borderColor: styles.primary.color,
          '&:hover': {
            backgroundColor: styles.primary.light
          }
        }}
        variant="outlined"
      >
        RETOUR
      </Button>
    </Container>
  );

  return (
    <Box sx={{
      width: "100%",
      p: responsiveSpacing,
      backgroundColor: styles.neutral.gray50,
      minHeight: '100vh'
    }}>
      {/* Modale pour modifier les informations */}
      <Dialog
        open={modifyInfoModalOpen}
        onClose={handleCloseModifyInfoModal}
        maxWidth="sm"
        fullWidth
        disableRestoreFocus
        disableEnforceFocus
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: `2px solid ${styles.primary.color}`,
            backgroundColor: styles.neutral.white,
            position: 'relative',
            zIndex: 1300
          }
        }}
      >
        <DialogTitle sx={{
          backgroundColor: styles.primary.color,
          color: styles.neutral.white,
          textAlign: 'center',
          fontWeight: 'bold',
          py: 2,
          borderBottom: `2px solid ${styles.neutral.white}`
        }}>
          <Edit sx={{ mr: 1, verticalAlign: 'middle' }} />
          Modifier les informations
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {selectedAdherent && (
            <Box>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                mb: 3,
                p: 2,
                backgroundColor: styles.primary.light,
                borderRadius: 2,
                border: `1px solid ${styles.primary.color}`
              }}>
                <Avatar
                  sx={{
                    width: 50,
                    height: 50,
                    bgcolor: styles.primary.color,
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: styles.neutral.white
                  }}
                >
                  {selectedAdherent.prenom?.charAt(0)}{selectedAdherent.nom?.charAt(0)}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ color: styles.neutral.gray800, fontWeight: 'bold' }}>
                    {selectedAdherent.prenom} {selectedAdherent.nom}
                  </Typography>
                  <Typography variant="body2" sx={{ color: styles.neutral.gray600 }}>
                    {selectedAdherent.email || 'Aucun email'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: styles.neutral.gray500, display: 'block', mt: 0.5 }}>
                    ID Abonnement: {selectedAdherent.abonnement_id || 'N/A'}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography variant="body1" sx={{
                  color: styles.neutral.gray700,
                  mb: 1,
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <EditCalendar fontSize="small" />
                  Date d'expiration actuelle:
                </Typography>
                <Chip
                  label={formatDate(selectedAdherent.date_expiration_abonnement)}
                  sx={{
                    backgroundColor: styles.primary.light,
                    color: styles.primary.dark,
                    fontWeight: 'bold',
                    fontSize: '0.875rem',
                    px: 2,
                    py: 0.5,
                    mb: 2,
                    border: `1px solid ${styles.primary.color}`
                  }}
                />
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Nouvelle date de fin"
                    type="date"
                    value={newDateFin}
                    onChange={(e) => setNewDateFin(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                      min: new Date().toISOString().split('T')[0],
                      max: '2099-12-31'
                    }}
                    required
                    sx={{
                      mb: 2,
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: styles.primary.color,
                        },
                        '&:hover fieldset': {
                          borderColor: styles.primary.dark,
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: styles.primary.color,
                          borderWidth: '2px'
                        }
                      },
                      '& .MuiInputLabel-root': {
                        color: styles.neutral.gray600,
                        '&.Mui-focused': {
                          color: styles.primary.color
                        }
                      },
                      '& .MuiInputBase-input': {
                        color: styles.neutral.gray800,
                        fontSize: '0.875rem',
                        py: 1.25
                      }
                    }}
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Remarque"
                    value={newRemarque}
                    onChange={(e) => setNewRemarque(e.target.value)}
                    multiline
                    rows={3}
                    placeholder="Saisissez une remarque..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: styles.primary.color,
                        },
                        '&:hover fieldset': {
                          borderColor: styles.primary.dark,
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: styles.primary.color,
                          borderWidth: '2px'
                        }
                      },
                      '& .MuiInputLabel-root': {
                        color: styles.neutral.gray600,
                        '&.Mui-focused': {
                          color: styles.primary.color
                        }
                      },
                      '& .MuiInputBase-input': {
                        color: styles.neutral.gray800,
                        fontSize: '0.875rem'
                      }
                    }}
                  />
                </Grid>
              </Grid>

              {modifyInfoError && (
                <Alert severity="error" sx={{
                  mb: 2,
                  mt: 2,
                  backgroundColor: `${styles.state.error}20`,
                  border: `1px solid ${styles.state.error}`
                }}>
                  {modifyInfoError}
                </Alert>
              )}

              {modifyInfoSuccess && (
                <Alert severity="success" sx={{
                  mb: 2,
                  mt: 2,
                  backgroundColor: `${styles.state.success}20`,
                  border: `1px solid ${styles.state.success}`
                }}>
                  ✅ Informations modifiées avec succès ! La modale se fermera automatiquement...
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
          <Button
            onClick={handleCloseModifyInfoModal}
            sx={{
              color: styles.neutral.gray600,
              borderColor: styles.neutral.gray400,
              px: 3,
              '&:hover': {
                backgroundColor: styles.neutral.gray100,
                borderColor: styles.neutral.gray600
              }
            }}
            variant="outlined"
          >
            Annuler
          </Button>
          <Button
            onClick={handleModifyInfo}
            disabled={modifyInfoLoading || !newDateFin || modifyInfoSuccess}
            variant="contained"
            startIcon={modifyInfoLoading ? <CircularProgress size={20} sx={{ color: styles.neutral.white }} /> : null}
            sx={{
              backgroundColor: styles.primary.color,
              color: styles.neutral.white,
              px: 3,
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: styles.primary.hover
              },
              '&.Mui-disabled': {
                backgroundColor: styles.neutral.gray300,
                color: styles.neutral.gray500
              }
            }}
          >
            {modifyInfoLoading ? 'Modification...' : modifyInfoSuccess ? 'Succès !' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Modale de gestion des présences */}
      <PresenceModal
        open={presenceModalOpen}
        onClose={handleClosePresenceModal}
        presences={presences}
        currentReservation={currentReservation}
        onTogglePresence={handleTogglePresence}
        onToggleCoachPresence={handleToggleCoachPresence}
        onSavePresences={handleSavePresences}
        idGroupe={idGroupe}
        idCour={idEcole}
        groupeCoach={groupeCoach}
      />

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Modale de changement de groupe et d'école */}
      <Dialog
        open={changeGroupeModalOpen}
        onClose={handleCloseChangeGroupeModal}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            border: `2px solid ${styles.primary.color}`,
            backgroundColor: styles.neutral.white,
          }
        }}
      >
        <DialogTitle sx={{
          backgroundColor: styles.primary.color,
          color: styles.neutral.white,
          textAlign: 'center',
          fontWeight: 'bold',
          py: 2
        }}>
          <SwapHoriz sx={{ mr: 1, verticalAlign: 'middle' }} />
          Changer d'École et de Groupe
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          {selectedAdherentForChange && (
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold' }}>
                Adhérent : {selectedAdherentForChange.prenom} {selectedAdherentForChange.nom}
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <FormControl fullWidth sx={{
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: styles.primary.color },
                      '&:hover fieldset': { borderColor: styles.primary.dark },
                      '&.Mui-focused fieldset': { borderColor: styles.primary.color, borderWidth: '2px' }
                    }
                  }}>
                    <InputLabel id="ecole-select-label">Nouvelle École</InputLabel>
                    <Select
                      labelId="ecole-select-label"
                      value={newEcoleId}
                      onChange={(e) => {
                        setNewEcoleId(e.target.value);
                        setNewGroupeId(''); // Réinitialiser le groupe quand on change d'école
                      }}
                      label="Nouvelle École"
                    >
                      {ecolesList.map((ecole) => (
                        <MenuItem key={ecole.id} value={ecole.id}>{ecole.nom}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth sx={{
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: styles.primary.color },
                      '&:hover fieldset': { borderColor: styles.primary.dark },
                      '&.Mui-focused fieldset': { borderColor: styles.primary.color, borderWidth: '2px' }
                    }
                  }}>
                    <InputLabel id="groupe-select-label">Nouveau Groupe</InputLabel>
                    <Select
                      labelId="groupe-select-label"
                      value={newGroupeId}
                      onChange={(e) => setNewGroupeId(e.target.value)}
                      label="Nouveau Groupe"
                      disabled={!newEcoleId}
                    >
                      {groupesList.filter(g => g.ecole_id === newEcoleId).map((groupe) => (
                        <MenuItem key={groupe.id} value={groupe.id}>{groupe.nom}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {changeGroupeError && (
                <Alert severity="error" sx={{ mt: 3 }}>
                  {changeGroupeError}
                </Alert>
              )}
              {changeGroupeSuccess && (
                <Alert severity="success" sx={{ mt: 3 }}>
                  ✅ Changement effectué avec succès !
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 2 }}>
          <Button
            onClick={handleCloseChangeGroupeModal}
            variant="outlined"
            disabled={changeGroupeLoading}
            sx={{
              color: styles.neutral.gray600,
              borderColor: styles.neutral.gray400,
              px: 3,
              '&:hover': {
                backgroundColor: styles.neutral.gray100,
                borderColor: styles.neutral.gray600
              }
            }}
          >
            Annuler
          </Button>
          <Button
            onClick={handleChangeGroupeSubmit}
            variant="contained"
            disabled={changeGroupeLoading || !newEcoleId || !newGroupeId || changeGroupeSuccess}
            startIcon={changeGroupeLoading ? <CircularProgress size={20} /> : null}
            sx={{
              backgroundColor: styles.primary.color,
              color: styles.neutral.white,
              px: 3,
              fontWeight: 'bold',
              '&:hover': {
                backgroundColor: styles.primary.hover
              }
            }}
          >
            {changeGroupeLoading ? 'Changement...' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{
          mb: responsiveSpacing,
          color: styles.primary.dark,
          borderColor: styles.primary.color,
          borderRadius: '12px',
          px: 3,
          '&:hover': {
            backgroundColor: styles.primary.light,
            borderColor: styles.primary.color,
            transform: 'translateX(-4px)'
          },
          transition: 'all 0.2s'
        }}
        variant="outlined"
      >
        RETOUR
      </Button>

      <Box sx={{
        display: 'flex',
        gap: responsiveSpacing,
        flexDirection: { xs: 'column', lg: 'row' },
        mb: responsiveSpacing
      }}>
        {/* Boîte d'informations du groupe */}
        <Box sx={{
          ...styles.glass,
          flex: { xs: '1 1 auto', lg: '0 0 400px' },
          borderRadius: '24px',
          p: { xs: 3, md: 4 },
          transition: 'transform 0.3s ease',
          '&:hover': {
            transform: 'translateY(-4px)'
          }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
            <Avatar sx={{
              background: styles.primary.gradient,
              width: 70,
              height: 70,
              mr: 2.5,
              mx: userRole === 'coach' ? 'auto' : 0, // Centrer le logo si coach
              boxShadow: `0 8px 20px ${styles.primary.light}`
            }}>
              <Group sx={{ color: styles.neutral.white, fontSize: 35 }} />
            </Avatar>
            <Box sx={{ textAlign: userRole === 'coach' ? 'center' : 'left', flex: 1 }}>
              <Typography variant="h4" component="h1" sx={{
                color: styles.neutral.gray900,
                fontWeight: '800',
                letterSpacing: '-0.02em',
                fontSize: { xs: '1.5rem', md: '2rem' }
              }}>
                {groupe.nom}
              </Typography>
              {userRole !== 'coach' && (
                <Typography variant="body1" sx={{
                  color: styles.neutral.gray500,
                  fontWeight: '500',
                  mt: 0.5
                }}>
                  {groupe.description || "Passion & Excellence"}
                </Typography>
              )}
            </Box>
            {userRole !== 'coach' && (
              <IconButton
                onClick={handleOpenModifyInfoModal}
                sx={{
                  backgroundColor: styles.neutral.white,
                  color: styles.primary.dark,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  '&:hover': { backgroundColor: styles.primary.color, color: styles.neutral.white }
                }}
              >
                <Edit />
              </IconButton>
            )}
          </Box>

          <Divider sx={{
            my: 3,
            borderColor: styles.neutral.gray200
          }} />
          {userRole !== 'coach' && (
            <>
              <Stack direction="column" spacing={3}>




                {/* Sélecteur des coachs */}
                <FormControl fullWidth>
                  <InputLabel sx={{
                    color: styles.neutral.gray500,
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    '&.Mui-focused': { color: styles.primary.dark }
                  }}>
                    Coachs assignés
                  </InputLabel>
                  <Select
                    multiple
                    value={selectedCoaches}
                    onChange={(e) => setSelectedCoaches(e.target.value)}
                    label="Coachs assignés"
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selected.map((value) => (
                          <Chip
                            key={value}
                            label={groupe.coaches.find(c => c.id === value)?.prenom || ''}
                            size="small"
                            sx={{
                              backgroundColor: styles.neutral.gray100,
                              color: styles.neutral.gray700,
                              fontWeight: '600',
                              borderRadius: '8px',
                              border: `1px solid ${styles.neutral.gray200}`
                            }}
                          />
                        ))}
                      </Box>
                    )}
                    sx={{
                      borderRadius: '12px',
                      backgroundColor: styles.neutral.gray50,
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: styles.neutral.gray200 },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: styles.primary.color },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: styles.primary.color,
                        borderWidth: '2px'
                      }
                    }}
                  >
                    {groupe.coaches?.map((coach) => (
                      <MenuItem key={coach.id} value={coach.id} sx={{
                        borderRadius: '8px',
                        mx: 1,
                        my: 0.5,
                        transition: 'all 0.2s',
                        '&:hover': { backgroundColor: styles.primary.light },
                        '&.Mui-selected': {
                          backgroundColor: styles.primary.color,
                          color: styles.neutral.white,
                          '&:hover': { backgroundColor: styles.primary.hover }
                        }
                      }}>
                        <ListItemAvatar sx={{ minWidth: 46 }}>
                          <Avatar sx={{
                            width: 32,
                            height: 32,
                            bgcolor: styles.neutral.gray200,
                            color: styles.neutral.gray700,
                            fontSize: '0.875rem',
                            fontWeight: '700'
                          }}>
                            {coach.prenom.charAt(0)}{coach.nom.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primaryTypographyProps={{ fontWeight: '600', fontSize: '0.9rem' }}
                          secondaryTypographyProps={{ fontSize: '0.75rem' }}
                          primary={`${coach.prenom} ${coach.nom}`}
                          secondary={coach.email}
                        />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Sélecteur des adhérents */}
                <FormControl fullWidth>
                  <InputLabel sx={{
                    color: styles.neutral.gray500,
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    '&.Mui-focused': { color: styles.primary.dark }
                  }}>
                    Adhérents inscrits
                  </InputLabel>
                  <Select
                    multiple
                    value={selectedAdherents}
                    onChange={(e) => setSelectedAdherents(e.target.value)}
                    label="Adhérents inscrits"
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selected.map((value) => (
                          <Chip
                            key={value}
                            label={adherents.find(a => a.id === value)?.prenom || ''}
                            size="small"
                            sx={{
                              backgroundColor: styles.neutral.gray100,
                              color: styles.neutral.gray700,
                              fontWeight: '600',
                              borderRadius: '8px',
                              border: `1px solid ${styles.neutral.gray200}`
                            }}
                          />
                        ))}
                      </Box>
                    )}
                    sx={{
                      borderRadius: '12px',
                      backgroundColor: styles.neutral.gray50,
                      '& .MuiOutlinedInput-notchedOutline': { borderColor: styles.neutral.gray200 },
                      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: styles.primary.color },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: styles.primary.color,
                        borderWidth: '2px'
                      }
                    }}
                  >
                    {adherents?.map((adherent) => (
                      <MenuItem key={adherent.id} value={adherent.id} sx={{
                        borderRadius: '8px',
                        mx: 1,
                        my: 0.5,
                        transition: 'all 0.2s',
                        '&:hover': { backgroundColor: styles.primary.light },
                        '&.Mui-selected': {
                          backgroundColor: styles.primary.color,
                          color: styles.neutral.white,
                          '&:hover': { backgroundColor: styles.primary.hover }
                        }
                      }}>
                        <ListItemAvatar sx={{ minWidth: 46 }}>
                          <Avatar sx={{
                            width: 32,
                            height: 32,
                            bgcolor: styles.neutral.gray200,
                            color: styles.neutral.gray700,
                            fontSize: '0.875rem',
                            fontWeight: '700'
                          }}>
                            {adherent.prenom.charAt(0)}{adherent.nom.charAt(0)}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primaryTypographyProps={{ fontWeight: '600', fontSize: '0.9rem' }}
                          secondaryTypographyProps={{ fontSize: '0.75rem' }}
                          primary={`${adherent.prenom} ${adherent.nom}`}
                          secondary={adherent.email}
                        />
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>


              </Stack>

              <Divider sx={{ my: 4, borderColor: 'rgba(0, 0, 0, 0.05)' }} />
            </>

          )}

          {/* Sélecteur d'emplacement */}
          {/* Afficher pour tout le monde car le coach en a besoin pour changer de calendrier */}
          {/* userRole !== 'coach' && ( // REMOVED CONSTRAINT */}
          <FormControl fullWidth sx={{ mb: 4 }}>
            <InputLabel sx={{
              color: styles.neutral.gray500,
              fontSize: '0.9rem',
              fontWeight: '600',
              '&.Mui-focused': { color: styles.primary.dark }
            }}>
              Emplacement (Planning)
            </InputLabel>
            <Select
              label="Emplacement (Planning)"
              value={selectedEmplacement?.id || ''}
              onChange={(e) => {
                const emp = groupe.emplacements.find(emp => emp.id === e.target.value);
                setSelectedEmplacement(emp);
                if (emp) {
                  setSportId(emp.nom.toLowerCase().includes('tennis') ? 3 : 2);
                  fetchReservations(emp.id);
                }
              }}
              sx={{
                borderRadius: '12px',
                backgroundColor: styles.neutral.gray50,
                '& .MuiOutlinedInput-notchedOutline': { borderColor: styles.neutral.gray200 },
                '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: styles.primary.color },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: styles.primary.color,
                  borderWidth: '2px'
                }
              }}
            >
              {groupe.emplacements?.filter(e => e.type === 'reservation').map((emp) => (
                <MenuItem key={emp.id} value={emp.id} sx={{
                  borderRadius: '8px',
                  mx: 1,
                  my: 0.5,
                  '&:hover': { backgroundColor: styles.primary.light },
                  '&.Mui-selected': {
                    backgroundColor: styles.primary.color,
                    color: styles.neutral.white,
                    '&:hover': { backgroundColor: styles.primary.hover }
                  }
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Place sx={{ mr: 1, fontSize: 18, color: 'inherit' }} />
                    <Typography sx={{ fontWeight: '500' }}>{emp.nom}</Typography>
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {/* ) } // REMOVED CONSTRAINT */}

          {/* Fiche adherent/séances - Modernized */}
          {selectedEmplacement && reservations.filter(r => {
            const today = new Date();
            const formattedToday = today.toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
            });
            return r.idEmplacement === selectedEmplacement.id &&
              r.client === groupe.nom &&
              r.jour &&
              r.jour.includes(formattedToday);
          }).length > 0 && (
              <Box>
                <Typography variant="subtitle2" sx={{
                  color: styles.neutral.gray900,
                  fontWeight: '800',
                  mb: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  fontSize: '0.75rem'
                }}>
                  <EditCalendar sx={{ color: styles.primary.color, fontSize: 20 }} />
                  Séances ({reservations.filter(r => {
                    const today = new Date();
                    const formattedToday = today.toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    });
                    return r.idEmplacement === selectedEmplacement.id &&
                      r.client === groupe.nom &&
                      r.jour &&
                      r.jour.includes(formattedToday);
                  }).length})
                </Typography>
                <Box sx={{
                  maxHeight: 300,
                  overflowY: 'auto',
                  pr: 1,
                  '&::-webkit-scrollbar': { width: '4px' },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: styles.neutral.gray200,
                    borderRadius: '10px'
                  }
                }}>
                  {reservations.filter(r => {
                    const today = new Date();
                    const formattedToday = today.toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    });
                    return r.idEmplacement === selectedEmplacement.id &&
                      r.client === groupe.nom &&
                      r.jour &&
                      r.jour.includes(formattedToday);
                  }).map((reservation, index) => (
                    <Box
                      key={reservation.id || index}
                      onClick={() => handleReservationClick(reservation)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 2,
                        mb: 1.5,
                        backgroundColor: styles.neutral.white,
                        borderRadius: '16px',
                        border: `1px solid ${styles.neutral.gray100}`,
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        cursor: 'pointer',
                        '&:hover': {
                          borderColor: styles.primary.color,
                          boxShadow: '0 10px 20px rgba(0,0,0,0.05)',
                          transform: 'translateX(8px)',
                          backgroundColor: styles.primary.light + '20'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{
                          width: 44,
                          height: 44,
                          borderRadius: '12px',
                          backgroundColor: styles.primary.light,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: styles.primary.dark
                        }}>
                          <EditCalendar sx={{ fontSize: 22 }} />
                        </Box>
                        <Box>
                          <Typography sx={{
                            color: styles.neutral.gray900,
                            fontWeight: '700',
                            fontSize: '0.9rem',
                            lineHeight: 1.2
                          }}>
                            {reservation.jour}
                          </Typography>
                          <Typography sx={{
                            color: styles.neutral.gray500,
                            fontSize: '0.8rem',
                            fontWeight: '500',
                            mt: 0.5
                          }}>
                            {reservation.creneau}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={`${reservation.terrain}`}
                        size="small"
                        sx={{
                          background: styles.primary.gradient,
                          color: styles.neutral.white,
                          fontWeight: '800',
                          fontSize: '0.65rem',
                          height: 24,
                          boxShadow: `0 4px 10px ${styles.primary.light}`
                        }}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            )}

          {/* Liste simplifiée des adhérents pour le coach - Nouveau */}
          {userRole === 'coach' && adherents.length > 0 && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="subtitle2" sx={{
                color: styles.neutral.gray900,
                fontWeight: '800',
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontSize: '0.75rem',
                pt: 3,
                borderTop: `1px solid ${styles.neutral.gray100}`
              }}>
                <Group sx={{ color: styles.primary.color, fontSize: 20 }} />
                Membres du groupe ({adherents.length})
              </Typography>
              <Box sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  variant="outlined"
                  placeholder="Chercher un adhérent..."
                  value={coachSearchQuery}
                  onChange={(e) => setCoachSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: <Search sx={{ color: styles.neutral.gray400, mr: 1 }} />,
                    sx: {
                      borderRadius: '12px',
                      backgroundColor: styles.neutral.white,
                      '& fieldset': { borderColor: styles.neutral.gray200 },
                      '&:hover fieldset': { borderColor: styles.neutral.gray300 },
                      '&.Mui-focused fieldset': { borderColor: styles.primary.color }
                    }
                  }}
                  size="small"
                />
              </Box>
              <Box sx={{
                maxHeight: 300,
                overflowY: 'auto',
                pr: 1,
                '&::-webkit-scrollbar': { width: '4px' },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: styles.neutral.gray200,
                  borderRadius: '10px'
                }
              }}>
                {adherents
                  .filter(a => {
                    if (!coachSearchQuery) return true;
                    const q = coachSearchQuery.toLowerCase();
                    return (a.nom?.toLowerCase().includes(q) || a.prenom?.toLowerCase().includes(q));
                  })
                  .map((adherent, index) => (
                    <Box
                      key={adherent.id || index}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-start',
                        p: 1.5,
                        mb: 1.5,
                        backgroundColor: styles.neutral.white,
                        borderRadius: '12px',
                        border: `1px solid ${styles.neutral.gray100}`,
                        transition: 'all 0.3s ease',
                        cursor: 'pointer',
                        '&:hover': {
                          borderColor: styles.primary.color,
                          backgroundColor: styles.primary.light + '10',
                          transform: 'translateX(4px)'
                        }
                      }}
                      onClick={() => handleViewProfile(adherent)}
                    >
                      <Avatar
                        src={adherent.image}
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: styles.primary.light,
                          color: styles.primary.dark,
                          fontSize: '0.8rem',
                          fontWeight: '800',
                          mr: 2,
                          border: `1px solid ${styles.neutral.gray200}`
                        }}
                      >
                        {adherent.prenom?.charAt(0)}{adherent.nom?.charAt(0)}
                      </Avatar>
                      <Box sx={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography sx={{
                            color: styles.neutral.gray900,
                            fontWeight: '700',
                            fontSize: '0.85rem'
                          }}>
                            {adherent.nom} {adherent.prenom}
                          </Typography>
                        </Box>
                        <Tooltip title="Changer d'École/Groupe">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenChangeGroupeModal(adherent);
                            }}
                            sx={{
                              backgroundColor: styles.neutral.gray100,
                              color: styles.neutral.gray600,
                              '&:hover': { backgroundColor: styles.state.info, color: styles.neutral.white, transform: 'scale(1.05)' },
                              transition: 'all 0.2s'
                            }}
                          >
                            <SwapHoriz fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </Box>
                  ))}
              </Box>
            </Box>
          )}
        </Box>

        {/* Tableau des adhérents avec abonnement actif - Modernized */}
        {canViewAdherentsTable && (
          <Box sx={{
            ...styles.glass,
            flex: 1,
            minWidth: { xs: '100%', lg: '0' },
            borderRadius: '24px',
            p: { xs: 3, md: 4 },
            height: 'fit-content',
            transition: 'transform 0.3s ease',
            '&:hover': { transform: 'translateY(-4px)' }
          }}>
            {/* Tabs - style profil */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #e5e7eb' }}>
              <button
                onClick={() => setActiveTab(0)}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: activeTab === 0 ? '600' : '500',
                  color: activeTab === 0 ? '#B8B82A' : '#6b7280',
                  borderBottom: activeTab === 0 ? '2px solid #B8B82A' : '2px solid transparent',
                  transition: 'all 0.2s ease'
                }}
              >
                Adhérents actifs
              </button>
              <button
                onClick={() => setActiveTab(1)}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: activeTab === 1 ? '600' : '500',
                  color: activeTab === 1 ? '#B8B82A' : '#6b7280',
                  borderBottom: activeTab === 1 ? '2px solid #B8B82A' : '2px solid transparent',
                  transition: 'all 0.2s ease'
                }}
              >
                Liste présence adhérents
              </button>
            </div>

            {/* Tab 0: Adhérents actifs */}
            {activeTab === 0 && (
              <>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                  <Box>
                    <Typography variant="h5" sx={{ color: styles.neutral.gray900, fontWeight: '800', letterSpacing: '-0.02em' }}>
                      Adhérents actifs
                    </Typography>
                    <Typography variant="body2" sx={{ color: styles.neutral.gray500, fontWeight: '500' }}>
                      Liste des membres avec abonnement valide
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PrintGroupeAdherents
                      adherents={adherents}
                      groupe={groupe}
                      ecole_id={idEcole}
                      showSnackbar={showSnackbar}
                    />
                    <Chip
                      label={`${adherents.length} membres`}
                      sx={{
                        background: styles.primary.gradient,
                        color: styles.neutral.white,
                        fontWeight: '800',
                        borderRadius: '10px',
                        border: 'none',
                        boxShadow: `0 4px 15px ${styles.primary.light}`
                      }}
                    />
                  </Box>
                </Box>

                {/* Nouveau: Barre de recherche pour admin/receptioniste */}
                <Box sx={{ mb: 4 }}>
                  <TextField
                    fullWidth
                    variant="outlined"
                    placeholder="Chercher un membre (nom, prénom, téléphone)..."
                    value={memberSearchQuery}
                    onChange={(e) => {
                      setMemberSearchQuery(e.target.value);
                      setPage(0); // Réinitialiser à la première page
                    }}
                    InputProps={{
                      startAdornment: <Search sx={{ color: styles.neutral.gray400, mr: 1 }} />,
                      sx: {
                        borderRadius: '16px',
                        backgroundColor: styles.neutral.white,
                        '& fieldset': { borderColor: styles.neutral.gray200 },
                        '&:hover fieldset': { borderColor: styles.neutral.gray300 },
                        '&.Mui-focused fieldset': { borderColor: styles.primary.color }
                      }
                    }}
                    size="medium"
                  />
                </Box>

                {adherentsLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
                    <CircularProgress sx={{ color: styles.primary.color }} />
                  </Box>
                ) : adherents.length > 0 ? (
                  <>
                    <TableContainer component={Paper} elevation={0} sx={{
                      border: `1px solid ${styles.neutral.gray100}`,
                      borderRadius: '16px',
                      overflow: 'auto',
                      height: 600,
                      backgroundColor: 'transparent'
                    }}>
                      <Table stickyHeader sx={{ minWidth: 650 }}>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: styles.neutral.gray50 }}>
                            {[
                              'Adhérent', 'Favoris', 'Téléphone', 'Date de Naissance', 'Expiration', 'Remarque', 'Statut', 'Paiement',
                              ...(adherents.some(a => a.nombre_seances > 0) ? ['Total Séances', 'Consommées', 'Restantes'] : []),
                              'Actions'
                            ].map((head) => (
                              <TableCell key={head} sx={{
                                color: styles.neutral.gray700,
                                fontWeight: '700',
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                py: 2.5
                              }}>
                                {head}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {paginatedAdherents.map((adherent) => {
                            const abonnementActif = isAbonnementActif(adherent);
                            return (
                              <TableRow
                                key={adherent.id}
                                sx={{
                                  transition: 'all 0.2s',
                                  '&:hover': {
                                    backgroundColor: styles.neutral.gray50,
                                    cursor: 'pointer'
                                  }
                                }}
                                onClick={() => handleViewProfile(adherent)}
                              >
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Avatar
                                      src={adherent.image}
                                      sx={{
                                        width: 80,
                                        height: 80,
                                        bgcolor: styles.primary.light,
                                        color: styles.primary.dark,
                                        fontSize: '1.5rem',
                                        fontWeight: '800',
                                        border: `2px solid ${styles.neutral.white}`,
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                      }}
                                    >
                                      {adherent.prenom?.charAt(0)}{adherent.nom?.charAt(0)}
                                    </Avatar>
                                    <Box
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleViewProfile(adherent);
                                      }}
                                      sx={{
                                        cursor: 'pointer',
                                        '&:hover': {
                                          '& .adherent-name': {
                                            color: styles.primary.color,
                                            textDecoration: 'underline'
                                          }
                                        }
                                      }}
                                    >
                                      <Typography
                                        variant="subtitle2"
                                        className="adherent-name"
                                        sx={{
                                          color: styles.neutral.gray900,
                                          fontWeight: '700',
                                          transition: 'color 0.2s'
                                        }}
                                      >
                                        {adherent.nom} {adherent.prenom}
                                      </Typography>
                                    </Box>
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <IconButton
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      try {
                                        const response = await axios.patch(
                                          `${API_BASE_URL}/api/adherents/${adherent.id}/favorie`,
                                          {},
                                          { headers: { 'Authorization': `Bearer ${token}` } }
                                        );
                                        if (response.data.success) {
                                          setAdherents(prev => prev.map(a =>
                                            a.id === adherent.id
                                              ? { ...a, favorie: response.data.favorie }
                                              : a
                                          ));
                                        }
                                      } catch (error) {
                                        console.error('Erreur toggle favori:', error);
                                      }
                                    }}
                                    sx={{
                                      p: 0.5,
                                      transition: 'all 0.2s ease',
                                      '&:hover': {
                                        transform: 'scale(1.2)',
                                        backgroundColor: 'transparent'
                                      }
                                    }}
                                  >
                                    {adherent.favorie === 1 || adherent.favorie === true ? (
                                      <Star sx={{ color: '#FFD700', fontSize: '1.2rem' }} />
                                    ) : (
                                      <Star sx={{ color: styles.neutral.gray300, fontSize: '1.2rem' }} />
                                    )}
                                  </IconButton>
                                </TableCell>
                                <TableCell sx={{ color: styles.neutral.gray600, fontSize: '0.85rem' }}>{adherent.phone || adherent.telephone || '-'}</TableCell>
                                <TableCell sx={{ color: styles.neutral.gray600, fontSize: '0.85rem' }}>{adherent.date_naissance ? formatDate(adherent.date_naissance) : '-'}</TableCell>
                                <TableCell>
                                  <Typography sx={{ color: styles.neutral.gray700, fontSize: '0.85rem', fontWeight: '600' }}>
                                    {formatDate(adherent.date_expiration_abonnement)}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Tooltip title={adherent.remarque || 'Pas de remarque'}>
                                    <Box sx={{
                                      color: styles.neutral.gray500,
                                      fontSize: '0.8rem',
                                      fontStyle: adherent.remarque ? 'normal' : 'italic',
                                      maxWidth: 150,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap'
                                    }}>
                                      {adherent.remarque || 'Aucune'}
                                    </Box>
                                  </Tooltip>
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={abonnementActif ? "Actif" : "Expiré"}
                                    size="small"
                                    sx={{
                                      backgroundColor: abonnementActif ? `${styles.state.success}15` : `${styles.state.error}15`,
                                      color: abonnementActif ? styles.state.success : styles.state.error,
                                      fontWeight: '700',
                                      fontSize: '0.7rem',
                                      borderRadius: '6px'
                                    }}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Chip
                                    label={adherent.statut_paiement === 'payer' ? "Payé" : "Non payé"}
                                    size="small"
                                    sx={{
                                      backgroundColor: adherent.statut_paiement === 'payer' ? `${styles.state.success}15` : `${styles.state.warning}15`,
                                      color: adherent.statut_paiement === 'payer' ? styles.state.success : styles.state.warning,
                                      fontWeight: '700',
                                      fontSize: '0.7rem',
                                      borderRadius: '6px'
                                    }}
                                  />
                                </TableCell>

                                {adherents.some(a => a.nombre_seances > 0) && (
                                  <>
                                    <TableCell sx={{ color: styles.neutral.gray700, fontSize: '0.85rem', fontWeight: '600', textAlign: 'center' }}>
                                      {adherent.nombre_seances > 0 ? adherent.nombre_seances : '-'}
                                    </TableCell>
                                    <TableCell sx={{ color: styles.neutral.gray700, fontSize: '0.85rem', fontWeight: '600', textAlign: 'center' }}>
                                      {adherent.nombre_seances > 0 ? (adherent.seances_consommees || 0) : '-'}
                                    </TableCell>
                                    <TableCell sx={{ color: styles.neutral.gray700, fontSize: '0.85rem', fontWeight: '600', textAlign: 'center' }}>
                                      {adherent.nombre_seances > 0 ? (adherent.nombre_seances - (adherent.seances_consommees || 0)) : '-'}
                                    </TableCell>
                                  </>
                                )}

                                <TableCell>
                                  <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Tooltip title="Changer d'École/Groupe">
                                      <IconButton
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenChangeGroupeModal(adherent);
                                        }}
                                        sx={{
                                          backgroundColor: styles.neutral.gray100,
                                          color: styles.neutral.gray600,
                                          '&:hover': { backgroundColor: styles.state.info, color: styles.neutral.white, transform: 'scale(1.1)' },
                                          transition: 'all 0.2s'
                                        }}
                                      >
                                        <SwapHoriz fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                    {canEditAbonnementInfo && (
                                      <IconButton
                                        size="small"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenModifyInfoModal(adherent);
                                        }}
                                        sx={{
                                          backgroundColor: styles.neutral.gray100,
                                          color: styles.neutral.gray600,
                                          '&:hover': { backgroundColor: styles.primary.color, color: styles.neutral.white, transform: 'scale(1.1)' },
                                          transition: 'all 0.2s'
                                        }}
                                      >
                                        <Edit fontSize="small" />
                                      </IconButton>
                                    )}
                                    <IconButton
                                      size="small"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        navigate(`/profile/${adherent.id}`);
                                      }}
                                      sx={{
                                        backgroundColor: styles.neutral.gray100,
                                        color: styles.neutral.gray600,
                                        '&:hover': { backgroundColor: styles.state.info, color: styles.neutral.white, transform: 'scale(1.1)' },
                                        transition: 'all 0.2s'
                                      }}
                                    >
                                      <Visibility fontSize="small" />
                                    </IconButton>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <TablePagination
                      rowsPerPageOptions={[5, 10, 25]}
                      component="div"
                      count={filteredAdherents.length}
                      rowsPerPage={rowsPerPage}
                      page={page}
                      onPageChange={handleChangePage}
                      onRowsPerPageChange={handleChangeRowsPerPage}
                      sx={{ mt: 2, borderTop: `1px solid ${styles.neutral.gray100}` }}
                    />
                  </>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 8 }}>
                    <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 3, bgcolor: styles.neutral.gray100 }}>
                      <Person sx={{ fontSize: 40, color: styles.neutral.gray400 }} />
                    </Avatar>
                    <Typography variant="h6" sx={{ color: styles.neutral.gray900, fontWeight: '700' }}>
                      Aucun adhérent actif
                    </Typography>
                    <Typography sx={{ color: styles.neutral.gray500, maxWidth: 300, mx: 'auto', mt: 1 }}>
                      Il n'y a pas d'adhérents avec un abonnement valide dans ce groupe.
                    </Typography>
                  </Box>
                )}
              </>
            )}

            {/* Tab 1: Liste présence adhérents */}
            {activeTab === 1 && (
              <Box sx={{ py: 3 }}>
                <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between', backgroundColor: styles.neutral.white, p: 2, borderRadius: 2, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <TextField
                      label="Date de début"
                      type="date"
                      value={attendanceStartDate}
                      onChange={(e) => setAttendanceStartDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      size="small"
                      sx={{ width: 150 }}
                    />
                    <TextField
                      label="Date de fin"
                      type="date"
                      value={attendanceEndDate}
                      onChange={(e) => setAttendanceEndDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      size="small"
                      sx={{ width: 150 }}
                    />
                    {(attendanceStartDate || attendanceEndDate) && (
                      <Button
                        size="small"
                        variant="text"
                        color="error"
                        onClick={() => { setAttendanceStartDate(''); setAttendanceEndDate(''); }}
                      >
                        Effacer filtres
                      </Button>
                    )}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Button
                      variant="outlined"
                      startIcon={<Note />}
                      onClick={() => generateAttendancePDF(true)}
                      sx={{ color: styles.primary.dark, borderColor: styles.primary.color }}
                    >
                      Imprimer
                    </Button>
                    <Button
                      variant="contained"
                      onClick={() => generateAttendancePDF(false)}
                      sx={{ backgroundColor: styles.primary.color, color: styles.neutral.white, '&:hover': { backgroundColor: styles.primary.hover } }}
                    >
                      Télécharger PDF
                    </Button>
                  </Box>
                </Box>

                {attendanceLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
                    <CircularProgress sx={{ color: styles.primary.color }} />
                  </Box>
                ) : attendancePivot.length === 0 ? (
                  <Box sx={{ py: 6, textAlign: 'center', backgroundColor: styles.neutral.white, borderRadius: 2 }}>
                    <Typography variant="h6" sx={{ color: styles.neutral.gray500 }}>
                      Aucune donnée de présence trouvée
                    </Typography>
                  </Box>
                ) : (
                  <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
                    <Table size="small">
                      <TableHead sx={{ backgroundColor: styles.neutral.gray100 }}>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 'bold', width: '50px' }}>N°</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', minWidth: '150px' }}>Nom & Prénom</TableCell>
                          <TableCell sx={{ fontWeight: 'bold', minWidth: '80px' }}>Année</TableCell>
                          {attendanceDates.map(dateStr => {
                            // Extract date short format like "27/02"
                            const shortDate = dateStr.match(/\d{2}\/\d{2}/) ? dateStr.match(/\d{2}\/\d{2}/)[0] : dateStr;
                            return (
                              <TableCell key={dateStr} sx={{ fontWeight: 'bold', textAlign: 'center', borderLeft: `1px solid ${styles.neutral.gray200}` }}>
                                {shortDate}
                              </TableCell>
                            );
                          })}
                          <TableCell sx={{ fontWeight: 'bold', minWidth: '100px', borderLeft: `1px solid ${styles.neutral.gray200}` }}>Fin Abon</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {attendancePivot.map((row, index) => (
                          <TableRow key={row.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{row.nom} {row.prenom}</TableCell>
                            <TableCell>{row.annee || '-'}</TableCell>
                            {attendanceDates.map(dateStr => {
                              const count = row.presences[dateStr];
                              return (
                              <TableCell key={dateStr} sx={{ textAlign: 'center', borderLeft: `1px solid ${styles.neutral.gray200}` }}>
                                {count ? (
                                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{count > 1 ? `${count}P` : 'P'}</Typography>
                                ) : (
                                  <Typography variant="body2" sx={{ color: styles.neutral.gray400 }}>-</Typography>
                                )}
                              </TableCell>
                              );
                            })}
                            <TableCell sx={{ borderLeft: `1px solid ${styles.neutral.gray200}` }}>
                              {row.finAbon}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Box>
            )}
          </Box>
        )}
      </Box>

      {/* Affichage du calendrier lorsque un emplacement est sélectionné */}
      {
        selectedEmplacement && userRole !== 'coach' && (
          <Box sx={{
            mt: 4,
            backgroundColor: styles.neutral.white,
            borderRadius: '16px',
            p: 4,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
            border: `1px solid ${styles.neutral.gray200}`,
            maxWidth: userRole === 'coach' ? '400px' : '100%',
            mx: 0
          }}>
            <Typography variant="h5" sx={{
              mb: 3,
              color: styles.neutral.gray800,
              fontWeight: '600',
              borderBottom: `2px solid ${styles.primary.light}`,
              pb: 1
            }}>
              Calendrier pour {selectedEmplacement.nom}
            </Typography>

            {reservationsLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress sx={{ color: styles.primary.color }} />
              </Box>
            ) : (
              <Calendar
                id={selectedEmplacement.id}
                nombreTerrains={selectedEmplacement.nombre_terrains}
                duree_seance={selectedEmplacement.duree_seance}
                nombre_seances={selectedEmplacement.nombre_seances}
                date_ouverture={selectedEmplacement.date_ouverture}
                date_fermeture={selectedEmplacement.date_fermeture}
                reservations={reservations}
                onSaveReservation={handleSaveReservation}
                onCancelReservation={handleCancelReservation}
                idGroupe={idGroupe}
                idCour={idEcole}
                nomGroupe={groupe.nom}
                aderentGroupe={groupe.adherents}
                groupeCoach={groupe.coaches}
                userRole={userRole}
                sportId={sportId}
              />
            )}
          </Box>
        )
      }
    </Box >
  );
}