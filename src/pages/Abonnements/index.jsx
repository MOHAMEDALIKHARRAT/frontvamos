import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Container,
  Typography,
  Box,
  Paper,
  CircularProgress,
  Alert,
  Snackbar,
  Button,
  alpha,
  useTheme,
  Tabs,
  Tab,
  Chip,
  Card,
  IconButton
} from "@mui/material";
import {
  Add as AddIcon,
  Refresh as RefreshIcon,
  Clear as ClearIcon,
  People as PeopleIcon,
  Subscriptions as SubscriptionsIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon
} from "@mui/icons-material";
import { useLocation } from "react-router-dom";

// Import des composants
import AbonnementStats from "./dashboard/AbonnementStats";
import SearchFilters from "./dashboard/SearchFilters";
import AbonnementsTable from "./dashboard/AbonnementsTable";
// import ReservationTable from "./dashboard/ReservationTable";
import ModalAbonnement from "./ModalAbonnement";
import SearchFiltersReservation from "./dashboard/SearchFiltersReservation";
import AbonnementEditModal from "./dashboard/AbonnementEditModal";
import GestionDepenses from "./dashboard/GestionDepenses";



const SessionForm = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const theme = useTheme();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const adherentIdFromUrl = searchParams.get("adherent_id");

  const [adherents, setAdherents] = useState([]);
  const [cours, setCours] = useState([]);
  const [abonnements, setAbonnements] = useState([]);
  const [passagers, setPassagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAbonnements, setLoadingAbonnements] = useState(false);
  const [loadingPassagers, setLoadingPassagers] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [openDepensesDialog, setOpenDepensesDialog] = useState(false);
  const [selectedAbonnement, setSelectedAbonnement] = useState(null);

  // États pour les filtres
  const [searchTerm, setSearchTerm] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [sortBy, setSortBy] = useState("recent");

  // États pour la pagination
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalAbonnements, setTotalAbonnements] = useState(0);

  // Nouvel état pour le tab principal
  const [mainTab, setMainTab] = useState(1);

  // Ajoutez ces états après vos autres états de filtrage
  const [selectedTerrain, setSelectedTerrain] = useState("");
  const [selectedStatut, setSelectedStatut] = useState("");

  // Load initial data
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [adherentsRes, coursRes, passagersRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/adherents/allAdherents`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/ecole`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          axios.get(`${API_BASE_URL}/reservation/res`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
        ]);

        setAdherents(adherentsRes.data);
        setCours(coursRes.data);
        setPassagers(passagersRes.data || []);

        // Fetch first page of abonnements
        await fetchAbonnements(1, true);

        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const fetchAbonnements = async (pageNum, isInitial = false) => {
    if (loadingAbonnements) return;

    setLoadingAbonnements(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/abnmts`, {
        params: { page: pageNum, limit: 20 },
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const { data, pagination } = response.data;

      if (isInitial) {
        setAbonnements(data);
      } else {
        setAbonnements(prev => [...prev, ...data]);
      }

      setTotalAbonnements(pagination.total);
      setHasMore(pageNum < pagination.totalPages);
      setPage(pageNum);
    } catch (err) {
      console.error("Error fetching abonnements:", err);
      setError("Erreur lors du chargement des abonnements");
    } finally {
      setLoadingAbonnements(false);
    }
  };

  const loadMoreAbonnements = () => {
    if (hasMore && !loadingAbonnements) {
      fetchAbonnements(page + 1);
    }
  };

  // Fonction pour obtenir le nom d'un adhérent
  const getAdherentName = (id) => {
    const adherent = adherents.find((a) => a.id === id);
    return adherent ? `${adherent.nom} ${adherent.prenom}` : "Inconnu";
  };

  // Filtrer les abonnements en fonction des critères de recherche
  const filteredAbonnements = useMemo(() => {
    let filtered = abonnements;

    // Filtre par nom d'adhérent
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(abonnement => {
        const adherentName = getAdherentName(abonnement.adherent_id).toLowerCase();
        return adherentName.includes(term);
      });
    }

    // Filtre par date de début
    if (dateDebut) {
      const startDate = new Date(dateDebut);
      filtered = filtered.filter(abonnement => {
        const abonnementDate = new Date(abonnement.date_debut);
        return abonnementDate >= startDate;
      });
    }

    // Filtre par date de fin
    if (dateFin) {
      const endDate = new Date(dateFin);
      filtered = filtered.filter(abonnement => {
        const abonnementDate = new Date(abonnement.date_fin);
        return abonnementDate <= endDate;
      });
    }

    // Filtre par statut (onglets)
    if (mainTab === 1) {
      const today = new Date();
      if (activeTab === 1) {
        filtered = filtered.filter(abonnement => {
          const endDate = new Date(abonnement.date_fin);
          return endDate >= today;
        });
      } else if (activeTab === 2) {
        filtered = filtered.filter(abonnement => {
          const endDate = new Date(abonnement.date_fin);
          return endDate < today;
        });
      }
    }

    const sorted = [...filtered];
    // Trier les résultats
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "recent":
          return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        case "ancien":
          return new Date(a.created_at || 0) - new Date(b.created_at || 0);
        case "nom":
          return getAdherentName(a.adherent_id).localeCompare(getAdherentName(b.adherent_id));
        case "prix":
          return b.prix_ttc - a.prix_ttc;
        default:
          return 0;
      }
    });

    return sorted;
  }, [abonnements, searchTerm, dateDebut, dateFin, activeTab, sortBy, adherents, mainTab]);

  // Filtrer les réservations
  const filteredReservation = useMemo(() => {
    let filtered = passagers;

    if (mainTab === 0) {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(passager => {
          const clientName = passager.client ? passager.client.toLowerCase() : "";
          return clientName.includes(term);
        });
      }

      if (selectedTerrain) {
        filtered = filtered.filter(passager => {
          const terrain = passager.terrain || "";
          return terrain === selectedTerrain;
        });
      }

      if (selectedStatut) {
        filtered = filtered.filter(passager => {
          const statut = passager.statut ? passager.statut.toLowerCase() : "";
          return statut === selectedStatut.toLowerCase();
        });
      }

      if (dateDebut) {
        const startDate = new Date(dateDebut);
        filtered = filtered.filter(passager => {
          if (!passager.jour) return false;

          try {
            const datePart = passager.jour.split(' ')[1];
            if (!datePart) return false;

            const [day, month, year] = datePart.split('/');
            const passagerDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day) + 1);

            return passagerDate >= startDate;
          } catch (error) {
            console.error("Erreur conversion date:", passager.jour, error);
            return false;
          }
        });
      }

      if (dateFin) {
        const endDate = new Date(dateFin);
        filtered = filtered.filter(passager => {
          if (!passager.jour) return false;

          try {
            const datePart = passager.jour.split(' ')[1];
            if (!datePart) return false;

            const [day, month, year] = datePart.split('/');
            const passagerDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));

            return passagerDate <= endDate;
          } catch (error) {
            console.error("Erreur conversion date:", passager.jour, error);
            return false;
          }
        });
      }

      if (activeTab === 1) {
        filtered = filtered.filter(passager => passager.type === "passager");
      } else if (activeTab === 2) {
        filtered = filtered.filter(passager => passager.type === "groupe");
      }

      filtered.sort((a, b) => {
        try {
          switch (sortBy) {
            case "recent":
              const dateA = convertDateStringToDate(a.jour);
              const dateB = convertDateStringToDate(b.jour);
              return dateB - dateA;

            case "ancien":
              const dateAOld = convertDateStringToDate(a.jour);
              const dateBOld = convertDateStringToDate(b.jour);
              return dateAOld - dateBOld;

            case "nom":
              return (a.client || "").localeCompare(b.client || "");

            case "prix":
              return (b.prixTotal || 0) - (a.prixTotal || 0);

            case "date":
              const dateADate = convertDateStringToDate(a.jour);
              const dateBDate = convertDateStringToDate(b.jour);
              return dateBDate - dateADate;

            default:
              return 0;
          }
        } catch (error) {
          console.error("Erreur tri:", error);
          return 0;
        }
      });
    }

    return filtered;
  }, [passagers, searchTerm, selectedTerrain, selectedStatut, dateDebut, dateFin, activeTab, sortBy, mainTab]);

  // Fonction utilitaire pour convertir les dates
  const convertDateStringToDate = (dateString) => {
    if (!dateString) return new Date(0);

    try {
      if (dateString.includes('/')) {
        const datePart = dateString.split(' ')[1];
        if (datePart) {
          const [day, month, year] = datePart.split('/');
          return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
      }
      return new Date(dateString);
    } catch (error) {
      console.error("Erreur conversion date:", dateString, error);
      return new Date(0);
    }
  };

  const uniqueTerrains = useMemo(() => {
    const terrains = passagers.map(p => p.terrain).filter(Boolean);
    return [...new Set(terrains)].sort();
  }, [passagers]);

  // Reload data after creation
  useEffect(() => {
    if (success) {
      const reloadData = async () => {
        if (mainTab === 0) {
          setLoadingAbonnements(true);
        } else {
          setLoadingPassagers(true);
        }

        try {
          if (mainTab === 0) {
            await fetchAbonnements(1, true);
          } else {
            const response = await axios.get(`${API_BASE_URL}/reservation/res`, {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
            setPassagers(response.data || []);
          }
        } catch (err) {
          console.error("Error loading data:", err);
        } finally {
          setLoadingAbonnements(false);
          setLoadingPassagers(false);
        }
      };
      reloadData();
    }
  }, [success, mainTab]);

  const handleEditAbonnement = (abonnement) => {
    setSelectedAbonnement(abonnement);
    setEditModalOpen(true);
  };

  const handleSubmitSuccess = () => {
    setSuccess(true);
    setSuccessMessage("Abonnement créé avec succès !");
    setModalOpen(false);
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setDateDebut("");
    setDateFin("");
    setActiveTab(0);
    setSortBy("recent");
    setSelectedTerrain("");
    setSelectedStatut("");
  };

  const refreshData = async () => {
    if (mainTab === 0) {
      setLoadingAbonnements(true);
    } else {
      setLoadingPassagers(true);
    }

    try {
      if (mainTab === 0) {
        await fetchAbonnements(1, true);
      } else {
        const response = await axios.get(`${API_BASE_URL}/reservation/res`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setPassagers(response.data || []);
      }

      setSuccess(true);
      setSuccessMessage("Données actualisées avec succès !");
    } catch (err) {
      setError("Erreur lors de l'actualisation des données");
    } finally {
      setLoadingAbonnements(false);
      setLoadingPassagers(false);
    }
  };

  const handleDeleteAbonnement = async (id) => {
    try {
      setLoadingAbonnements(true);
      await axios.delete(`${API_BASE_URL}/abnmts/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      await fetchAbonnements(1, true);

      setSuccess(true);
      setSuccessMessage("Abonnement supprimé avec succès !");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Erreur lors de la suppression de l'abonnement"
      );
    } finally {
      setLoadingAbonnements(false);
    }
  };

  const handleUpdateAbonnement = async (id, updatedData) => {
    try {
      setLoadingAbonnements(true);
      // Ensure numeric values are sent as numbers if required, or strings if API expects strings.
      // Usually APIs are flexible but let's be safe.

      await axios.put(`${API_BASE_URL}/abnmts/${id}/details`, updatedData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      await fetchAbonnements(1, true);

      setSuccess(true);
      setSuccessMessage("Abonnement mis à jour avec succès !");
      setEditModalOpen(false);
    } catch (err) {
      console.error("Update error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Erreur lors de la mise à jour de l'abonnement"
      );
    } finally {
      setLoadingAbonnements(false);
    }
  };

  const handleDepenseAdded = () => {
    setSuccess(true);
    setSuccessMessage("Dépense enregistrée avec succès!");
    // You might want to refresh stats here if they depend on expenses
  };

  const handleDeletePassager = async (id) => {
    try {
      setLoadingPassagers(true);
      await axios.delete(`${API_BASE_URL}/reservation/res/${id}`);

      const response = await axios.get(`${API_BASE_URL}/reservation/res`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setPassagers(response.data || []);

      setSuccess(true);
      setSuccessMessage("Passager supprimé avec succès !");
      window.location.reload();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Erreur lors de la suppression du passager"
      );
    } finally {
      setLoadingPassagers(false);
    }
  };

  const handleMainTabChange = (event, newValue) => {
    setMainTab(newValue);
    setActiveTab(0);
    handleClearFilters();
  };

  if (loading) {
    return (
      <Container
        maxWidth="md"
        sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress
            size={60}
            thickness={4}
            sx={{ mb: 2, color: "#d4af37" }}
          />
          <Typography variant="h6" sx={{ color: "#000" }}>
            Chargement des données...
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth={false} sx={{ py: 3 }}>
      {/* Nouveau Header Premium style "Tableau de Bord" */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 4,
        mt: 2,
        pb: 2,
        borderBottom: '1px solid #eee'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ width: 4, height: 40, bgcolor: '#d4af37', borderRadius: 1 }} />
          <Typography variant="h4" sx={{ fontWeight: '800', color: '#000', letterSpacing: '-0.5px' }}>
            Abonnement
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            onClick={() => setModalOpen(true)}
            startIcon={<AddIcon />}
            sx={{
              bgcolor: '#d4af37',
              color: '#000',
              fontWeight: '800',
              borderRadius: 2,
              px: 3,
              py: 1,
              boxShadow: '0 4px 12px rgba(212,175,55,0.2)',
              '&:hover': {
                bgcolor: '#b8941f',
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 16px rgba(212,175,55,0.3)',
              },
              transition: 'all 0.2s'
            }}
          >
            NOUVEL ABONNEMENT
          </Button>
          {/* <Button
            variant="contained"
            onClick={() => setOpenDepensesDialog(true)}
            startIcon={<AddIcon />}
            sx={{
              bgcolor: '#1a1a1a',
              color: '#d4af37',
              fontWeight: '800',
              borderRadius: 2,
              px: 3,
              py: 1,
              '&:hover': {
                bgcolor: '#000',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.2s'
            }}
          >
            NOUVELLE DÉPENSE
          </Button> */}
        </Box>
      </Box>

      {/* Cartes de statistiques */}
      <AbonnementStats
        abonnements={abonnements}
        handleOpenDepensesDialog={() => setOpenDepensesDialog(true)}
      />

      {/* Conteneur Unifié Filtres + Table */}
      <Paper elevation={0} sx={{
        borderRadius: 3,
        overflow: 'hidden',
        border: '2px solid #000',
        bgcolor: '#fff',
        mb: 4
      }}>
        {mainTab === 0 ? (
          // <SearchFiltersReservation
          //   searchTerm={searchTerm}
          //   setSearchTerm={setSearchTerm}
          //   dateDebut={dateDebut}
          //   setDateDebut={setDateDebut}
          //   dateFin={dateFin}
          //   setDateFin={setDateFin}
          //   activeTab={activeTab}
          //   setActiveTab={setActiveTab}
          //   sortBy={sortBy}
          //   setSortBy={setSortBy}
          //   filteredReservations={filteredReservation}
          //   onClearFilters={handleClearFilters}
          //   onRefresh={refreshData}
          //   terrains={uniqueTerrains}
          //   selectedTerrain={selectedTerrain}
          //   setSelectedTerrain={setSelectedTerrain}
          //   selectedStatut={selectedStatut}
          //   setSelectedStatut={setSelectedStatut}
          //   mainTab={mainTab}
          //   onMainTabChange={handleMainTabChange}
          //   reservationCount={passagers.length}
          //   abonnementCount={abonnements.length}
          //   sx={{ border: 'none', mb: 0, borderRadius: 0 }}
          // />
          <></>
        ) : (
          <SearchFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            dateDebut={dateDebut}
            setDateDebut={setDateDebut}
            dateFin={dateFin}
            setDateFin={setDateFin}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            sortBy={sortBy}
            setSortBy={setSortBy}
            filteredAbonnements={filteredAbonnements}
            onClearFilters={handleClearFilters}
            onRefresh={refreshData}
            mainTab={mainTab}
            onMainTabChange={handleMainTabChange}
            reservationCount={passagers.length}
            abonnementCount={abonnements.length}
            sx={{ border: 'none', mb: 0, borderRadius: 0 }}
          />
        )}
        <Box sx={{ height: '1px', bgcolor: '#eee', mx: 4 }} />
        {mainTab === 0 ? (
          // <ReservationTable
          //   passagers={filteredReservation}
          //   loading={loadingPassagers}
          //   onDelete={handleDeletePassager}
          // />
          <></>
        ) : (
          <AbonnementsTable
            abonnements={filteredAbonnements}
            loading={loadingAbonnements}
            adherents={adherents}
            cours={cours}
            onEdit={handleEditAbonnement}
            onDelete={handleDeleteAbonnement}
            getAdherentName={getAdherentName}
            loadMore={loadMoreAbonnements}
            hasMore={hasMore}
          />
        )}
      </Paper>

      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="success"
          onClose={() => setSuccess(false)}
          sx={{
            borderRadius: 2,
            bgcolor: '#d4af37',
            color: '#000',
            fontWeight: '600',
            border: '2px solid #000',
            '& .MuiAlert-icon': {
              color: '#000'
            }
          }}
        >
          {successMessage}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => setError(null)}
          sx={{
            borderRadius: 2,
            bgcolor: '#000',
            color: '#fff',
            fontWeight: '600',
            border: '2px solid #d4af37',
            '& .MuiAlert-icon': {
              color: '#d4af37'
            }
          }}
        >
          {error}
        </Alert>
      </Snackbar>


      {/* Composant GestionDepenses */}
      <GestionDepenses
        open={openDepensesDialog}
        onClose={() => setOpenDepensesDialog(false)}
        onDepenseAdded={handleDepenseAdded}
      />

      {/* Modale d'ajout d'abonnement */}
      <ModalAbonnement
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        adherents={adherents}
        cours={cours}
        onSuccess={handleSubmitSuccess}
      />

      {/* Modale d'édition d'abonnement */}
      <AbonnementEditModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        abonnement={selectedAbonnement}
        adherents={adherents}
        cours={cours}
        onUpdate={handleUpdateAbonnement}
      />
    </Container >
  );
};

export default SessionForm;