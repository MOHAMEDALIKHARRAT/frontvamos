import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PresenceModal from "../groupe/PresenceModal";
import Calendar from "../groupe/Calendar";
import Reservation from "./Reservation";
import Ecole from "./Ecole";
import Vente from "./Vente";
import GestionDepenses from "./GestionDepenses";
import GestionTypeDepenses from "./GestionTypeDepenses";
import PaiementCoachModal from "./PaiementCoachModal";
import HistoriquePaiementsCoach from "./HistoriquePaiementsCoach";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  CircularProgress,
  Alert,
  TextField,
  Button,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButtonGroup,
  ToggleButton,
  IconButton,
  Container,
  Paper,
  Collapse,
  Chip,
  Divider,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import {
  Receipt as ReceiptIcon,
  Group as GroupIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarIcon,
  EventSeat as ReservationIcon,
  TrendingDown as ExpenseTotalIcon,
  FilterList as FilterIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Payment as PaymentIcon,
  AccountBalance as BankIcon,
  CreditCard as CreditCardIcon,
  SwapHoriz as TransferIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  AccountBalanceWallet as AvanceIcon,
  ShoppingCart as ShoppingCartIcon,
  BarChart as BarChartIcon,
  EditCalendar as EditCalendarIcon,
  Settings as SettingsIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  History as HistoryIcon,
} from "@mui/icons-material";
import "./index.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const VAMOS_APP_URL = "https://vamos.app-21c.com/#/login";

const styles = {
  glass: {
    background: "rgba(255, 255, 255, 0.7)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.07)",
  },
  primary: {
    color: "#D9D932",
    light: "#F2F2A1",
    dark: "#252501",
    hover: "#C4C42D",
    gradient: "linear-gradient(135deg, #D9D932 0%, #B8B82A 100%)",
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
  },
};

const EmplacementType = {
  RESERVATION: "reservation",
  ECOLE: "ecole",
  VENTE: "vente",
};

const getFreshToken = () => {
  let token = localStorage.getItem("authToken");
  if (!token) {
    throw new Error("Token non trouvé. Veuillez vous reconnecter.");
  }
  token = token.trim();
  token = token.replace(/^['"]|['"]$/g, "");
  if (!token || token === "null" || token === "undefined") {
    localStorage.removeItem("authToken");
    throw new Error("Token invalide. Veuillez vous reconnecter.");
  }
  const parts = token.split(".");
  if (parts.length !== 3) {
    localStorage.removeItem("authToken");
    throw new Error("Token mal formaté. Veuillez vous reconnecter.");
  }
  if (!parts[0] || !parts[1] || !parts[2]) {
    localStorage.removeItem("authToken");
    throw new Error("Token incomplet. Veuillez vous reconnecter.");
  }
  return token;
};

const createAxiosInstance = () => {
  const instance = axios.create();
  instance.interceptors.request.use(
    (config) => {
      try {
        const token = getFreshToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      } catch (error) {
        localStorage.removeItem("authToken");
        setTimeout(() => {
          window.location.href = "/login";
        }, 100);
        return Promise.reject(error);
      }
    },
    (error) => {
      return Promise.reject(error);
    }
  );
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        if (
          error.response.status === 400 &&
          error.response.data?.code === "MALFORMED_TOKEN"
        ) {
          localStorage.removeItem("authToken");
          setTimeout(() => (window.location.href = "/login"), 100);
        } else if (error.response.status === 401) {
          localStorage.removeItem("authToken");
          setTimeout(() => (window.location.href = "/login"), 100);
        }
      }
      return Promise.reject(error);
    }
  );
  return instance;
};

export default function PrincipalContainer() {
  const navigate = useNavigate();
  const isAutorised =
    localStorage.getItem("userRole") == "admin" ||
    localStorage.getItem("userRole") == "recepcioniste";
  const [initialLoading, setInitialLoading] = useState(true);
  const [categories, setCategories] = useState({
    [EmplacementType.RESERVATION]: [],
    [EmplacementType.ECOLE]: [],
    [EmplacementType.VENTE]: [],
  });
  const [isLoading, setIsLoading] = useState({
    emplacements: false,
    ecoles: false,
    stats: false,
  });
  const [error, setError] = useState(null);
  const [abonnements, setAbonnements] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [depenses, setDepenses] = useState([]);
  const [depensesTotal, setDepensesTotal] = useState(0);
  const [versementsStats, setVersementsStats] = useState({});
  const [recentCoachAbonnements, setRecentCoachAbonnements] = useState(null);
  const [loadingAbonnementsCoach, setLoadingAbonnementsCoach] = useState(false);
  const [expandedGroupes, setExpandedGroupes] = useState({});
  const [changeGroupeDialogOpen, setChangeGroupeDialogOpen] = useState(false);

  const [calendarDialogOpen, setCalendarDialogOpen] = useState(false);
  const [calendarGroupe, setCalendarGroupe] = useState(null);
  const [calendarReservations, setCalendarReservations] = useState([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarSportId, setCalendarSportId] = useState(1);
  const [calendarGroupeCoach, setCalendarGroupeCoach] = useState([]);

  const [filterType, setFilterType] = useState("today");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [openDepensesDialog, setOpenDepensesDialog] = useState(false);
  const [openTypeDepensesDialog, setOpenTypeDepensesDialog] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [presenceModalOpen, setPresenceModalOpen] = useState(false);
  const [currentReservation, setCurrentReservation] = useState(null);
  const [presences, setPresences] = useState([]);
  const [groupeCoach, setGroupeCoach] = useState([]);
  const [presenceLoading, setPresenceLoading] = useState(false);
  const [currentAdherents, setCurrentAdherents] = useState([]);

  // États pour le paiement du coach
  const [paiementModalOpen, setPaiementModalOpen] = useState(false);
  const [selectedGroupeForPaiement, setSelectedGroupeForPaiement] = useState(null);
  const [selectedCoachInfo, setSelectedCoachInfo] = useState(null);
  const [selectedMontantSuggere, setSelectedMontantSuggere] = useState(0);
  const [selectedStatsGroupe, setSelectedStatsGroupe] = useState(null);

  // États pour l'historique des paiements
  const [historiqueModalOpen, setHistoriqueModalOpen] = useState(false);
  const [selectedHistoriqueGroupe, setSelectedHistoriqueGroupe] = useState(null);

  const handleRedirectToVamos = () => {
    window.open(VAMOS_APP_URL, "_blank");
  };

  const toggleGroupe = (id) => {
    setExpandedGroupes((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleOpenPaiementModal = (groupe, coachInfo, montantSuggere, statsGroupe) => {
    setSelectedGroupeForPaiement(groupe);
    setSelectedCoachInfo(coachInfo);
    setSelectedMontantSuggere(montantSuggere);
    setSelectedStatsGroupe(statsGroupe);
    setPaiementModalOpen(true);
  };

  const handlePaiementSuccess = (payment) => {
    setSuccessMessage(`Paiement de ${payment.montant} dt enregistré avec succès!`);
    fetchStatsData();
    // Recharger les données du coach
    if (localStorage.getItem("userRole") === "coach") {
      loadCoachAbonnements();
    }
  };

  const loadCoachAbonnements = async () => {
    try {
      setLoadingAbonnementsCoach(true);
      const axiosInstance = createAxiosInstance();
      const coachRes = await axiosInstance.post(
        `${API_BASE_URL}/coaches/find-by-email`,
        { email: localStorage.getItem("userEmail") }
      );
      const coachId = coachRes.data?.id;
      const response = await axiosInstance.post(`${API_BASE_URL}/reservation/res/coach/abonnements`, {
        idCoach: coachId,
      });
      setRecentCoachAbonnements(response.data);
    } catch (err) {
      console.error("Erreur abonnements coach", err);
    } finally {
      setLoadingAbonnementsCoach(false);
    }
  };

  const handleOpenHistorique = (groupe) => {
    setSelectedHistoriqueGroupe(groupe);
    setHistoriqueModalOpen(true);
  };

  const handleOpenCalendarDialog = async (groupe) => {
    setCalendarGroupe(groupe);
    setCalendarDialogOpen(true);
    setCalendarLoading(true);
    setCalendarGroupeCoach([]);
    const empNom = groupe.emplacement?.nom?.toLowerCase() || "";
    if (empNom.includes("tennis")) {
      setCalendarSportId(3);
    } else if (empNom.includes("football")) {
      setCalendarSportId(2);
    } else {
      setCalendarSportId(1);
    }
    try {
      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance.get(
        `${API_BASE_URL}/reservation/res?idEmplacement=${groupe.emplacement.id}`
      );
      setCalendarReservations(response.data || []);
      if (groupe.id) {
        const groupDetailsRes = await axiosInstance.get(
          `${API_BASE_URL}/groups/${groupe.id}`
        );
        const detailedGroup = groupDetailsRes.data || {};
        setCalendarGroupeCoach(detailedGroup.coaches || []);
      }
    } catch (err) {
      console.error("Erreur lors du chargement des réservations:", err);
      setCalendarReservations([]);
    } finally {
      setCalendarLoading(false);
    }
  };

  const handleCloseCalendarDialog = () => {
    setCalendarDialogOpen(false);
    setCalendarGroupe(null);
    setCalendarReservations([]);
    setCalendarGroupeCoach([]);
  };

  const handleNavigateToGroupe = (groupe) => {
    const groupId = groupe?.groupe_id ?? groupe?.id;
    const ecoleId = groupe?.ecole_id;
    if (!groupId || !ecoleId) return;
    setChangeGroupeDialogOpen(false);
    navigate(`/groupe/${groupId}/ecole/${ecoleId}`);
  };

  const handleOpenChangeGroupeDialog = () => {
    const groupes = recentCoachAbonnements?.groupes || [];
    if (groupes.length === 1) {
      handleNavigateToGroupe(groupes[0]);
      return;
    }
    setChangeGroupeDialogOpen(true);
  };

  const handleCloseChangeGroupeDialog = () => {
    setChangeGroupeDialogOpen(false);
  };

  const calendarConvertirDate = (reservation) => {
    try {
      const dateMatch = reservation.jour.match(/\d{2}\/\d{2}\/\d{4}/);
      const heureFinMatch = reservation.creneau.match(/-(\d{2})h(\d{2})/);
      if (dateMatch && heureFinMatch) {
        const [jour, mois, annee] = dateMatch[0].split("/");
        const heures = heureFinMatch[1];
        const minutes = heureFinMatch[2];
        return `${annee}-${mois}-${jour}T${heures}:${minutes}:00`;
      }
    } catch (error) {
      console.error("Erreur de conversion de date:", error);
    }
    return new Date().toISOString().split(".")[0];
  };

  const handleCalendarSaveReservation = async (reservationData) => {
    if (!calendarGroupe) return;
    const dateDeReservation = calendarConvertirDate(reservationData);
    const reservationComplete = {
      ...reservationData,
      dateDeReservation,
      sportId: calendarSportId,
    };
    try {
      const axiosInstance = createAxiosInstance();
      if (reservationData.id) {
        await axiosInstance.put(
          `${API_BASE_URL}/reservation/res/${reservationData.id}`,
          reservationComplete
        );
      } else {
        await axiosInstance.post(
          `${API_BASE_URL}/reservation/resNew`,
          reservationComplete
        );
      }
      const response = await axiosInstance.get(
        `${API_BASE_URL}/reservation/res?idEmplacement=${calendarGroupe.emplacement.id}`
      );
      setCalendarReservations(response.data || []);
    } catch (err) {
      console.error("Erreur lors de la sauvegarde:", err);
    }
  };

  const handleCalendarCancelReservation = async (currentReservation) => {
    if (!calendarGroupe) return;
    const dateDeReservation = calendarConvertirDate(currentReservation);
    const terrain = currentReservation.terrain;
    try {
      const axiosInstance = createAxiosInstance();
      await axiosInstance.delete(
        `${API_BASE_URL}/reservation/res/${currentReservation.id}?idEmplacement=${calendarGroupe.emplacement.id}&sportId=${calendarSportId}&dateDeReservation=${encodeURIComponent(dateDeReservation)}&terrain=${terrain}`
      );
      const response = await axiosInstance.get(
        `${API_BASE_URL}/reservation/res?idEmplacement=${calendarGroupe.emplacement.id}`
      );
      setCalendarReservations(response.data || []);
    } catch (err) {
      console.error("Erreur lors de l'annulation:", err);
    }
  };

  const fetchVersementsStats = async () => {
    try {
      let url = `${API_BASE_URL}/versements/stats?filterType=${filterType}`;
      if (filterType === "month" && selectedMonth && selectedYear) {
        url += `&month=${selectedMonth}&year=${selectedYear}`;
      } else if (filterType === "year" && selectedYear) {
        url += `&year=${selectedYear}`;
      } else if (filterType === "custom" && startDate && endDate) {
        url += `&startDate=${startDate}&endDate=${endDate}`;
      }
      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance.get(url);
      return response.data.data || {};
    } catch (err) {
      return {};
    }
  };

  const parseReservationDate = (dateString) => {
    if (!dateString) return new Date();
    const datePart = dateString.split(" ")[1];
    const [day, month, year] = datePart.split("/");
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  };

  const parseCreatedAt = (dateString) => {
    if (!dateString) return new Date();
    return new Date(dateString);
  };

  const filterByDate = (data, dateField) => {
    if (filterType === "all") return data;
    if (filterType === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return data.filter((item) => {
        let itemDate;
        if (dateField === "jour") {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = parseCreatedAt(item[dateField]);
        }
        return itemDate >= today && itemDate < tomorrow;
      });
    }
    if (filterType === "month") {
      if (!selectedMonth) return data;
      const monthStart = new Date(selectedYear, parseInt(selectedMonth) - 1, 1);
      const monthEnd = new Date(selectedYear, parseInt(selectedMonth), 0);
      monthEnd.setHours(23, 59, 59, 999);
      return data.filter((item) => {
        let itemDate;
        if (dateField === "jour") {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = parseCreatedAt(item[dateField]);
        }
        return itemDate >= monthStart && itemDate <= monthEnd;
      });
    }
    if (filterType === "year") {
      const yearStart = new Date(selectedYear, 0, 1);
      const yearEnd = new Date(selectedYear, 11, 31);
      yearEnd.setHours(23, 59, 59, 999);
      return data.filter((item) => {
        let itemDate;
        if (dateField === "jour") {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = parseCreatedAt(item[dateField]);
        }
        return itemDate >= yearStart && itemDate <= yearEnd;
      });
    }
    if (filterType === "custom" && startDate && endDate) {
      const customStart = new Date(startDate);
      customStart.setHours(0, 0, 0, 0);
      const customEnd = new Date(endDate);
      customEnd.setHours(23, 59, 59, 999);
      return data.filter((item) => {
        let itemDate;
        if (dateField === "jour") {
          itemDate = parseReservationDate(item[dateField]);
        } else {
          itemDate = parseCreatedAt(item[dateField]);
        }
        return itemDate >= customStart && itemDate <= customEnd;
      });
    }
    return data;
  };

  const fetchStatsData = async () => {
    try {
      setIsLoading((prev) => ({ ...prev, stats: true }));
      const axiosInstance = createAxiosInstance();
      const [
        abonnementsResponse,
        reservationsResponse,
        depensesResponse,
        depensesTotalResponse,
        versementsStatsResponse,
      ] = await Promise.all([
        axiosInstance
          .get(`${API_BASE_URL}/abnmts`)
          .catch((err) => ({ data: { data: [] } })),
        (async () => {
          if (localStorage.getItem("userRole") === "coach") {
            const coachRes = await axiosInstance.post(
              `${API_BASE_URL}/coaches/find-by-email`,
              { email: localStorage.getItem("userEmail") }
            );
            const coachId = coachRes.data?.id;
            setLoadingAbonnementsCoach(true);
            axiosInstance
              .post(`${API_BASE_URL}/reservation/res/coach/abonnements`, {
                idCoach: coachId,
              })
              .then((res) => setRecentCoachAbonnements(res.data))
              .catch((err) => console.error("Erreur abonnements coach", err))
              .finally(() => setLoadingAbonnementsCoach(false));
            return axiosInstance.post(`${API_BASE_URL}/reservation/res/coach`, {
              idCoach: coachId,
            });
          }
          return axiosInstance.get(`${API_BASE_URL}/reservation/res`);
        })().catch((err) => ({ data: [] })),
        axiosInstance
          .get(`${API_BASE_URL}/depenses`)
          .catch((err) => ({ data: [] })),
        axiosInstance
          .get(`${API_BASE_URL}/depenses/total`)
          .catch((err) => ({ data: { total_depenses: 0 } })),
        fetchVersementsStats(),
      ]);
      setAbonnements(abonnementsResponse?.data?.data || []);
      setReservations(reservationsResponse?.data || []);
      setDepenses(depensesResponse?.data || []);
      setDepensesTotal(depensesTotalResponse?.data?.total_depenses || 0);
      setVersementsStats(versementsStatsResponse?.parTypePaiement || {});
    } catch (err) {
    } finally {
      setIsLoading((prev) => ({ ...prev, stats: false }));
    }
  };

  const fetchData = async (endpoint, type) => {
    try {
      setIsLoading((prev) => ({ ...prev, [type]: true }));
      const axiosInstance = createAxiosInstance();
      const response = await axiosInstance
        .get(`${API_BASE_URL}/${endpoint}`)
        .catch((err) => {
          console.warn(`Erreur`);
          return { data: [] };
        });
      if (type === EmplacementType.ECOLE) {
        setCategories((prev) => ({
          ...prev,
          [EmplacementType.ECOLE]: response?.data || [],
        }));
      } else {
        const filteredData = (response?.data || []).filter(
          (e) => e?.type?.toLowerCase() === type
        );
        setCategories((prev) => ({
          ...prev,
          [type]: filteredData,
        }));
      }
      return response?.data || [];
    } catch (err) {
      return [];
    } finally {
      setIsLoading((prev) => ({ ...prev, [type]: false }));
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setInitialLoading(true);
        setError(null);
        await Promise.all([
          fetchData("emplacements", EmplacementType.RESERVATION),
          fetchData("emplacements", EmplacementType.VENTE),
          fetchData("ecole", EmplacementType.ECOLE),
          fetchStatsData(),
        ]);
      } catch (err) {
        setError(
          "Erreur lors du chargement des données. Veuillez rafraîchir la page."
        );
      } finally {
        setInitialLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (filterType !== "all" && !initialLoading) {
      fetchStatsData();
    }
  }, [filterType, selectedMonth, selectedYear, startDate, endDate]);

  useEffect(() => {
    if (localStorage.getItem("userRole") === "coach") {
      loadCoachAbonnements();
    }
  }, []);

  const refreshData = (type) => {
    if (type === EmplacementType.ECOLE) {
      fetchData("ecole", EmplacementType.ECOLE);
    } else if (type === "stats") {
      fetchStatsData();
    } else {
      fetchData("emplacements", type);
    }
  };

  const filteredAbonnements = filterByDate(abonnements, "updated_at");
  const filteredReservations = filterByDate(reservations, "updated_at");
  const filteredDepenses = filterByDate(depenses, "created_at");

  const abonnementsActifs = filteredAbonnements.filter(
    (a) => new Date(a.date_fin) >= new Date()
  );
  const abonnementsExpires = filteredAbonnements.filter(
    (a) => new Date(a.date_fin) < new Date()
  );

  const totalPaymentStats = {
    espece: {
      total: versementsStats.espece?.total || 0,
      count: versementsStats.espece?.count || 0,
    },
    cheque: {
      total: versementsStats.cheque?.total || 0,
      count: versementsStats.cheque?.count || 0,
    },
    carte: {
      total: versementsStats.carte?.total || 0,
      count: versementsStats.carte?.count || 0,
    },
    virement: {
      total: versementsStats.virement?.total || 0,
      count: versementsStats.virement?.count || 0,
    },
  };

  const caAbonnements = filteredAbonnements.reduce(
    (sum, a) => Number(sum) + (Number(a.prix_ttc) || 0),
    0
  );
  const caAbonnementsActifs = abonnementsActifs.reduce(
    (sum, a) => Number(sum) + (Number(a.prix_ttc) || 0),
    0
  );
  const caAbonnementsExpires = abonnementsExpires.reduce(
    (sum, a) => Number(sum) + (Number(a.prix_ttc) || 0),
    0
  );

  const totalAvancesAbonnements = filteredAbonnements.reduce((sum, a) => {
    const avance = Number(a.avance_paiement) || 0;
    return sum + avance;
  }, 0);

  const totalAvancesReservations = filteredReservations
    .filter((r) => r.type !== "groupe")
    .reduce((sum, r) => sum + (Number(r.avance) || 0), 0);

  const totalAvances = totalAvancesAbonnements + totalAvancesReservations;

  const caReservations = filteredReservations
    .filter((r) => r.type !== "groupe")
    .reduce((sum, r) => Number(sum) + (Number(r.prixTotal) || 0), 0);

  const depensesTotalFiltre = filteredDepenses.reduce(
    (sum, d) => sum + (Number(d.montant) || 0),
    0
  );

  const caTotal = caAbonnements + caReservations;
  const beneficeNet = totalAvances - depensesTotalFiltre;

  const mainStats = [
    {
      title: "Bénéfice Net",
      value: `${beneficeNet.toFixed(2)} dt`,
      icon: <AttachMoneyIcon />,
      color: beneficeNet >= 0 ? "#d4af37" : "#c62828",
      description: `CA Total - Dépenses: ${totalAvances.toFixed(2)} - ${depensesTotalFiltre.toFixed(2)}`,
      textColor: beneficeNet >= 0 ? "#000000" : "#ffffff",
      borderColor: beneficeNet >= 0 ? "#b8941f" : "#c62828",
    },
  ];

  const paymentStats = [
    {
      title: "Total Espèces",
      value: `${totalPaymentStats.espece.total.toFixed(2)} dt`,
      icon: <PaymentIcon />,
      color: "#d4af37",
      textColor: "#000000",
      borderColor: "#b8941f",
      description: `${totalPaymentStats.espece.count} versements`,
    },
    {
      title: "Total Chèques",
      value: `${totalPaymentStats.cheque.total.toFixed(2)} dt`,
      icon: <BankIcon />,
      color: "#333333",
      textColor: "#ffffff",
      borderColor: "#666666",
      description: `${totalPaymentStats.cheque.count} versements`,
    },
    {
      title: "Total Carte",
      value: `${totalPaymentStats.carte.total.toFixed(2)} dt`,
      icon: <CreditCardIcon />,
      color: "#f5e6b3",
      textColor: "#000000",
      borderColor: "#d4af37",
      description: `${totalPaymentStats.carte.count} versements`,
    },
    {
      title: "Total Virements",
      value: `${totalPaymentStats.virement.total.toFixed(2)} dt`,
      icon: <TransferIcon />,
      color: "#1a1a1a",
      textColor: "#d4af37",
      borderColor: "#d4af37",
      description: `${totalPaymentStats.virement.count} versements`,
    },
  ];

  const handleFilterTypeChange = (event, newFilterType) => {
    if (newFilterType !== null) {
      setFilterType(newFilterType);
    }
  };

  const handleOpenDepensesDialog = () => {
    setOpenDepensesDialog(true);
  };

  const handleCloseDepensesDialog = () => {
    setOpenDepensesDialog(false);
  };

  const handleDepenseAdded = () => {
    setSuccessMessage("Dépense enregistrée avec succès!");
    refreshData("stats");
  };

  const handleCloseSnackbar = () => {
    setSuccessMessage("");
  };

  const handleReservationClick = async (reservation) => {
    if (reservation.type !== "groupe") return;
    setCurrentReservation(reservation);
    setPresenceLoading(true);
    try {
      const axiosInstance = createAxiosInstance();
      const adherentsRes = await axiosInstance.get(
        `${API_BASE_URL}/reservation/${reservation.id}/adherents`
      );
      const existingAdherents = adherentsRes.data || [];
      const coachesRes = await axiosInstance.get(
        `${API_BASE_URL}/reservation/${reservation.id}/coaches`
      );
      const existingCoaches = coachesRes.data || [];

      let adherentsWithPresence = [];
      let coachesWithPresence = [];

      if (existingAdherents.length > 0 || existingCoaches.length > 0) {
        adherentsWithPresence = existingAdherents.map((adherent) => ({
          ...adherent,
          present: adherent.present === 1 || adherent.present === true,
        }));
        coachesWithPresence = existingCoaches.map((coach) => ({
          ...coach,
          present: coach.present === 1 || coach.present === true,
        }));
      } else {
        try {
          const groupsRes = await axiosInstance.get(`${API_BASE_URL}/groups`);
          const allGroups = groupsRes.data || [];
          const currentGroup = allGroups.find(
            (g) => g.nom === reservation.client
          );
          if (currentGroup) {
            const date = reservation.jour
              ? reservation.jour.split(" ")[1].split("/").reverse().join("-")
              : new Date().toISOString().split("T")[0];
            const groupAdherentsRes = await axiosInstance.get(
              `${API_BASE_URL}/adherents/groupe/${currentGroup.id}/date/${date}/ecole/${reservation.idEmplacement}`
            );
            adherentsWithPresence = (groupAdherentsRes.data || []).map(
              (adherent) => ({
                ...adherent,
                present: false,
              })
            );
            const groupDetailsRes = await axiosInstance.get(
              `${API_BASE_URL}/groups/${currentGroup.id}`
            );
            const detailedGroup = groupDetailsRes.data || {};
            coachesWithPresence = (detailedGroup.coaches || []).map(
              (coach) => ({
                ...coach,
                present: false,
              })
            );
            reservation.group_id_fetched = currentGroup.id;
          }
        } catch (e) {
          console.log(
            "Erreur lors de la récupération des données du groupe"
          );
        }
      }
      setPresences(adherentsWithPresence);
      setGroupeCoach(coachesWithPresence);
      setCurrentAdherents(adherentsWithPresence);
      setPresenceModalOpen(true);
    } catch (err) {
      console.error("Erreur lors du chargement des présences:", err);
      setPresences([]);
      setGroupeCoach([]);
      setPresenceModalOpen(true);
    } finally {
      setPresenceLoading(false);
    }
  };

  const handleTogglePresence = (adherentId) => {
    setPresences((prev) =>
      prev.map((adherent) =>
        adherent.id === adherentId
          ? { ...adherent, present: !adherent.present }
          : adherent
      )
    );
  };

  const handleToggleCoachPresence = (coachId) => {
    setGroupeCoach((prev) =>
      prev.map((coach) =>
        coach.id === coachId ? { ...coach, present: !coach.present } : coach
      )
    );
  };

  const handleSavePresences = () => {
    refreshData("stats");
  };

  const handleClosePresenceModal = () => {
    setPresenceModalOpen(false);
    setCurrentReservation(null);
  };

  const months = [
    { value: "1", label: "Janvier" },
    { value: "2", label: "Février" },
    { value: "3", label: "Mars" },
    { value: "4", label: "Avril" },
    { value: "5", label: "Mai" },
    { value: "6", label: "Juin" },
    { value: "7", label: "Juillet" },
    { value: "8", label: "Août" },
    { value: "9", label: "Septembre" },
    { value: "10", label: "Octobre" },
    { value: "11", label: "Novembre" },
    { value: "12", label: "Décembre" },
  ];

  const years = Array.from(
    { length: 10 },
    (_, i) => new Date().getFullYear() - 5 + i
  );

  if (initialLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress size={60} />
        <Typography variant="h6" sx={{ ml: 2 }}>
          Chargement du tableau de bord...
        </Typography>
      </Box>
    );
  }

  if (error && !initialLoading) {
    return (
      <Container maxWidth="xl" className="principal-container">
        <Alert
          severity="error"
          className="error-alert"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => window.location.reload()}
            >
              Rafraîchir
            </Button>
          }
        >
          {error}
        </Alert>
      </Container>
    );
  }

  const today = new Date();
  const formattedToday = today.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const isCoach = localStorage.getItem("userRole") === "coach";
  const seancesAujourdhui = isCoach
    ? reservations.filter((r) => r.type !== "passager")
    : reservations.filter(
      (r) =>
        r.jour && r.jour.includes(formattedToday) && r.type !== "passager"
    );

  const coachInfo = recentCoachAbonnements?.coach_info;
  const groupesData = recentCoachAbonnements?.groupes || [];

  return (
    <Container maxWidth="xl" className="principal-container">
      <Box className="header-container">
        <Typography className="header-title" variant="h4" gutterBottom>
          Tableau de Bord
        </Typography>
        <Box className="header-actions" sx={{ display: "flex", gap: 1.5 }}>
          {isAutorised && (
            <>
              <Button
                variant="contained"
                startIcon={<RemoveIcon />}
                onClick={handleOpenDepensesDialog}
                size="medium"
                className="action-button"
              >
                Nouvelle Dépense
              </Button>
              {localStorage.getItem("userRole") === "admin" && (
                <Button
                  variant="outlined"
                  startIcon={<SettingsIcon />}
                  onClick={() => setOpenTypeDepensesDialog(true)}
                  size="medium"
                  sx={{
                    borderRadius: 2,
                    borderColor: "#000",
                    color: "#000",
                    fontWeight: "600",
                    "&:hover": {
                      borderColor: "#d4af37",
                      bgcolor: "rgba(212,175,55,0.1)",
                      color: "#d4af37",
                    },
                  }}
                >
                  Gérer type de dépense
                </Button>
              )}
            </>
          )}
          {isCoach && (
            <Button
              variant="contained"
              startIcon={<TransferIcon />}
              onClick={handleOpenChangeGroupeDialog}
              size="medium"
              className="action-button"
            >
              Changer École/Groupe adhérent
            </Button>
          )}
        </Box>
      </Box>

      {isCoach && (
        <Box sx={{ mb: 4, width: "100%" }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: styles.neutral.gray900,
              fontWeight: "800",
              mb: 2,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              fontSize: "0.75rem",
            }}
          >
            <EditCalendarIcon
              sx={{ color: styles.primary.color, fontSize: 20 }}
            />
            Séances ({seancesAujourdhui.length})
          </Typography>
          {seancesAujourdhui.length === 0 ? (
            <Alert
              severity="info"
              sx={{
                backgroundColor: "#f8f9fa",
                color: "#000",
                border: "1px solid #d4af37",
                "& .MuiAlert-icon": { color: "#d4af37" },
              }}
            >
              Aucune séance programmée pour aujourd'hui.
            </Alert>
          ) : (
            <Box
              sx={{
                maxHeight: 300,
                overflowY: "auto",
                pr: 1,
                "&::-webkit-scrollbar": { width: "4px" },
                "&::-webkit-scrollbar-thumb": {
                  backgroundColor: styles.neutral.gray200,
                  borderRadius: "10px",
                },
              }}
            >
              {seancesAujourdhui.map((reservation, index) => (
                <Box
                  key={reservation.id || index}
                  onClick={() => handleReservationClick(reservation)}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    p: 2,
                    mb: 1.5,
                    backgroundColor: styles.neutral.white,
                    borderRadius: "16px",
                    border: `1px solid ${styles.neutral.gray100}`,
                    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                    cursor:
                      reservation.type === "groupe" ? "pointer" : "default",
                    "&:hover": {
                      borderColor:
                        reservation.type === "groupe"
                          ? styles.primary.color
                          : styles.neutral.gray200,
                      boxShadow:
                        reservation.type === "groupe"
                          ? "0 10px 20px rgba(0,0,0,0.05)"
                          : "none",
                      transform:
                        reservation.type === "groupe"
                          ? "translateX(8px)"
                          : "none",
                      backgroundColor:
                        reservation.type === "groupe"
                          ? styles.primary.light + "20"
                          : styles.neutral.white,
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: "12px",
                        backgroundColor: styles.primary.light,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: styles.primary.dark,
                      }}
                    >
                      <EditCalendarIcon sx={{ fontSize: 22 }} />
                    </Box>
                    <Box>
                      <Typography
                        sx={{
                          color: styles.neutral.gray900,
                          fontWeight: "700",
                          fontSize: "0.9rem",
                          lineHeight: 1.2,
                        }}
                      >
                        {reservation.jour}
                      </Typography>
                      <Typography
                        sx={{
                          color: styles.neutral.gray500,
                          fontSize: "0.8rem",
                          fontWeight: "500",
                          mt: 0.5,
                        }}
                      >
                        {reservation.creneau}
                      </Typography>
                      {reservation.client && (
                        <Typography
                          sx={{
                            color: styles.primary.dark,
                            fontSize: "0.75rem",
                            fontWeight: "600",
                            mt: 0.3,
                          }}
                        >
                          {reservation.client}
                        </Typography>
                      )}
                      {reservation.emplacement_nom && (
                        <Typography
                          sx={{
                            color: styles.neutral.gray400,
                            fontSize: "0.7rem",
                            fontWeight: "500",
                          }}
                        >
                          {reservation.emplacement_nom}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  <Chip
                    label={`${reservation.terrain}`}
                    size="small"
                    sx={{
                      background: styles.primary.gradient,
                      color: styles.neutral.white,
                      fontWeight: "800",
                      fontSize: "0.65rem",
                      height: 24,
                      boxShadow: `0 4px 10px ${styles.primary.light}`,
                    }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      )}

      {isCoach && (
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: styles.neutral.gray900,
              fontWeight: "800",
              width: "100%",
              mb: 2,
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              fontSize: "0.75rem",
            }}
          >
            <GroupIcon sx={{ color: styles.primary.color, fontSize: 20 }} />
            Groupes et Séances
          </Typography>


          {loadingAbonnementsCoach ? (
            <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
              <CircularProgress size={30} sx={{ color: styles.primary.color }} />
            </Box>
          ) : groupesData.length === 0 ? (
            <Alert
              severity="info"
              sx={{
                backgroundColor: "#f8f9fa",
                color: "#000",
                border: "1px solid #d4af37",
                "& .MuiAlert-icon": { color: "#d4af37" },
              }}
            >
              Aucun groupe trouvé pour les abonnements actifs.
            </Alert>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {groupesData.map((groupe) => {
                const statsGroupe = groupe.stats_groupe || {};
                const isGroupExpanded = expandedGroupes[groupe.id];
                const pourcentagePaye = statsGroupe.remuneration_coach?.montant_total > 0
                  ? (statsGroupe.remuneration_coach.total_paye / statsGroupe.remuneration_coach.montant_total) * 100
                  : 0;
                
                return (
                  <Card
                    key={groupe.id}
                    sx={{
                      borderRadius: "24px",
                      overflow: "hidden",
                      border: `1px solid ${styles.neutral.gray200}`,
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                  >
                    {/* En-tête du groupe */}
                    <Box
                      sx={{
                        p: 3,
                        background: `linear-gradient(135deg, ${styles.primary.light} 0%, #fff 100%)`,
                        borderBottom: `3px solid ${styles.primary.color}`,
                      }}
                    >
                      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                        <Box 
                          display="flex" 
                          alignItems="center" 
                          gap={2}
                          onClick={() => handleOpenCalendarDialog(groupe)}
                          sx={{
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                            borderRadius: "8px",
                            px: 1.5,
                            py: 0.5,
                            "&:hover": {
                              color: styles.primary.dark,
                              backgroundColor: styles.primary.light + "40",
                            },
                          }}
                        >
                          <GroupIcon sx={{ color: styles.primary.dark, fontSize: 28 }} />
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: "800", color: styles.neutral.gray900 }}>
                              {groupe.nom_groupe}
                            </Typography>
                            <Typography variant="caption" sx={{ color: styles.neutral.gray600 }}>
                              {groupe.nom_ecole}
                            </Typography>
                          </Box>
                        </Box>
                        <Box display="flex" alignItems="center" gap={2}>
                          <Box sx={{ textAlign: "right" }}>
                            <Typography variant="caption" sx={{ color: styles.neutral.gray600 }}>
                              Rémunération
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: "800", color: styles.primary.dark }}>
                              {statsGroupe.remuneration_coach?.montant_total?.toFixed(2) || 0} dt
                            </Typography>
                          </Box>
                          <IconButton
                            onClick={() => toggleGroupe(groupe.id)}
                            sx={{
                              transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                              transform: isGroupExpanded ? "rotate(180deg)" : "rotate(0deg)",
                              bgcolor: styles.neutral.white,
                              "&:hover": { bgcolor: styles.primary.light },
                            }}
                          >
                            <ExpandMoreIcon />
                          </IconButton>
                        </Box>
                      </Box>
                      
                      {/* Statistiques du groupe */}
                      <Box display="flex" gap={3} mt={2} flexWrap="wrap">
                        <Box display="flex" alignItems="center" gap={1}>
                          <ScheduleIcon sx={{ color: styles.primary.dark, fontSize: 18 }} />
                          <Typography variant="body2" sx={{ fontWeight: "600" }}>
                            {statsGroupe.nombre_seances_groupe || 0} séances
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <AttachMoneyIcon sx={{ color: styles.primary.dark, fontSize: 18 }} />
                          <Typography variant="body2" sx={{ fontWeight: "600" }}>
                            {statsGroupe.total_heures_groupe || 0} heures
                          </Typography>
                        </Box>
                        <Box flex={1} />
                        <Box sx={{ width: "250px" }}>
                          <Box display="flex" justifyContent="space-between" mb={0.5}>
                            <Typography variant="caption" sx={{ fontWeight: "600" }}>
                              Payé: {statsGroupe.remuneration_coach?.total_paye?.toFixed(2) || 0} dt
                            </Typography>
                            <Typography variant="caption" sx={{ fontWeight: "600" }}>
                              Reste: {statsGroupe.remuneration_coach?.reste_a_payer?.toFixed(2) || 0} dt
                            </Typography>
                          </Box>
                          <Box sx={{ height: 6, bgcolor: styles.neutral.gray200, borderRadius: 3, overflow: "hidden" }}>
                            <Box
                              sx={{
                                width: `${pourcentagePaye}%`,
                                height: "100%",
                                bgcolor: pourcentagePaye >= 100 ? styles.state.success : styles.primary.color,
                                borderRadius: 3,
                              }}
                            />
                          </Box>
                        </Box>
                      </Box>
                    </Box>

                    {/* Liste des adhérents du groupe */}
                    <Collapse in={isGroupExpanded} timeout="auto" unmountOnExit>
                      <Box sx={{ p: 3, backgroundColor: styles.neutral.gray50 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: "700", mb: 2, color: styles.neutral.gray700 }}>
                          Adhérents du groupe ({groupe.adherents?.length || 0})
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                          {groupe.adherents?.map((adherent) => {
                            const isExpired = new Date(adherent.date_fin) < new Date();
                            const resteAPayerAdherent = (adherent.prix_ttc || 0) - (adherent.avance_paiement || 0);
                            const isAbonnementPaye = adherent.avance_paiement >= adherent.prix_ttc;
                            
                            return (
                              <Card
                                key={adherent.id}
                                sx={{
                                  borderRadius: "16px",
                                  border: `1px solid ${styles.neutral.gray200}`,
                                  backgroundColor: styles.neutral.white,
                                }}
                              >
                                <CardContent>
                                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
                                    <Box display="flex" alignItems="center" gap={2}>
                                      <Avatar
                                        src={adherent.image}
                                        sx={{
                                          width: 48,
                                          height: 48,
                                          bgcolor: styles.primary.light,
                                          color: styles.primary.dark,
                                          fontWeight: "bold",
                                        }}
                                      >
                                        {adherent.nom?.charAt(0)}{adherent.prenom?.charAt(0)}
                                      </Avatar>
                                      <Box>
                                        <Typography variant="subtitle1" sx={{ fontWeight: "800" }}>
                                          {adherent.nom} {adherent.prenom}
                                        </Typography>
                                        <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                                          <Chip
                                            label={isExpired ? "Abonnement expiré" : "Abonnement actif"}
                                            size="small"
                                            sx={{
                                              backgroundColor: isExpired ? "#FEE2E2" : "#D1FAE5",
                                              color: isExpired ? styles.state.error : styles.state.success,
                                              fontWeight: "600",
                                              fontSize: "0.65rem",
                                              height: 22,
                                            }}
                                          />
                                          <Chip
                                            label={isAbonnementPaye ? "Payé" : `Reste: ${resteAPayerAdherent.toFixed(2)} dt`}
                                            size="small"
                                            sx={{
                                              backgroundColor: isAbonnementPaye ? "#D1FAE5" : "#FEF3C7",
                                              color: isAbonnementPaye ? styles.state.success : styles.state.warning,
                                              fontWeight: "600",
                                              fontSize: "0.65rem",
                                              height: 22,
                                            }}
                                          />
                                        </Box>
                                      </Box>
                                    </Box>
                                    <Box textAlign="right">
                                      <Typography variant="caption" sx={{ color: styles.neutral.gray500 }}>
                                        Période
                                      </Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "600" }}>
                                        {new Date(adherent.date_debut).toLocaleDateString()} - {new Date(adherent.date_fin).toLocaleDateString()}
                                      </Typography>
                                      <Typography variant="body2" sx={{ fontWeight: "700", color: styles.primary.dark, mt: 0.5 }}>
                                        {adherent.prix_ttc} dt
                                      </Typography>
                                    </Box>
                                  </Box>

                                  {/* Statistiques individuelles de l'adhérent */}
                                  {adherent.stats && (
                                    <Box sx={{ mt: 2, display: "flex", gap: 2, p: 1.5, borderRadius: "12px", backgroundColor: styles.neutral.gray100 }}>
                                      <Box sx={{ textAlign: "center", flex: 1 }}>
                                        <CheckCircleIcon sx={{ color: styles.state.success, fontSize: 20 }} />
                                        <Typography variant="body2" sx={{ fontWeight: "700" }}>
                                          {adherent.stats.nombre_seances_presentes || 0}
                                        </Typography>
                                        <Typography variant="caption">Présences</Typography>
                                      </Box>
                                      <Divider orientation="vertical" flexItem />
                                      <Box sx={{ textAlign: "center", flex: 1 }}>
                                        <ScheduleIcon sx={{ color: styles.primary.color, fontSize: 20 }} />
                                        <Typography variant="body2" sx={{ fontWeight: "700" }}>
                                          {adherent.stats.total_heures_present || 0} h
                                        </Typography>
                                        <Typography variant="caption">Heures</Typography>
                                      </Box>
                                      <Divider orientation="vertical" flexItem />
                                      <Box sx={{ textAlign: "center", flex: 1 }}>
                                        <ScheduleIcon sx={{ color: styles.neutral.gray400, fontSize: 20 }} />
                                        <Typography variant="body2" sx={{ fontWeight: "700" }}>
                                          {adherent.stats.nombre_seances_total || 0}
                                        </Typography>
                                        <Typography variant="caption">Total</Typography>
                                      </Box>
                                    </Box>
                                  )}

                                  {/* Séances de l'adhérent */}
                                  {adherent.sessions && adherent.sessions.length > 0 && (
                                    <Box sx={{ mt: 2 }}>
                                      <Typography variant="caption" sx={{ fontWeight: "700", color: styles.neutral.gray600 }}>
                                        Ses séances
                                      </Typography>
                                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}>
                                        {adherent.sessions.map((session, idx) => (
                                          <Chip
                                            key={idx}
                                            label={`${session.jour} ${session.creneau}`}
                                            size="small"
                                            sx={{
                                              backgroundColor: session.present_value === 1 ? "#D1FAE5" : styles.neutral.gray100,
                                              color: session.present_value === 1 ? styles.state.success : styles.neutral.gray600,
                                              fontWeight: "500",
                                            }}
                                          />
                                        ))}
                                      </Box>
                                    </Box>
                                  )}
                                </CardContent>
                              </Card>
                            );
                          })}
                        </Box>

                        {/* Section de paiement pour le groupe */}
                        <Box sx={{ mt: 3, p: 2, borderRadius: "16px", backgroundColor: "#FEF3C7", border: `1px solid ${styles.state.warning}` }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: "800", color: "#92400E", mb: 2 }}>
                            Rémunération pour ce groupe
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={12} md={4}>
                              <Typography variant="caption" sx={{ color: "#92400E", fontWeight: "600" }}>
                                Total séances
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: "800", color: "#92400E" }}>
                                {statsGroupe.nombre_seances_groupe || 0}
                              </Typography>
                            </Grid>
                            <Grid item xs={12} md={4}>
                              <Typography variant="caption" sx={{ color: "#92400E", fontWeight: "600" }}>
                                Heures totales
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: "800", color: "#92400E" }}>
                                {statsGroupe.total_heures_groupe || 0} h
                              </Typography>
                            </Grid>
                            <Grid item xs={12} md={4}>
                              <Typography variant="caption" sx={{ color: "#92400E", fontWeight: "600" }}>
                                Montant
                              </Typography>
                              <Typography variant="h6" sx={{ fontWeight: "800", color: "#92400E" }}>
                                {statsGroupe.remuneration_coach?.montant_total?.toFixed(2) || 0} dt
                              </Typography>
                              <Typography variant="caption" sx={{ color: "#92400E" }}>
                                ({coachInfo?.hourly_rate} dt/h)
                              </Typography>
                            </Grid>
                          </Grid>
                          <Divider sx={{ my: 2, borderColor: "#FDE68A" }} />
                          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                            <Box>
                              <Typography variant="caption" sx={{ color: "#92400E", fontWeight: "600" }}>
                                Total payé pour ce groupe
                              </Typography>
                              <Typography variant="h5" sx={{ fontWeight: "800", color: styles.state.success }}>
                                {statsGroupe.remuneration_coach?.total_paye?.toFixed(2) || 0} dt
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant="caption" sx={{ color: "#92400E", fontWeight: "600" }}>
                                Reste à payer
                              </Typography>
                              <Typography variant="h5" sx={{ fontWeight: "800", color: statsGroupe.remuneration_coach?.reste_a_payer > 0 ? styles.state.warning : styles.state.success }}>
                                {statsGroupe.remuneration_coach?.reste_a_payer?.toFixed(2) || 0} dt
                              </Typography>
                            </Box>
                            {/* <Box display="flex" gap={1}>
                              <Button
                                variant="contained"
                                startIcon={<PaymentIcon />}
                                onClick={() => handleOpenPaiementModal(
                                  groupe,
                                  coachInfo,
                                  statsGroupe.remuneration_coach?.reste_a_payer || 0,
                                  statsGroupe
                                )}
                                disabled={statsGroupe.remuneration_coach?.reste_a_payer <= 0}
                                sx={{
                                  borderRadius: "12px",
                                  backgroundColor: styles.primary.color,
                                  color: "#000",
                                  fontWeight: "700",
                                  "&:hover": {
                                    backgroundColor: styles.primary.dark,
                                    color: "#fff",
                                  },
                                  "&.Mui-disabled": {
                                    backgroundColor: styles.neutral.gray300,
                                    color: styles.neutral.gray500,
                                  }
                                }}
                              >
                                Payer le groupe
                              </Button>
                              <Button
                                variant="outlined"
                                startIcon={<HistoryIcon />}
                                onClick={() => handleOpenHistorique(groupe)}
                                sx={{
                                  borderRadius: "12px",
                                  borderColor: styles.neutral.gray300,
                                  color: styles.neutral.gray600,
                                }}
                              >
                                Historique
                              </Button>
                            </Box> */}
                          </Box>
                        </Box>
                      </Box>
                    </Collapse>
                  </Card>
                );
              })}
            </Box>
          )}
        </Box>
      )}

      {isAutorised && (
        <Box
          onClick={() => setShowStats(!showStats)}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            p: 2,
            mb: 2,
            cursor: "pointer",
            borderRadius: 2,
            border: "2px solid #000",
            backgroundColor: "#fff",
            transition: "all 0.3s ease",
            "&:hover": {
              borderColor: "#d4af37",
              boxShadow: "0 4px 12px rgba(212,175,55,0.1)",
            },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <FilterIcon sx={{ color: "#d4af37", transform: "rotate(0deg)" }} />
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: "800", color: "#000" }}
            >
              Filtres des statistiques
            </Typography>
          </Box>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              backgroundColor: "#000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "transform 0.3s ease",
              transform: showStats ? "rotate(0deg)" : "rotate(-90deg)",
            }}
          >
            <ExpandMoreIcon sx={{ color: "#d4af37" }} />
          </Box>
        </Box>
      )}

      {isAutorised && (
        <Collapse in={showStats}>
          <Card
            className="stats-filters-card"
            sx={{ mb: 4, p: 3, borderRadius: 3, border: "1px solid #e0e0e0" }}
          >
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  pb: 2,
                  borderBottom: "2px solid #f0f0f0",
                }}
              >
                <BarChartIcon sx={{ color: "#d4af37", fontSize: 32 }} />
                <Typography
                  variant="h5"
                  sx={{ fontWeight: "bold", color: "#000" }}
                >
                  Statistiques Financières
                </Typography>
              </Box>

              <Box
                sx={{
                  backgroundColor: "#d4af37",
                  p: 3,
                  borderRadius: 2,
                  border: "1px solid #b8941f",
                  color: "#000",
                }}
              >
                <Typography
                  variant="h6"
                  gutterBottom
                  sx={{
                    fontWeight: "700",
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <FilterIcon /> Filtres Avancés
                </Typography>
                <Box sx={{ mb: 3 }}>
                  <ToggleButtonGroup
                    value={filterType}
                    exclusive
                    onChange={handleFilterTypeChange}
                    aria-label="type de filtre"
                    size="small"
                    sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}
                  >
                    {[
                      { value: "all", label: "TOUTES" },
                      { value: "today", label: "AUJOURD'HUI" },
                      { value: "month", label: "CE MOIS" },
                      { value: "year", label: "CETTE ANNÉE" },
                      { value: "custom", label: "PÉRIODE" },
                    ].map((item) => (
                      <ToggleButton
                        key={item.value}
                        value={item.value}
                        sx={{
                          borderColor: "rgba(0,0,0,0.1)",
                          color:
                            filterType === item.value
                              ? "#000"
                              : "rgba(0,0,0,0.5)",
                          backgroundColor:
                            filterType === item.value
                              ? "rgba(0,0,0,0.1)"
                              : "transparent",
                          "&.Mui-selected": {
                            backgroundColor: "rgba(0,0,0,0.15)",
                            color: "#000",
                            "&:hover": { backgroundColor: "rgba(0,0,0,0.2)" },
                          },
                          "&:hover": { backgroundColor: "rgba(0,0,0,0.05)" },
                          fontWeight: "800",
                          flex: 1,
                          minWidth: "120px",
                          border: "none !important",
                          borderRadius: "4px !important",
                        }}
                      >
                        {item.label}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                </Box>

                <Grid container spacing={2}>
                  {filterType === "month" && (
                    <>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                          <InputLabel sx={{ color: "#000" }}>Mois</InputLabel>
                          <Select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            label="Mois"
                            sx={{ bgcolor: "rgba(255,255,255,0.2)" }}
                          >
                            {months.map((month) => (
                              <MenuItem key={month.value} value={month.value}>
                                {month.label}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                          <InputLabel sx={{ color: "#000" }}>Année</InputLabel>
                          <Select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            label="Année"
                            sx={{ bgcolor: "rgba(255,255,255,0.2)" }}
                          >
                            {years.map((year) => (
                              <MenuItem key={year} value={year}>
                                {year}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </>
                  )}
                  {filterType === "year" && (
                    <Grid item xs={12} sm={6} md={3}>
                      <FormControl fullWidth size="small">
                        <InputLabel sx={{ color: "#000" }}>Année</InputLabel>
                        <Select
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(e.target.value)}
                          label="Année"
                          sx={{ bgcolor: "rgba(255,255,255,0.2)" }}
                        >
                          {years.map((year) => (
                            <MenuItem key={year} value={year}>
                              {year}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  )}
                  {filterType === "custom" && (
                    <>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Date de début"
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          InputLabelProps={{
                            shrink: true,
                            sx: { color: "#000" },
                          }}
                          size="small"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              bgcolor: "rgba(255,255,255,0.2)",
                            },
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Date de fin"
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          InputLabelProps={{
                            shrink: true,
                            sx: { color: "#000" },
                          }}
                          size="small"
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              bgcolor: "rgba(255,255,255,0.2)",
                            },
                          }}
                        />
                      </Grid>
                    </>
                  )}
                </Grid>

                {filterType !== "all" && (
                  <Box
                    sx={{
                      mt: 2,
                      p: 1.5,
                      backgroundColor: "#fff",
                      borderRadius: 1.5,
                      border: "1px solid rgba(0,0,0,0.05)",
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: "#000", fontWeight: "700" }}
                    >
                      Période sélectionnée :{" "}
                      <span style={{ fontWeight: "500" }}>
                        {filterType === "today"
                          ? "Aujourd'hui"
                          : filterType === "month"
                            ? `${months.find((m) => m.value === selectedMonth)?.label} ${selectedYear}`
                            : filterType === "year"
                              ? `Année ${selectedYear}`
                              : filterType === "custom"
                                ? `Du ${startDate} au ${endDate}`
                                : "Toutes les données"}
                      </span>
                    </Typography>
                  </Box>
                )}
              </Box>

              {isLoading.stats && (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                  <CircularProgress size={40} sx={{ color: "#d4af37" }} />
                </Box>
              )}

              {!isLoading.stats && (
                <Box>
                  <div className="stats-grid">
                    {mainStats.concat(paymentStats).map((stat, index) => (
                      <Card
                        className="stat-card fade-in"
                        key={index}
                        sx={{
                          borderRadius: 3,
                          border: `1.5px solid ${stat.borderColor}`,
                          transition: "all 0.3s ease",
                          position: "relative",
                          overflow: "hidden",
                          "&:hover": {
                            transform: "translateY(-5px)",
                            boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                          },
                          background:
                            index === 0
                              ? "linear-gradient(135deg, #fff 0%, #fff8e1 100%)"
                              : "#fff",
                        }}
                      >
                        <CardContent
                          sx={{
                            p: "24px !important",
                            position: "relative",
                            zIndex: 1,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              fontWeight: "800",
                              color: "#000",
                              textTransform: "uppercase",
                              mb: 1,
                              letterSpacing: "0.05em",
                            }}
                          >
                            {stat.title}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "1.75rem",
                              fontWeight: "900",
                              color: stat.color,
                              mb: 2,
                            }}
                          >
                            {stat.value}
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            {React.cloneElement(stat.icon, {
                              sx: { fontSize: 18, color: "#d4af37" },
                            })}
                            <Typography
                              sx={{
                                fontSize: "0.75rem",
                                color: "#666",
                                fontWeight: "600",
                              }}
                            >
                              {stat.description}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              position: "absolute",
                              top: -10,
                              right: -10,
                              width: 60,
                              height: 60,
                              borderRadius: "50%",
                              backgroundColor: "rgba(212,175,55,0.05)",
                            }}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </Box>
              )}
            </Box>
          </Card>
        </Collapse>
      )}

      <GestionDepenses
        open={openDepensesDialog}
        onClose={handleCloseDepensesDialog}
        onDepenseAdded={handleDepenseAdded}
      />
      <GestionTypeDepenses
        open={openTypeDepensesDialog}
        onClose={() => setOpenTypeDepensesDialog(false)}
      />

      <Snackbar
        open={!!successMessage}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        className="snackbar"
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity="success"
          className="alert"
        >
          {successMessage}
        </Alert>
      </Snackbar>

      {localStorage.getItem("userRole") !== "coach" && (
        <Paper elevation={0} className="main-content">
          <div className="modules-grid">
            <Card className="module-card">
              <CardContent className="module-header">
                <Typography variant="h6">Réservations</Typography>
              </CardContent>
              <CardContent className="module-content">
                <Reservation
                  emplacements={categories[EmplacementType.RESERVATION]}
                  isLoading={isLoading.emplacements}
                  refreshData={() => refreshData(EmplacementType.RESERVATION)}
                  filteredReservations={filteredReservations}
                />
              </CardContent>
            </Card>

            <Card className="module-card">
              <CardContent className="module-header">
                <Typography variant="h6">École</Typography>
              </CardContent>
              <CardContent className="module-content">
                <Ecole
                  ecoles={categories[EmplacementType.ECOLE]}
                  isLoading={isLoading.ecoles}
                  refreshData={() => refreshData(EmplacementType.ECOLE)}
                />
              </CardContent>
            </Card>

            <Card className="module-card">
              <CardContent className="module-header">
                <Typography variant="h6">🛒 Vamos - Boutique</Typography>
              </CardContent>
              <CardContent className="module-content">
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    padding: 4,
                    textAlign: "center",
                  }}
                >
                  <ShoppingCartIcon
                    sx={{ fontSize: 80, color: "#d4af37", mb: 3 }}
                  />
                  <Typography
                    variant="h5"
                    gutterBottom
                    sx={{ fontWeight: "bold", mb: 2 }}
                  >
                    Accéder à la boutique Vamos
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ mb: 4, color: "text.secondary" }}
                  >
                    Cliquez sur le bouton ci-dessous pour accéder à la
                    plateforme Vamos et gérer vos ventes en ligne
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingCartIcon />}
                    onClick={handleRedirectToVamos}
                    size="large"
                    sx={{
                      backgroundColor: "#d4af37",
                      color: "#000000",
                      fontWeight: "bold",
                      padding: "12px 24px",
                      fontSize: "1.1rem",
                      "&:hover": {
                        backgroundColor: "#b8941f",
                        transform: "translateY(-2px)",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                      },
                      transition: "all 0.3s ease",
                    }}
                  >
                    Ouvrir Vamos
                  </Button>
                  <Typography
                    variant="caption"
                    sx={{ mt: 3, color: "text.secondary" }}
                  >
                    Redirection vers: https://vamos.app-21c.com/#/login
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </div>
        </Paper>
      )}

      <PresenceModal
        open={presenceModalOpen}
        onClose={handleClosePresenceModal}
        presences={presences}
        currentReservation={currentReservation}
        onTogglePresence={handleTogglePresence}
        onToggleCoachPresence={handleToggleCoachPresence}
        onSavePresences={handleSavePresences}
        idGroupe={currentReservation?.group_id}
        idCour={currentReservation?.ecole_id}
        groupeCoach={groupeCoach}
      />

      {/* Modal de paiement coach */}
      <PaiementCoachModal
        open={paiementModalOpen}
        onClose={() => setPaiementModalOpen(false)}
        groupe={selectedGroupeForPaiement}
        coachInfo={selectedCoachInfo}
        montantSuggere={selectedMontantSuggere}
        statsGroupe={selectedStatsGroupe}
        onPaiementSuccess={handlePaiementSuccess}
      />

      {/* Modal d'historique des paiements */}
      <HistoriquePaiementsCoach
        open={historiqueModalOpen}
        onClose={() => setHistoriqueModalOpen(false)}
        coachId={coachInfo?.id}
        groupeId={selectedHistoriqueGroupe?.id}
        groupeNom={selectedHistoriqueGroupe?.nom_groupe}
      />

      <Dialog
        open={changeGroupeDialogOpen}
        onClose={handleCloseChangeGroupeDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: "800" }}>
          Choisir un groupe
        </DialogTitle>
        <DialogContent sx={{ p: 2, pt: 1 }}>
          {loadingAbonnementsCoach ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
              <CircularProgress sx={{ color: styles.primary.color }} />
            </Box>
          ) : groupesData.length === 0 ? (
            <Alert
              severity="info"
              sx={{
                backgroundColor: "#f8f9fa",
                color: "#000",
                border: "1px solid #d4af37",
                "& .MuiAlert-icon": { color: "#d4af37" },
              }}
            >
              Aucun groupe disponible pour changer un adhérent.
            </Alert>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {groupesData.map((groupe) => (
                <Button
                  key={groupe.id}
                  variant="outlined"
                  onClick={() => handleNavigateToGroupe(groupe)}
                  sx={{
                    justifyContent: "space-between",
                    borderRadius: 2,
                    borderColor: styles.neutral.gray300,
                    color: styles.neutral.gray700,
                    fontWeight: "700",
                    "&:hover": {
                      borderColor: styles.primary.color,
                      bgcolor: `${styles.primary.light}20`,
                      color: styles.primary.dark,
                    },
                  }}
                >
                  {groupe.nom_groupe}
                  {groupe.nom_ecole ? ` - ${groupe.nom_ecole}` : ""}
                </Button>
              ))}
            </Box>
          )}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 2 }}>
            <Button
              onClick={handleCloseChangeGroupeDialog}
              variant="outlined"
              sx={{ borderRadius: 2 }}
            >
              Fermer
            </Button>
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog
        open={calendarDialogOpen}
        onClose={handleCloseCalendarDialog}
        fullScreen
        PaperProps={{ sx: { backgroundColor: "#F9FAFB" } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid #E5E7EB",
            backgroundColor: "#fff",
            py: 2,
            px: 3,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <EditCalendarIcon
              sx={{ color: styles.primary.color, fontSize: 28 }}
            />
            <Typography
              variant="h6"
              sx={{ fontWeight: "800", color: styles.neutral.gray900 }}
            >
              Calendrier - {calendarGroupe?.nom_groupe}{" "}
              {calendarGroupe?.nom_ecole && `(${calendarGroupe.nom_ecole})`}
            </Typography>
          </Box>
          <IconButton
            onClick={handleCloseCalendarDialog}
            sx={{
              bgcolor: styles.neutral.gray100,
              "&:hover": { bgcolor: styles.state.error, color: "#fff" },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 2, mt: 1 }}>
          {calendarLoading ? (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "50vh",
              }}
            >
              <CircularProgress sx={{ color: styles.primary.color }} />
            </Box>
          ) : calendarGroupe?.emplacement ? (
            <Calendar
              id={calendarGroupe.emplacement.id}
              nombreTerrains={calendarGroupe.emplacement.nombre_terrains}
              duree_seance={calendarGroupe.emplacement.duree_seance}
              nombre_seances={calendarGroupe.emplacement.nombre_seances}
              date_ouverture={calendarGroupe.emplacement.date_ouverture}
              date_fermeture={calendarGroupe.emplacement.date_fermeture}
              reservations={calendarReservations}
              onSaveReservation={handleCalendarSaveReservation}
              onCancelReservation={handleCalendarCancelReservation}
              idGroupe={calendarGroupe.id}
              idCour={calendarGroupe.ecole_id}
              nomGroupe={calendarGroupe.nom_groupe}
              aderentGroupe={calendarGroupe.adherents || []}
              groupeCoach={calendarGroupeCoach}
              userRole={localStorage.getItem("userRole")}
              sportId={calendarSportId}
            />
          ) : (
            <Alert severity="warning">
              Aucun emplacement trouvé pour ce groupe.
            </Alert>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
}