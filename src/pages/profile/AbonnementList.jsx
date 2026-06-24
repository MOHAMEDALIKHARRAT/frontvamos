import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card as ShadcnCard,
  CardContent as ShadcnCardContent,
} from "@/components/ui/card";
import {
  Box,
  Typography,
  Divider,
  Grid,
  Card,
  CardContent
} from "@mui/material";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import ImprimerAbonnement from "../Abonnements/dashboard/ImprimerAbonnement";
import DetailsAbonnement from "./DetailsAbonnement/DetailsAbonnement";
import SuiviSeancesModal from "./adherentCalander";
import "./AbonnementList.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const AbonnementList = ({ setActiveTab, setSelectedAbonnement }) => {
  const token = localStorage.getItem('authToken');
  const userRole = localStorage.getItem('userRole');
  const isAutorised = userRole === 'admin' || userRole === 'recepcioniste';
  const isClient = userRole === 'client';
  const { id } = useParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [abonnements, setAbonnements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [selectedAbonnementForRenew, setSelectedAbonnementForRenew] = useState(null);
  const [newPrixTTC, setNewPrixTTC] = useState(0);
  const [newAvancePaiement, setNewAvancePaiement] = useState(0);
  const [newDateDebut, setNewDateDebut] = useState("");
  const [newDateFin, setNewDateFin] = useState("");
  const [newDureeMois, setNewDureeMois] = useState(1);
  const [renewLoading, setRenewLoading] = useState(false);
  const [validiteAssurance, setValiditeAssurance] = useState("");

  // États pour la dernière assurance (nouvelle table)
  const [latestAssurance, setLatestAssurance] = useState(null);

  // États pour l'assurance
  const [assuranceData, setAssuranceData] = useState({
    assurance: "",
    type_paiement_assurance: "",
    banque: "",
    numero_compte: "",
    details_paiement: ""
  });
  const [showAssuranceAlert, setShowAssuranceAlert] = useState(false);
  const [isUpdatingAssurance, setIsUpdatingAssurance] = useState(false);

  // État pour le nouveau formulaire d'assurance (nouvelle table)
  const [newAssuranceForm, setNewAssuranceForm] = useState({
    montant: '',
    date_debut: new Date().toISOString().split('T')[0],
    date_expiration: '',
    remarque: '',
    _error: '',
    _saved: false
  });

  // État pour les données de paiement du renouvellement
  const [renewPaymentData, setRenewPaymentData] = useState({
    type_paiement: '',
    banque: '',
    numero_compte: '',
    details_paiement: ''
  });

  // États pour l'impression
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [selectedAbonnementForPrint, setSelectedAbonnementForPrint] = useState(null);

  // État pour la modale de détails
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedAbonnement, setSelectedAbonnementState] = useState(null);

  // État pour la modale client suivi des séances
  const [clientSeancesModalOpen, setClientSeancesModalOpen] = useState(false);
  const [selectedAbonnementForSeances, setSelectedAbonnementForSeances] = useState(null);


  // Styles pour les couleurs
  const styles = {
    primary: {
      color: "#D9D932",
      hover: "#C4C42D",
      light: "#FDFDEB",
      dark: "#A5A528",
      gradient: "linear-gradient(135deg, #D9D932 0%, #A5A528 100%)",
      shadow: "0 10px 20px rgba(217, 217, 50, 0.15)"
    },
    neutral: {
      black: "#171717",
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
      glass: "rgba(255, 255, 255, 0.7)"
    },
    state: {
      success: "#10B981",
      successLight: "#D1FAE5",
      warning: "#F59E0B",
      warningLight: "#FEF3C7",
      error: "#EF4444",
      errorLight: "#FEE2E2",
      info: "#3B82F6",
      infoLight: "#DBEAFE"
    },
    borderRadius: {
      card: "24px",
      button: "12px",
      badge: "30px"
    },
    shadows: {
      soft: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
      medium: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      premium: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
    }
  };

  useEffect(() => {
    const fetchAbonnements = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/adherents/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        setAbonnements(data.abonnements || []);
        setValiditeAssurance(data.date_validite_assurance || "");
      } catch (error) {
        console.error("Error fetching abonnements:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAbonnements();
  }, [id]);

  // Charger la dernière assurance depuis la nouvelle table
  useEffect(() => {
    if (!id) return;
    const fetchLatestAssurance = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/assurances/adherent/${id}/latest`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        setLatestAssurance(data);
        // Compatibilité avec l'ancienne logique basée sur validiteAssurance
        if (data && data.date_expiration) {
          setValiditeAssurance(data.date_expiration);
        }
      } catch (err) {
        console.error('Erreur chargement dernière assurance:', err);
      }
    };
    fetchLatestAssurance();
  }, [id]);

  // Effet pour surveiller les changements de la date de fin dans la modale
  useEffect(() => {
    if (renewModalOpen && newDateFin && selectedAbonnementForRenew) {
      const needsAssurance = checkAssuranceWithNewDate(newDateFin);
      if (needsAssurance !== showAssuranceAlert) {
        setShowAssuranceAlert(needsAssurance);

        // Charger les données d'assurance si nécessaire
        if (needsAssurance && id && (!assuranceData.assurance && !assuranceData.type_paiement_assurance)) {
          loadAssuranceData(id);
        }
      }
    }
  }, [newDateFin, renewModalOpen, selectedAbonnementForRenew]);

  const filteredAbonnements = abonnements
    .filter((abonnement) => {
      const ecoleNom = abonnement.currentAdherent?.groupe?.ecole_nom || abonnement.groupe?.ecole_nom || "";
      return ecoleNom.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => new Date(b.date_fin) - new Date(a.date_fin));

  const handleNavigate = (abonnement) => {
    setSelectedAbonnementState(abonnement);
    setDetailsModalOpen(true);
  };

  // Fonction pour calculer la date de fin basée sur la date de début et la durée
  const calculateEndDate = (startDate, durationMonths) => {
    if (!startDate || !durationMonths) return "";
    const date = new Date(startDate);
    date.setMonth(date.getMonth() + durationMonths);
    date.setDate(date.getDate() - 1);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Fonction pour vérifier l'assurance avec une nouvelle date de fin
  const checkAssuranceWithNewDate = (newDateFinValue) => {
    if (!newDateFinValue) return false;

    const newFinDate = new Date(newDateFinValue);
    newFinDate.setHours(0, 0, 0, 0);

    // Chercher la date d'expiration d'assurance
    const insuranceExpirationDate = 
      latestAssurance?.date_expiration || 
      validiteAssurance;

    // If there is no existing assurance validity date, require renewal
    if (!insuranceExpirationDate) {
      return true;
    }

    const assuranceDate = new Date(insuranceExpirationDate);
    assuranceDate.setHours(0, 0, 0, 0);

    const needsRenewal = newFinDate > assuranceDate;

    return needsRenewal;
  };

  // Fonction pour calculer la nouvelle date de validité de l'assurance (+1 an à partir d'aujourd'hui)
  const calculateNewAssuranceDate = () => {
    const today = new Date();
    const newDate = new Date(today);
    newDate.setFullYear(today.getFullYear() + 1);
    return newDate.toISOString().split('T')[0];
  };

  // Fonction pour charger les données d'assurance de l'adhérent
  const loadAssuranceData = async (adherentId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/adherents/${adherentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAssuranceData({
        assurance: data.assurance || "",
        type_paiement_assurance: data.type_paiement_assurance || "",
        banque: data.banque || "",
        numero_compte: data.numero_compte || "",
        details_paiement: data.details_paiement || ""
      });
      return data;
    } catch (error) {
      console.error("Error loading assurance data:", error);
      return null;
    }
  };

  const handleRenewClick = async (abonnement, e) => {
    e.stopPropagation();

    setSelectedAbonnementForRenew(abonnement);
    setNewPrixTTC(abonnement.prix_ttc);
    setNewAvancePaiement(0);
    setNewDureeMois(abonnement.durer_mois);

    // Initialiser les données de paiement
    setRenewPaymentData({
      type_paiement: abonnement.type_paiement || '',
      banque: assuranceData.banque || '',
      numero_compte: assuranceData.numero_compte || '',
      details_paiement: assuranceData.details_paiement || ''
    });

    // Calculer la nouvelle date de début = 1 jour après la date de fin de l'ancien abonnement
    const ancienneDateFin = new Date(abonnement.date_fin);
    const nouvelleDateDebut = new Date(ancienneDateFin);
    nouvelleDateDebut.setDate(nouvelleDateDebut.getDate() + 1);

    const year = nouvelleDateDebut.getFullYear();
    const month = String(nouvelleDateDebut.getMonth() + 1).padStart(2, '0');
    const day = String(nouvelleDateDebut.getDate()).padStart(2, '0');
    const formattedDateDebut = `${year}-${month}-${day}`;

    setNewDateDebut(formattedDateDebut);

    const dateFin = calculateEndDate(formattedDateDebut, abonnement.durer_mois);
    setNewDateFin(dateFin);

    const needsAssuranceUpdate = checkAssuranceWithNewDate(dateFin);
    setShowAssuranceAlert(needsAssuranceUpdate);

    let nextAssuranceStart = new Date().toISOString().split('T')[0];
    if (needsAssuranceUpdate && id) {
      // Prefer the latest assurance record if available
      if (latestAssurance && latestAssurance.date_expiration) {
        const lastExp = new Date(latestAssurance.date_expiration);
        lastExp.setDate(lastExp.getDate() + 1);
        nextAssuranceStart = lastExp.toISOString().split('T')[0];
      } else if (validiteAssurance) {
        // Fall back to adherent.date_validite_assurance
        const lastExp = new Date(validiteAssurance);
        lastExp.setDate(lastExp.getDate() + 1);
        nextAssuranceStart = lastExp.toISOString().split('T')[0];
      }
    }

    const nextAssuranceEnd = new Date(nextAssuranceStart);
    nextAssuranceEnd.setFullYear(nextAssuranceEnd.getFullYear() + 1);
    const formattedNextAssuranceEnd = nextAssuranceEnd.toISOString().split('T')[0];

    // Pré-remplir le formulaire d'assurance
    setNewAssuranceForm({
      montant: '',
      date_debut: nextAssuranceStart,
      date_expiration: formattedNextAssuranceEnd,
      remarque: '',
      _error: '',
      _saved: false
    });

    setRenewModalOpen(true);
  };

  const handleAssuranceFormChange = (field, value) => {
    setNewAssuranceForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'date_debut' && value) {
        const d = new Date(value);
        d.setFullYear(d.getFullYear() + 1);
        updated.date_expiration = d.toISOString().split('T')[0];
      }
      return updated;
    });
  };

  const handleDureeChange = (duree) => {
    const newDuree = parseInt(duree);
    setNewDureeMois(newDuree);
    if (newDateDebut && newDuree > 0) {
      const newDateFinValue = calculateEndDate(newDateDebut, newDuree);
      setNewDateFin(newDateFinValue);

      if (selectedAbonnementForRenew) {
        const needsAssurance = checkAssuranceWithNewDate(newDateFinValue);
        setShowAssuranceAlert(needsAssurance);

        if (needsAssurance && id && (!assuranceData.assurance && !assuranceData.type_paiement_assurance)) {
          loadAssuranceData(id);
        }
      }
    }
  };

  const handleDateDebutChange = (date) => {
    setNewDateDebut(date);
    if (date && newDureeMois > 0) {
      const newDateFinValue = calculateEndDate(date, newDureeMois);
      setNewDateFin(newDateFinValue);

      if (selectedAbonnementForRenew) {
        const needsAssurance = checkAssuranceWithNewDate(newDateFinValue);
        setShowAssuranceAlert(needsAssurance);

        if (needsAssurance && id && (!assuranceData.assurance && !assuranceData.type_paiement_assurance)) {
          loadAssuranceData(id);
        }
      }
    }
  };

  const handleDateFinChange = (date) => {
    setNewDateFin(date);

    if (date && selectedAbonnementForRenew) {
      const needsAssurance = checkAssuranceWithNewDate(date);
      setShowAssuranceAlert(needsAssurance);

      if (needsAssurance && id && (!assuranceData.assurance && !assuranceData.type_paiement_assurance)) {
        loadAssuranceData(id);
      }
    }

    if (newDateDebut && date) {
      const debut = new Date(newDateDebut);
      const fin = new Date(date);
      fin.setDate(fin.getDate() + 1);

      let mois = (fin.getFullYear() - debut.getFullYear()) * 12;
      mois -= debut.getMonth();
      mois += fin.getMonth();

      if (fin.getDate() < debut.getDate()) {
        mois--;
      }

      if (mois > 0) {
        setNewDureeMois(mois);
      }
    }
  };

  const handlePrintClick = (abonnement, e) => {
    e.stopPropagation();
    setSelectedAbonnementForPrint(abonnement);
    setPrintModalOpen(true);
  };

  // Enregistrer la nouvelle assurance dans la nouvelle table
  const handleSaveNewAssurance = async () => {
    if (!newAssuranceForm.montant || !newAssuranceForm.date_debut || !newAssuranceForm.date_expiration) {
      setNewAssuranceForm(prev => ({ ...prev, _error: 'Montant, date de début et date d\'expiration sont requis.', _saved: false }));
      return;
    }
    try {
      const res = await fetch(`${API_BASE_URL}/assurances`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          adherent_id: id,
          montant: newAssuranceForm.montant,
          date_debut: newAssuranceForm.date_debut,
          date_expiration: newAssuranceForm.date_expiration,
          remarque: newAssuranceForm.remarque
        })
      });
      if (!res.ok) throw new Error('Erreur API');
      setNewAssuranceForm(prev => ({ ...prev, _error: '', _saved: true }));
      // Mettre à jour la dernière assurance localement
      setLatestAssurance({
        montant: newAssuranceForm.montant,
        date_debut: newAssuranceForm.date_debut,
        date_expiration: newAssuranceForm.date_expiration,
        remarque: newAssuranceForm.remarque
      });
      // L'alerte peut être masquée si la date est maintenant valide
      setValiditeAssurance(newAssuranceForm.date_expiration);
      const stillNeedsAlert = checkAssuranceWithNewDate(newDateFin);
      setShowAssuranceAlert(stillNeedsAlert);
    } catch (err) {
      setNewAssuranceForm(prev => ({ ...prev, _error: 'Erreur lors de l\'enregistrement.', _saved: false }));
    }
  };

  const validateDates = () => {
    if (!newDateDebut || !newDateFin) {
      return { isValid: false, message: "Les dates de début et de fin sont requises" };
    }

    const debut = new Date(newDateDebut);
    const fin = new Date(newDateFin);

    if (debut >= fin) {
      return { isValid: false, message: "La date de début doit être antérieure à la date de fin" };
    }

    if (newDureeMois <= 0) {
      return { isValid: false, message: "La durée doit être d'au moins 1 mois" };
    }

    return { isValid: true, message: "" };
  };

  const handleRenewAbonnement = async () => {
    if (!selectedAbonnementForRenew) return;

    if (parseFloat(newAvancePaiement) < 0) {
      alert("Le montant de l'avance ne peut pas être négatif");
      return;
    }

    const validation = validateDates();
    if (!validation.isValid) {
      alert(validation.message);
      return;
    }

    if (parseFloat(newAvancePaiement) > parseFloat(newPrixTTC)) {
      alert("Le montant de l'avance ne peut pas dépasser le prix total de l'abonnement");
      return;
    }

    setRenewLoading(true);
    try {
      // STEP 1: Si alerte assurance, enregistrer l'assurance d'abord
      if (showAssuranceAlert && id) {
        if (!newAssuranceForm.montant || !newAssuranceForm.date_debut || !newAssuranceForm.date_expiration) {
          alert('Montant, date de début et date d\'expiration de l\'assurance sont requis.');
          setRenewLoading(false);
          return;
        }

        const assuranceRes = await fetch(`${API_BASE_URL}/assurances`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            adherent_id: id,
            montant: newAssuranceForm.montant,
            date_debut: newAssuranceForm.date_debut,
            date_expiration: newAssuranceForm.date_expiration,
            remarque: newAssuranceForm.remarque
          })
        });

        if (!assuranceRes.ok) {
          throw new Error('Erreur lors de l\'enregistrement de l\'assurance');
        }

        console.log('✓ Assurance enregistrée avec succès');
        setValiditeAssurance(newAssuranceForm.date_expiration);
      }

      // STEP 2: Renouveler l'abonnement
      const renewData = {
        nouveau_prix_ttc: parseFloat(newPrixTTC),
        avance_paiement: parseFloat(newAvancePaiement),
        date_debut: newDateDebut,
        date_fin: newDateFin,
        type_paiement: renewPaymentData.type_paiement || selectedAbonnementForRenew.type_paiement,
        banque: renewPaymentData.banque,
        numero_compte: renewPaymentData.numero_compte,
        details_paiement: renewPaymentData.details_paiement
      };

      const response = await fetch(`${API_BASE_URL}/abnmts/${selectedAbonnementForRenew.id}/renew`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(renewData)
      });

      const result = await response.json();

      if (result.success) {
        const refreshResponse = await fetch(`${API_BASE_URL}/adherents/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const refreshData = await refreshResponse.json();
        setAbonnements(refreshData.abonnements || []);
        setValiditeAssurance(refreshData.date_validite_assurance || "");

        setRenewModalOpen(false);
        setSelectedAbonnementForRenew(null);
        setShowAssuranceAlert(false);
        setRenewPaymentData({
          type_paiement: '',
          banque: '',
          numero_compte: '',
          details_paiement: ''
        });

        alert(`Abonnement renouvelé avec succès!
Nouvel ID: ${result.data.id}
Période: ${result.data.dates.nouvelle_date_debut} à ${result.data.dates.nouvelle_date_fin}
Durée: ${newDureeMois} mois
Prix: ${result.data.prix.nouveau_prix} dt
Avance: ${newAvancePaiement} dt
Reste à payer: ${(parseFloat(newPrixTTC) - parseFloat(newAvancePaiement)).toFixed(2)} dt
${showAssuranceAlert ? `\n✓ Assurance renouvelée: ${newAssuranceForm.date_debut} à ${newAssuranceForm.date_expiration}` : ""}`);
      } else {
        alert('Erreur lors du renouvellement: ' + result.message);
      }
    } catch (error) {
      console.error('Error renewing abonnement:', error);
      alert('Erreur lors du renouvellement: ' + error.message);
    } finally {
      setRenewLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '200px',
        color: styles.primary.dark,
        fontSize: '1.1rem'
      }}>
        Chargement des abonnements...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="liste-abonnements">
        <Box sx={{
          mb: 4,
          p: 4,
          borderRadius: styles.borderRadius.card,
          background: `linear-gradient(135deg, ${styles.neutral.black} 0%, #333 100%)`,
          color: styles.neutral.white,
          boxShadow: styles.shadows.medium,
          position: 'relative',
          overflow: 'hidden'
        }}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: '900', mb: 1, letterSpacing: '-0.02em' }}>
              Abonnements
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8, fontWeight: '500', maxWidth: '600px' }}>
              Gérez et suivez tous les abonnements de l'adhérent avec une vue détaillée des sessions et des paiements.
            </Typography>
          </Box>
          <Box sx={{
            position: 'absolute',
            top: '-20px',
            right: '-20px',
            width: '150px',
            height: '150px',
            background: styles.primary.color,
            borderRadius: '50%',
            opacity: 0.1,
            filter: 'blur(40px)'
          }} />
        </Box>
      </div>
      <ShadcnCard style={{
        backgroundColor: styles.neutral.white,
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
        border: `1px solid ${styles.neutral.gray200}`,
        overflow: 'hidden'
      }}>
        <ShadcnCardContent style={{ padding: '24px' }}>
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 4,
            gap: 2
          }}>
            <Box sx={{ position: 'relative', flex: 1, maxWidth: '500px' }}>
              <Input
                placeholder="Rechercher par école ou cours..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  height: '48px',
                  paddingLeft: '48px',
                  borderRadius: '14px',
                  border: `2px solid ${styles.neutral.gray100}`,
                  backgroundColor: styles.neutral.gray50,
                  fontSize: '0.95rem',
                  fontWeight: '500',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: 'none'
                }}
                className="focus:border-[#D9D932] focus:bg-white focus:shadow-[0_0_0_4px_rgba(217,217,50,0.1)]"
              />
              <Box sx={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: styles.neutral.gray400,
                display: 'flex',
                alignItems: 'center'
              }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </Box>
            </Box>

            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              color: styles.neutral.gray500,
              fontSize: '0.85rem',
              fontWeight: '600'
            }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: styles.primary.color }} />
              {filteredAbonnements.length} Abonnement(s) trouvé(s)
            </Box>
          </Box>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
            gap: '24px',
            padding: '8px'
          }}>
            {filteredAbonnements.length === 0 ? (
              <div style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: '60px 20px',
                backgroundColor: styles.neutral.white,
                borderRadius: '16px',
                border: `2px dashed ${styles.neutral.gray200}`,
                color: styles.neutral.gray600
              }}>
                <Typography variant="h6">Aucun abonnement disponible</Typography>
              </div>
            ) : (
              filteredAbonnements.map((abonnement) => {
                const resteAPayer = (parseFloat(abonnement.prix_ttc) || 0) - (parseFloat(abonnement.avance_paiement) || 0);
                const isExpired = new Date(abonnement.date_fin) < new Date();
                const displayGroupe = abonnement.currentAdherent?.groupe || abonnement.groupe;
                const displaySessions = abonnement.currentAdherent?.sessions || abonnement.sessions || [];

                // Déterminer le statut combiné (actif/expiré + payé/impayé)
                const isPaid = resteAPayer <= 0;
                const statusKey = isExpired ? (isPaid ? 'expire_paye' : 'expire_nonpaye') : (isPaid ? 'actif_paye' : 'actif_nonpaye');

                const statusLabelMap = {
                  actif_paye: 'Actif payé',
                  actif_nonpaye: 'Actif impayé',
                  expire_paye: 'Expiré payé',
                  expire_nonpaye: 'Expiré impayé'
                };

                const statusStyleMap = {
                  actif_paye: { color: styles.state.success, bg: styles.state.successLight },
                  actif_nonpaye: { color: styles.state.warning, bg: styles.state.warningLight },
                  expire_paye: { color: styles.neutral.gray700, bg: styles.neutral.gray100 },
                  expire_nonpaye: { color: styles.state.error, bg: styles.state.errorLight }
                };

                const currentStatusLabel = statusLabelMap[statusKey] || '';
                const currentStatusStyle = statusStyleMap[statusKey] || { color: styles.neutral.gray700, bg: styles.neutral.gray100 };

                return (
                  <Card
                    key={abonnement.id}
                    onClick={
                      isClient
                        ? (abonnement.nombre_seances != null && abonnement.nombre_seances !== 0
                            ? () => {
                                setSelectedAbonnementForSeances(abonnement);
                                setClientSeancesModalOpen(true);
                              }
                            : undefined)
                        : () => handleNavigate(abonnement)
                    }
                    sx={{
                      cursor: isClient
                        ? (abonnement.nombre_seances != null && abonnement.nombre_seances !== 0 ? 'pointer' : 'default')
                        : 'pointer',
                      borderRadius: styles.borderRadius.card,
                      border: `1px solid ${styles.neutral.gray200}`,
                      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                      backgroundColor: styles.neutral.white,
                      position: 'relative',
                      overflow: 'hidden',
                      boxShadow: styles.shadows.soft,
                      ...((!isClient || (isClient && abonnement.nombre_seances != null && abonnement.nombre_seances !== 0)) && {
                        '&:hover': {
                          transform: 'translateY(-8px) scale(1.02)',
                          boxShadow: styles.shadows.premium,
                          borderColor: styles.primary.color
                        }
                      }),
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '6px',
                        background: isExpired ? styles.state.error : styles.primary.gradient
                      }
                    }}
                  >
                    <CardContent sx={{ p: '28px !important' }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                        <Box>
                          <Typography variant="h6" sx={{
                            fontWeight: '800',
                            color: styles.neutral.black,
                            lineHeight: 1.1,
                            fontSize: '1.25rem'
                          }}>
                            {displayGroupe?.ecole_nom || "Cours"}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <Typography variant="subtitle2" sx={{
                              color: styles.primary.dark,
                              fontWeight: '700',
                              fontSize: '0.85rem',
                              letterSpacing: '0.02em'
                            }}>
                              {displayGroupe?.nom || "Non groupé"}
                            </Typography>
                          </Box>
                        </Box>
                        <Box sx={{
                          fontSize: '0.7rem',
                          fontWeight: '800',
                          color: currentStatusStyle.color || styles.neutral.gray700,
                          backgroundColor: currentStatusStyle.bg || styles.neutral.gray100,
                          padding: '6px 14px',
                          borderRadius: styles.borderRadius.badge,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          boxShadow: isExpired ? '0 2px 4px rgba(0,0,0,0.06)' : undefined
                        }}>
                          {currentStatusLabel}
                        </Box>
                      </Box>

                      <Grid container spacing={3} sx={{ mb: 3 }}>
                        <Grid item xs={6}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: styles.primary.color }} />
                            <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontWeight: '600' }}>Début</Typography>
                          </Box>
                          <Typography variant="body2" sx={{ fontWeight: '700', color: styles.neutral.gray800, pl: 2 }}>
                            {new Date(abonnement.date_debut).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                          </Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: isExpired ? styles.state.error : styles.neutral.gray300 }} />
                            <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontWeight: '600' }}>Fin</Typography>
                          </Box>
                          <Typography variant="body2" sx={{
                            fontWeight: '700',
                            color: isExpired ? styles.state.error : styles.neutral.gray800,
                            pl: 2
                          }}>
                            {new Date(abonnement.date_fin).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                          </Typography>
                        </Grid>
                      </Grid>

                      <Box sx={{
                        backgroundColor: styles.neutral.gray50,
                        borderRadius: '20px',
                        p: 2.5,
                        mb: 3,
                        border: `1px solid ${styles.neutral.gray100}`,
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                      }}>
                        <Box display="flex" justifyContent="space-between" mb={1.5}>
                          <Typography variant="body2" sx={{ color: styles.neutral.gray500, fontWeight: '600' }}>Prix Total</Typography>
                          <Typography variant="body2" sx={{ fontWeight: '800', color: styles.neutral.black, fontSize: '1rem' }}>{abonnement.prix_ttc} dt</Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between" mb={1.5}>
                          <Typography variant="body2" sx={{ color: styles.neutral.gray500, fontWeight: '600' }}>Avance</Typography>
                          <Typography variant="body2" sx={{ fontWeight: '700', color: styles.state.success }}>{abonnement.avance_paiement} dt</Typography>
                        </Box>
                        <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                          <Typography variant="body2" sx={{ color: styles.neutral.black, fontWeight: '700' }}>Reste</Typography>
                          <Box display="flex" alignItems="center" gap={1.5}>
                            <Typography variant="h6" sx={{
                              fontWeight: '900',
                              fontSize: '1.1rem',
                              color: resteAPayer > 0 ? styles.state.warning : styles.state.success
                            }}>
                              {resteAPayer.toFixed(2)} dt
                            </Typography>
                          </Box>
                        </Box>
                      </Box>

                      {abonnement.nombre_seances != null && (
                        <Box sx={{
                          backgroundColor: styles.neutral.gray50,
                          borderRadius: '16px',
                          p: 2,
                          mb: 3,
                          border: `1px solid ${styles.neutral.gray100}`,
                        }}>
                          <Typography variant="caption" sx={{
                            color: styles.neutral.black,
                            fontWeight: '800',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            fontSize: '0.7rem',
                            display: 'block',
                            mb: 1.5
                          }}>
                            SUIVI DES SÉANCES
                          </Typography>
                          <Box display="flex" justifyContent="space-between" alignItems="center" gap={1}>
                            <Box sx={{ textAlign: 'center', flex: 1 }}>
                              <Typography variant="h6" sx={{ fontWeight: '900', color: styles.neutral.black, lineHeight: 1 }}>
                                {abonnement.nombre_seances}
                              </Typography>
                              <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontWeight: '600', fontSize: '0.65rem' }}>
                                Total
                              </Typography>
                            </Box>
                            <Box sx={{ width: '1px', height: '32px', backgroundColor: styles.neutral.gray200 }} />
                            <Box sx={{ textAlign: 'center', flex: 1 }}>
                              <Typography variant="h6" sx={{ fontWeight: '900', color: styles.state.info, lineHeight: 1 }}>
                                {abonnement.seances_consommees ?? 0}
                              </Typography>
                              <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontWeight: '600', fontSize: '0.65rem' }}>
                                Consommées
                              </Typography>
                            </Box>
                            <Box sx={{ width: '1px', height: '32px', backgroundColor: styles.neutral.gray200 }} />
                            <Box sx={{ textAlign: 'center', flex: 1 }}>
                              <Typography variant="h6" sx={{
                                fontWeight: '900',
                                color: (abonnement.seances_restantes ?? 0) > 0 ? styles.state.success : styles.state.error,
                                lineHeight: 1
                              }}>
                                {abonnement.seances_restantes ?? 0}
                              </Typography>
                              <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontWeight: '600', fontSize: '0.65rem' }}>
                                Restantes
                              </Typography>
                            </Box>
                          </Box>
                          <Box sx={{ mt: 1.5, backgroundColor: styles.neutral.gray200, borderRadius: '10px', height: '6px', overflow: 'hidden' }}>
                            <Box sx={{
                              height: '100%',
                              borderRadius: '10px',
                              width: `${abonnement.nombre_seances > 0 ? ((abonnement.seances_consommees ?? 0) / abonnement.nombre_seances) * 100 : 0}%`,
                              background: styles.primary.gradient,
                              transition: 'width 0.5s ease'
                            }} />
                          </Box>
                        </Box>
                      )}

                      <Box sx={{ mb: 3 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                          <Typography variant="caption" sx={{
                            color: styles.neutral.black,
                            fontWeight: '800',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            fontSize: '0.7rem'
                          }}>
                            SÉANCES PRÉVUES
                          </Typography>
                          <Box sx={{
                            backgroundColor: styles.neutral.gray100,
                            px: 1,
                            borderRadius: '6px',
                            color: styles.neutral.gray600,
                            fontWeight: '700',
                            fontSize: '0.7rem'
                          }}>
                            {displaySessions.length}
                          </Box>
                        </Box>
                        <Box sx={{
                          maxHeight: '140px',
                          overflowY: 'auto',
                          pr: 1.5,
                          '&::-webkit-scrollbar': { width: '5px' },
                          '&::-webkit-scrollbar-track': { background: styles.neutral.gray50, borderRadius: '10px' },
                          '&::-webkit-scrollbar-thumb': { background: styles.neutral.gray300, borderRadius: '10px' }
                        }}>
                          {displaySessions.length > 0 ? (
                            displaySessions.map((session, idx) => (
                              <Box
                                key={idx}
                                sx={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  p: '10px 0',
                                  borderBottom: idx === displaySessions.length - 1 ? 'none' : `1px solid ${styles.neutral.gray100}`,
                                  position: 'relative',
                                  pl: 2,
                                  '&::before': {
                                    content: '""',
                                    position: 'absolute',
                                    left: 0,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    width: '6px',
                                    height: '6px',
                                    borderRadius: '50%',
                                    backgroundColor: styles.primary.color
                                  }
                                }}
                              >
                                <Box display="flex" flexDirection="column">
                                  <Typography variant="caption" sx={{ fontWeight: '700', color: styles.neutral.black, fontSize: '0.8rem' }}>
                                    {session.jour}
                                  </Typography>
                                  <Typography variant="caption" sx={{ color: styles.neutral.gray500, fontSize: '0.7rem', fontWeight: '500' }}>
                                    {session.creneau}
                                  </Typography>
                                </Box>
                                <Box sx={{
                                  color: styles.neutral.black,
                                  backgroundColor: styles.neutral.white,
                                  border: `1.5px solid ${styles.neutral.gray200}`,
                                  px: 1.2,
                                  py: 0.4,
                                  borderRadius: '10px',
                                  fontWeight: '800',
                                  fontSize: '0.65rem',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                                }}>
                                  {session.terrain}
                                </Box>
                              </Box>
                            ))
                          ) : (
                            <Box sx={{
                              p: 3,
                              textAlign: 'center',
                              backgroundColor: styles.neutral.gray50,
                              borderRadius: '16px',
                              border: `1px dashed ${styles.neutral.gray300}`
                            }}>
                              <Typography variant="caption" sx={{ color: styles.neutral.gray400, fontWeight: '600' }}>
                                Aucune séance enregistrée
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </Box>

                      <Divider sx={{ mb: 2.5, opacity: 0.5 }} />

                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box sx={{
                          px: 1.5,
                          py: 0.6,
                          borderRadius: '10px',
                          fontSize: '0.7rem',
                          fontWeight: '800',
                          backgroundColor: abonnement.type_paiement === 'complet' ? styles.state.successLight :
                            abonnement.type_paiement === 'avance' ? styles.state.warningLight : styles.state.infoLight,
                          color: abonnement.type_paiement === 'complet' ? styles.state.success :
                            abonnement.type_paiement === 'avance' ? styles.state.warning : styles.state.info,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em'
                        }}>
                          {abonnement.type_paiement}
                        </Box>

                        {isAutorised && (
                          <Box display="flex" gap={1.5}>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePrintClick(abonnement, e);
                              }}
                              style={{
                                padding: '0 12px',
                                height: '36px',
                                color: styles.neutral.gray500,
                                borderRadius: styles.borderRadius.button,
                                transition: 'all 0.2s',
                                fontWeight: '700',
                                fontSize: '0.8rem',
                                border: `1px solid ${styles.neutral.gray200}`
                              }}
                            >
                              Imprimer
                            </Button>
                            <Button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRenewClick(abonnement, e);
                              }}
                              style={{
                                backgroundColor: styles.neutral.black,
                                color: styles.neutral.white,
                                padding: '0 16px',
                                height: '36px',
                                borderRadius: styles.borderRadius.button,
                                fontWeight: '700',
                                fontSize: '0.8rem',
                                border: 'none',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                              }}
                              className="hover:scale-105"
                            >
                              Renouveler
                            </Button>
                          </Box>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </ShadcnCardContent>
      </ShadcnCard>

      {/* Modal de renouvellement - Un seul bouton */}
      <Dialog open={renewModalOpen} onOpenChange={(open) => {
        if (!open) {
          setRenewModalOpen(false);
          setSelectedAbonnementForRenew(null);
          setShowAssuranceAlert(false);
          setRenewPaymentData({
            type_paiement: '',
            banque: '',
            numero_compte: '',
            details_paiement: ''
          });
        }
      }}>
        <DialogContent style={{
          maxWidth: '32rem',
          backgroundColor: styles.neutral.white,
          borderColor: styles.primary.light,
          borderWidth: '2px',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
          padding: '24px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}>
          <DialogHeader>
            <DialogTitle style={{
              color: styles.primary.dark,
              fontSize: '1.25rem',
              fontWeight: '700',
              borderBottom: `2px solid ${styles.primary.light}`,
              paddingBottom: '12px'
            }}>
              Renouveler l'Abonnement
            </DialogTitle>
          </DialogHeader>

          {selectedAbonnementForRenew && (
            <div style={{ padding: '16px 0' }}>

              {/* BLOC : Dernière assurance de l'adhérent */}
              <div style={{
                backgroundColor: latestAssurance ? styles.state.infoLight : styles.neutral.gray50,
                border: `1px solid ${latestAssurance ? '#BFDBFE' : styles.neutral.gray200}`,
                borderRadius: '10px',
                padding: '12px 16px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <span style={{ fontSize: '20px' }}>🛡️</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: styles.state.info, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                    Dernière assurance
                  </div>
                  {latestAssurance ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', color: styles.neutral.gray700 }}>
                        Expiration&nbsp;:&nbsp;
                        <strong style={{ color: styles.neutral.gray900 }}>
                          {new Date(latestAssurance.date_expiration).toLocaleDateString('fr-FR')}
                        </strong>
                      </span>
                      <span style={{ color: styles.neutral.gray300 }}>|</span>
                      <span style={{ fontSize: '0.85rem', color: styles.neutral.gray700 }}>
                        Montant&nbsp;:&nbsp;
                        <strong style={{ color: styles.neutral.gray900 }}>
                          {latestAssurance.montant ? `${parseFloat(latestAssurance.montant).toFixed(0)} DT` : '-'}
                        </strong>
                      </span>
                      {latestAssurance.remarque && (
                        <>
                          <span style={{ color: styles.neutral.gray300 }}>|</span>
                          <span style={{ fontSize: '0.8rem', color: styles.neutral.gray500, fontStyle: 'italic' }}>
                            {latestAssurance.remarque}
                          </span>
                        </>
                      )}
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.85rem', color: styles.neutral.gray400 }}>Aucune assurance enregistrée</span>
                  )}
                </div>
              </div>

              {/* ALERTE ASSURANCE */}
              {showAssuranceAlert && (
                <div style={{
                  backgroundColor: styles.state.warningLight,
                  borderLeft: `4px solid ${styles.state.warning}`,
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px'
                }}>
                  <span style={{ fontSize: '20px', flexShrink: 0 }}>⚠️</span>
                  <div>
                    <strong style={{ color: styles.state.warning, display: 'block', marginBottom: '2px', fontSize: '0.85rem' }}>
                      La date de fin de l'abonnement dépasse la date d'expiration de l'assurance !
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: styles.neutral.gray700 }}>
                      Veuillez enregistrer un renouvellement d'assurance ci-dessous.
                    </span>
                  </div>
                </div>
              )}

              {/* NOUVEAU FORMULAIRE RENOUVELLEMENT ASSURANCE */}
              {showAssuranceAlert && (
                <div style={{
                  marginBottom: '20px',
                  padding: '14px 16px',
                  backgroundColor: '#EFF6FF',
                  borderRadius: '10px',
                  border: '1px solid #BFDBFE'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '12px',
                    paddingBottom: '10px',
                    borderBottom: '1px solid #BFDBFE'
                  }}>
                    <span>🛡️</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: styles.state.info }}>
                      Renouvellement d'assurance
                    </span>
                  </div>
                  
                  {/* Affichage de la date d'échéance */}
                  {newAssuranceForm.date_expiration && (
                    <div style={{
                      marginBottom: '12px',
                      padding: '8px 10px',
                      backgroundColor: '#F0FDEF',
                      borderRadius: '6px',
                      border: `1px solid ${styles.state.success}`,
                      fontSize: '0.8rem',
                      color: styles.state.success,
                      fontWeight: '600'
                    }}>
                      📅 Date d'échéance prévue : <strong>{new Date(newAssuranceForm.date_expiration).toLocaleDateString()}</strong>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <div>
                      <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                        Montant (DT) *
                      </Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={newAssuranceForm.montant}
                        onChange={(e) => setNewAssuranceForm(prev => ({ ...prev, montant: e.target.value }))}
                        placeholder="ex: 150"
                        style={{ borderRadius: '6px', fontSize: '0.85rem', height: '36px' }}
                      />
                    </div>
                    <div>
                      <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                        Remarque
                      </Label>
                      <Input
                        type="text"
                        value={newAssuranceForm.remarque}
                        onChange={(e) => setNewAssuranceForm(prev => ({ ...prev, remarque: e.target.value }))}
                        placeholder="Optionnel..."
                        style={{ borderRadius: '6px', fontSize: '0.85rem', height: '36px' }}
                      />
                    </div>
                    <div>
                      <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                        Date début
                      </Label>
                      <Input
                        type="date"
                        value={newAssuranceForm.date_debut}
                        onChange={(e) => handleAssuranceFormChange('date_debut', e.target.value)}
                        style={{ borderRadius: '6px', fontSize: '0.85rem', height: '36px' }}
                      />
                    </div>
                    <div>
                      <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                        Date expiration
                      </Label>
                      <Input
                        type="date"
                        value={newAssuranceForm.date_expiration}
                        onChange={(e) => handleAssuranceFormChange('date_expiration', e.target.value)}
                        style={{ borderRadius: '6px', fontSize: '0.85rem', height: '36px' }}
                      />
                    </div>
                  </div>

                  {newAssuranceForm._error && (
                    <p style={{ fontSize: '0.75rem', color: styles.state.error, marginBottom: '8px' }}>
                      {newAssuranceForm._error}
                    </p>
                  )}
                  {newAssuranceForm._saved && (
                    <p style={{ fontSize: '0.75rem', color: styles.state.success, marginBottom: '8px' }}>
                      ✓ Assurance enregistrée avec succès
                    </p>
                  )}
                </div>
              )}

              {/* Information de l'ancien abonnement */}
              <div style={{
                fontSize: '0.875rem',
                color: styles.neutral.gray600,
                backgroundColor: styles.neutral.gray50,
                padding: '12px',
                borderRadius: '8px',
                border: `1px solid ${styles.neutral.gray200}`,
                marginBottom: '16px'
              }}>
                <p style={{ marginBottom: '8px' }}>
                  <strong style={{ color: styles.neutral.gray800 }}>Ancienne période:</strong><br />
                  Du {new Date(selectedAbonnementForRenew.date_debut).toLocaleDateString()} au {new Date(selectedAbonnementForRenew.date_fin).toLocaleDateString()}
                </p>
                <p>
                  <strong style={{ color: styles.neutral.gray800 }}>Nouvelle période:</strong><br />
                  Du {newDateDebut ? new Date(newDateDebut).toLocaleDateString() : '...'} au {newDateFin ? new Date(newDateFin).toLocaleDateString() : '...'}
                </p>
              </div>

              {/* Dates et durée */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '16px'
              }}>
                <div>
                  <Label htmlFor="date-debut" style={{
                    color: styles.neutral.gray800,
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    Date Début
                  </Label>
                  <Input
                    id="date-debut"
                    type="date"
                    value={newDateDebut}
                    onChange={(e) => handleDateDebutChange(e.target.value)}
                    style={{
                      borderColor: styles.neutral.gray300,
                      backgroundColor: styles.neutral.white,
                      borderRadius: '8px',
                      padding: '10px',
                      color: styles.neutral.gray800,
                      transition: 'all 0.2s ease',
                      borderWidth: '2px'
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="date-fin" style={{
                    color: styles.neutral.gray800,
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    Date Fin
                  </Label>
                  <Input
                    id="date-fin"
                    type="date"
                    value={newDateFin}
                    onChange={(e) => handleDateFinChange(e.target.value)}
                    style={{
                      borderColor: styles.neutral.gray300,
                      backgroundColor: styles.neutral.white,
                      borderRadius: '8px',
                      padding: '10px',
                      color: styles.neutral.gray800,
                      transition: 'all 0.2s ease',
                      borderWidth: '2px'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <Label htmlFor="duree-mois" style={{
                  color: styles.neutral.gray800,
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  display: 'block',
                  marginBottom: '8px'
                }}>
                  Durée (en mois)
                </Label>
                <Input
                  id="duree-mois"
                  type="number"
                  min="1"
                  step="1"
                  value={newDureeMois}
                  onChange={(e) => handleDureeChange(e.target.value)}
                  style={{
                    borderColor: styles.neutral.gray300,
                    backgroundColor: styles.neutral.white,
                    borderRadius: '8px',
                    padding: '10px',
                    transition: 'all 0.2s ease',
                    borderWidth: '2px',
                    fontWeight: '600'
                  }}
                />
                <p style={{
                  fontSize: '0.7rem',
                  color: styles.neutral.gray500,
                  marginTop: '4px'
                }}>
                  Modifiez la durée pour recalculer automatiquement la date de fin
                </p>
              </div>

              {/* Prix et avance */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '16px'
              }}>
                <div>
                  <Label htmlFor="ancien-prix" style={{
                    color: styles.neutral.gray800,
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    Ancien Prix TTC
                  </Label>
                  <Input
                    id="ancien-prix"
                    value={selectedAbonnementForRenew.prix_ttc || ''}
                    disabled
                    style={{
                      borderColor: styles.neutral.gray300,
                      backgroundColor: styles.neutral.gray100,
                      borderRadius: '8px',
                      padding: '10px',
                      color: styles.neutral.gray600,
                      cursor: 'not-allowed'
                    }}
                  />
                </div>
                <div>
                  <Label htmlFor="nouveau-prix" style={{
                    color: styles.neutral.gray800,
                    fontWeight: '600',
                    fontSize: '0.875rem',
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    Nouveau Prix TTC
                  </Label>
                  <Input
                    id="nouveau-prix"
                    type="number"
                    step="0.01"
                    value={newPrixTTC}
                    onChange={(e) => setNewPrixTTC(e.target.value)}
                    style={{
                      borderColor: styles.neutral.gray300,
                      backgroundColor: styles.neutral.white,
                      borderRadius: '8px',
                      padding: '10px',
                      transition: 'all 0.2s ease',
                      borderWidth: '2px'
                    }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <Label htmlFor="avance-paiement" style={{
                  color: styles.neutral.gray800,
                  fontWeight: '600',
                  fontSize: '0.875rem',
                  display: 'block',
                  marginBottom: '8px'
                }}>
                  Montant d'Avance <span style={{ color: styles.state.error }}>*</span>
                </Label>
                <Input
                  id="avance-paiement"
                  type="number"
                  step="0.01"
                  min="0"
                  max={newPrixTTC}
                  value={newAvancePaiement}
                  onChange={(e) => {
                    const value = parseFloat(e.target.value);
                    if (value <= parseFloat(newPrixTTC)) {
                      setNewAvancePaiement(value);
                    } else {
                      alert("L'avance ne peut pas dépasser le prix total");
                    }
                  }}
                  placeholder="0.00"
                  style={{
                    borderColor: newAvancePaiement < 0 ? styles.state.error : styles.neutral.gray300,
                    backgroundColor: styles.neutral.white,
                    borderRadius: '8px',
                    padding: '10px',
                    transition: 'all 0.2s ease',
                    borderWidth: '2px'
                  }}
                />
                {newAvancePaiement < 0 && (
                  <p style={{
                    fontSize: '0.75rem',
                    color: styles.state.error,
                    marginTop: '4px'
                  }}>
                    ⚠️ Le montant de l'avance ne peut pas être négatif
                  </p>
                )}
                {newAvancePaiement > 0 && newAvancePaiement < parseFloat(newPrixTTC) && (
                  <p style={{
                    fontSize: '0.75rem',
                    color: styles.state.info,
                    marginTop: '4px'
                  }}>
                    Reste à payer : {(parseFloat(newPrixTTC) - newAvancePaiement).toFixed(2)} dt
                  </p>
                )}
                {newAvancePaiement === parseFloat(newPrixTTC) && newPrixTTC > 0 && (
                  <p style={{
                    fontSize: '0.75rem',
                    color: styles.state.success,
                    marginTop: '4px'
                  }}>
                    ✓ Abonnement entièrement payé
                  </p>
                )}
              </div>

              <div style={{
                fontSize: '0.875rem',
                color: styles.neutral.gray600,
                backgroundColor: styles.neutral.gray50,
                padding: '12px',
                borderRadius: '8px',
                border: `1px solid ${styles.neutral.gray200}`,
                marginBottom: '16px'
              }}>
                <p style={{ marginBottom: '8px' }}>
                  <strong style={{ color: styles.neutral.gray800 }}>Cours:</strong> {selectedAbonnementForRenew.currentAdherent?.groupe?.ecole_nom || selectedAbonnementForRenew.groupe?.ecole_nom || "Non spécifié"}
                </p>
                <p>
                  <strong style={{ color: styles.neutral.gray800 }}>Type de paiement précédent:</strong> {selectedAbonnementForRenew.type_paiement}
                </p>
              </div>

              {/* SECTION: Informations de Paiement */}
              <div style={{
                backgroundColor: styles.primary.light,
                borderRadius: '10px',
                padding: '14px 16px',
                marginBottom: '16px',
                border: `2px solid ${styles.primary.color}`
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '12px',
                  paddingBottom: '10px',
                  borderBottom: `1px solid ${styles.primary.color}`
                }}>
                  <span style={{ fontSize: '18px' }}>💳</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: styles.primary.dark }}>
                    Informations de Paiement
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                      Type de Paiement
                    </Label>
                    <select
                      value={renewPaymentData.type_paiement}
                      onChange={(e) => setRenewPaymentData(prev => ({ ...prev, type_paiement: e.target.value }))}
                      style={{
                        width: '100%',
                        borderRadius: '6px',
                        fontSize: '0.85rem',
                        height: '36px',
                        padding: '8px',
                        border: `1px solid ${styles.neutral.gray300}`,
                        backgroundColor: styles.neutral.white,
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Sélectionner...</option>
                      <option value="espece">Espèce</option>
                      <option value="cheque">Chèque</option>
                      <option value="virement">Virement</option>
                      <option value="carte">Carte</option>
                    </select>
                  </div>
                  <div>
                    <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                      Banque
                    </Label>
                    <Input
                      type="text"
                      value={renewPaymentData.banque}
                      onChange={(e) => setRenewPaymentData(prev => ({ ...prev, banque: e.target.value }))}
                      placeholder="ex: BNA, ATB..."
                      style={{ borderRadius: '6px', fontSize: '0.85rem', height: '36px' }}
                    />
                  </div>
                  <div>
                    <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                      N° Compte
                    </Label>
                    <Input
                      type="text"
                      value={renewPaymentData.numero_compte}
                      onChange={(e) => setRenewPaymentData(prev => ({ ...prev, numero_compte: e.target.value }))}
                      placeholder="ex: 0123456789"
                      style={{ borderRadius: '6px', fontSize: '0.85rem', height: '36px', fontFamily: 'monospace' }}
                    />
                  </div>
                </div>

                <div>
                  <Label style={{ marginBottom: '4px', display: 'block', fontSize: '0.75rem', fontWeight: '600', color: styles.neutral.gray700 }}>
                    Détails additionnels
                  </Label>
                  <textarea
                    value={renewPaymentData.details_paiement}
                    onChange={(e) => setRenewPaymentData(prev => ({ ...prev, details_paiement: e.target.value }))}
                    placeholder="Ajouter des informations supplémentaires si nécessaire..."
                    style={{
                      width: '100%',
                      borderRadius: '6px',
                      fontSize: '0.85rem',
                      padding: '8px',
                      border: `1px solid ${styles.neutral.gray300}`,
                      backgroundColor: styles.neutral.white,
                      minHeight: '60px',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter style={{
            marginTop: '24px',
            paddingTop: '16px',
            borderTop: `1px solid ${styles.neutral.gray200}`,
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px'
          }}>
            <Button
              variant="outline"
              onClick={() => {
                setRenewModalOpen(false);
                setSelectedAbonnementForRenew(null);
                setShowAssuranceAlert(false);
                setRenewPaymentData({
                  type_paiement: '',
                  banque: '',
                  numero_compte: '',
                  details_paiement: ''
                });
              }}
              disabled={renewLoading}
              style={{
                backgroundColor: 'transparent',
                color: styles.neutral.gray700,
                borderColor: styles.neutral.gray300,
                borderRadius: '8px',
                padding: '10px 24px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                borderWidth: '2px'
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={handleRenewAbonnement}
              disabled={
                renewLoading ||
                !newPrixTTC ||
                parseFloat(newPrixTTC) <= 0 ||
                !newDateDebut ||
                !newDateFin ||
                parseFloat(newAvancePaiement) < 0 ||
                parseFloat(newAvancePaiement) > parseFloat(newPrixTTC) ||
                newDureeMois <= 0 ||
                (showAssuranceAlert && (!newAssuranceForm.montant || !newAssuranceForm.date_debut || !newAssuranceForm.date_expiration))
              }
              style={{
                backgroundColor: (
                  renewLoading ||
                  !newPrixTTC ||
                  parseFloat(newPrixTTC) <= 0 ||
                  !newDateDebut ||
                  !newDateFin ||
                  parseFloat(newAvancePaiement) < 0 ||
                  parseFloat(newAvancePaiement) > parseFloat(newPrixTTC) ||
                  newDureeMois <= 0 ||
                  (showAssuranceAlert && (!newAssuranceForm.montant || !newAssuranceForm.date_debut || !newAssuranceForm.date_expiration))
                ) ? styles.neutral.gray400 : styles.primary.color,
                color: styles.neutral.white,
                borderRadius: '8px',
                padding: '10px 24px',
                fontWeight: '600',
                transition: 'all 0.2s ease',
                border: 'none'
              }}
            >
              {renewLoading ? "Renouvellement..." : "Confirmer le renouvellement"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal de détails */}
      <Dialog open={detailsModalOpen} onOpenChange={setDetailsModalOpen}>
        <DialogContent style={{
          maxWidth: '90vw',
          width: '1200px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: styles.neutral.white,
          borderRadius: '12px'
        }}>
          <DialogHeader>
            <DialogTitle style={{
              color: styles.primary.dark,
              fontSize: '1.5rem',
              fontWeight: '700',
              borderBottom: `2px solid ${styles.primary.light}`,
              paddingBottom: '12px'
            }}>
              Détails de l'Abonnement
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {selectedAbonnement && <DetailsAbonnement abonnement={selectedAbonnement} />}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal d'impression */}
      {printModalOpen && selectedAbonnementForPrint && (
        <ImprimerAbonnement
          abonnementId={selectedAbonnementForPrint.id}
          open={printModalOpen}
          onClose={() => {
            setPrintModalOpen(false);
            setSelectedAbonnementForPrint(null);
          }}
        />
      )}

      {/* Modal suivi des séances pour les clients */}
      {isClient && (
        <SuiviSeancesModal
          abonnement={selectedAbonnementForSeances}
          open={clientSeancesModalOpen}
          onClose={() => {
            setClientSeancesModalOpen(false);
            setSelectedAbonnementForSeances(null);
          }}
        />
      )}
    </div>
  );
};

export default AbonnementList;