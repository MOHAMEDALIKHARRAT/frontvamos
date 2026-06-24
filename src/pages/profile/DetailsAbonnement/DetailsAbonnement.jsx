// components/DetailsAbonnement.jsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Info, Save, Calculator, Calendar, Printer } from "lucide-react";
import AdherentsAbonnement from "./AdherentsAbonnement";
import PaiementsAbonnement from "./PaiementsAbonnement";
import ModalePaiement from "./ModalePaiement";

const DetailsAbonnement = ({ abonnement }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const isAutorised = localStorage.getItem('userRole') === 'admin' || localStorage.getItem('userRole') === 'recepcioniste';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ecoles, setEcoles] = useState([]);
  const [adherents, setAdherents] = useState([]);
  const [packCategories, setPackCategories] = useState([]);
  const [abonnementDetails, setAbonnementDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  // États pour la gestion des packs
  const [selectedPackCategory, setSelectedPackCategory] = useState("");
  const [newPackCategory, setNewPackCategory] = useState("");
  const [isPackConfirmationModalOpen, setIsPackConfirmationModalOpen] = useState(false);
  const [savingPack, setSavingPack] = useState(false);
  const [calculDetails, setCalculDetails] = useState(null);
  const [totalVerse, setTotalVerse] = useState(0);
  const [historiquePaiements, setHistoriquePaiements] = useState([]);
  const [paymentToEdit, setPaymentToEdit] = useState(null);

  // Nouvel état pour la date de changement
  const [dateChangementPack, setDateChangementPack] = useState("");
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [tempPackCategoryId, setTempPackCategoryId] = useState("");

  // Calculer la catégorie de pack actuelle
  const currentPackCategory = packCategories.find(pack =>
    pack.id === parseInt(selectedPackCategory)
  );

  // Charger les données initiales
  useEffect(() => {
    if (abonnement?.id) {
      fetchAbonnementDetails();
      fetchEcoles();
      fetchAdherents();
      fetchPackCategories();

      // Initialiser la date de changement avec la date actuelle
      const aujourdhui = new Date();
      const formattedDate = aujourdhui.toISOString().split('T')[0];
      setDateChangementPack(formattedDate);
    }
  }, [abonnement?.id]);

  // Charger les détails de l'abonnement
  const fetchAbonnementDetails = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/abnms/${abonnement.id}/details`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAbonnementDetails(data);
    } catch (error) {
      console.error("Erreur lors du chargement des détails:", error);
    }
  };

  // Charger la liste des écoles
  const fetchEcoles = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/ecole`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setEcoles(data);
    } catch (error) {
      console.error("Erreur lors du chargement des écoles:", error);
    }
  };

  // Charger la liste des adhérents
  const fetchAdherents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/adherents`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      setAdherents(data);
    } catch (error) {
      console.error("Erreur lors du chargement des adhérents:", error);
    }
  };

  // Charger les catégories de packs
  const fetchPackCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/pack_categories`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setPackCategories(data.data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des catégories de packs:", error);
    }
  };

  // Charger l'historique complet des paiements
  useEffect(() => {
    const chargerHistoriquePaiements = async () => {
      if (!abonnement?.id) return;

      try {
        const response = await fetch(`${API_BASE_URL}/abnmts/${abonnement.id}/historique-versements`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();

        if (response.ok && data.success) {
          setHistoriquePaiements(data.data.versements || []);
          setTotalVerse(data.data.resume?.total_verse || 0);
        }
      } catch (err) {
        console.error("Erreur lors du chargement de l'historique des paiements:", err);
        setTotalVerse(abonnement.avance_paiement || 0);
      }
    };

    chargerHistoriquePaiements();
  }, [abonnement]);

  // Initialiser le pack sélectionné
  useEffect(() => {
    if (abonnementDetails?.abonnement?.pack_categorie_id) {
      setSelectedPackCategory(abonnementDetails.abonnement.pack_categorie_id.toString());
    } else {
      if (packCategories.length > 0) {
        setSelectedPackCategory(packCategories[0].id.toString());
      }
    }
  }, [abonnementDetails, packCategories]);

  // Fonction pour rafraîchir les données
  const refreshData = () => {
    fetchAbonnementDetails();
  };

  // Fonction appelée après l'ajout d'un paiement
  const handlePaiementSuccess = () => {
    refreshData();
  };

  // ==============================
  // FONCTIONS DE CALCUL AVEC DATE PERSONNALISÉE
  // ==============================

  // Calculer le nouveau prix TTC avec date de changement personnalisée
  const calculateNewPrice = (oldPackCategoryId, newPackCategoryId, dateChangement) => {
    if (!abonnement || !oldPackCategoryId || !newPackCategoryId || !dateChangement) return null;

    const oldPack = packCategories.find(pack => pack.id === parseInt(oldPackCategoryId));
    const newPack = packCategories.find(pack => pack.id === parseInt(newPackCategoryId));

    if (!oldPack || !newPack) return null;

    const dateDebut = new Date(abonnement.date_debut);
    const dateFinAncien = new Date(abonnement.date_fin);
    const dateChangementObj = new Date(dateChangement);

    // Validation : la date de changement doit être entre la date de début et la date de fin
    if (dateChangementObj < dateDebut || dateChangementObj > dateFinAncien) {
      return {
        error: `La date de changement doit être entre ${dateDebut.toLocaleDateString()} et ${dateFinAncien.toLocaleDateString()}`
      };
    }

    // Validation : la date de changement ne doit pas être dans le futur
    const aujourdhui = new Date();
    if (dateChangementObj > aujourdhui) {
      return {
        error: "La date de changement ne peut pas être dans le futur"
      };
    }

    // 1. Calculer les jours consommés depuis la date de début de l'ancien abonnement
    const joursConsommes = Math.ceil((dateChangementObj - dateDebut) / (1000 * 60 * 60 * 24));
    const joursEffectivementConsommes = Math.max(joursConsommes, 0);

    // 2. Prorata basé sur le nouveau pack:
    //    montant consommé = (jours consommés * tarif nouveau pack) / (durée nouveau pack en jours)
    const dureeNouveauPackJours = (parseInt(newPack.durer_mois, 10) || 0) * 30;
    if (dureeNouveauPackJours <= 0) {
      return {
        error: "Durée du nouveau pack invalide (durer_mois)"
      };
    }

    const prixJournalierNouveauPack = newPack.tarif / dureeNouveauPackJours;
    const montantConsomme = (joursEffectivementConsommes * oldPack.tarif) / dureeNouveauPackJours;

    // Nouvelle formule demandée: nouveau pack - (ancien pack - montantConsomme) + (ancien pack - avance)
    const prorataAncienPack = oldPack.tarif - montantConsomme;
    const resteAPayerAncien = oldPack.tarif - totalVerse;
    
    const totalePrixTTC = newPack.tarif - prorataAncienPack;
    const nouveauPrixTTC = totalePrixTTC + resteAPayerAncien;

    // 4. Analyser les types de paiement
    const analysePaiements = analyserTypesPaiement(historiquePaiements);

    return {
      nouveauPrixTTC: parseFloat(Math.max(nouveauPrixTTC, 0).toFixed(2)),
      totalePrixTTC: parseFloat(totalePrixTTC.toFixed(2)),
      details: {
        ancienPack: oldPack.nom,
        nouveauPack: newPack.nom,
        joursTotaux: dureeNouveauPackJours,
        joursConsommes: joursEffectivementConsommes,
        prixJournalierNouveauPack: parseFloat(prixJournalierNouveauPack.toFixed(2)),
        montantConsomme: parseFloat(montantConsomme.toFixed(2)),
        totalVerse: parseFloat(totalVerse),
        tarifNouveauPack: newPack.tarif,
        tarifAncienPack: oldPack.tarif,
        dureeNouveauPackMois: parseInt(newPack.durer_mois, 10) || 0,
        dateChangement: dateChangementObj.toLocaleDateString(),
        analysePaiements: analysePaiements,
        calcul: `${newPack.tarif} dt (nouveau pack) - (${oldPack.tarif} dt (ancien pack) - ${montantConsomme.toFixed(2)} dt (prorata période consommée: (${joursEffectivementConsommes} * ${newPack.tarif}) / ${dureeNouveauPackJours})) + (${oldPack.tarif} dt (ancien pack) - ${totalVerse} dt (total versé))`
      }
    };
  };

  // Analyser les types de paiement
  const analyserTypesPaiement = (paiements) => {
    const analyse = {
      espece: { montant: 0, count: 0 },
      cheque: { montant: 0, count: 0 },
      virement: { montant: 0, count: 0 },
      carte: { montant: 0, count: 0 },
      total: 0
    };

    paiements.forEach(paiement => {
      const type = paiement.type_paiement_verse;
      const montant = parseFloat(paiement.montant_verse);

      if (analyse[type]) {
        analyse[type].montant += montant;
        analyse[type].count += 1;
      }
      analyse.total += montant;
    });

    return analyse;
  };

  // Obtenir le libellé du type de paiement
  const getTypePaiementLabel = (type) => {
    const types = {
      'espece': 'Espèce',
      'cheque': 'Chèque',
      'virement': 'Virement',
      'carte': 'TPE'
    };
    return types[type] || type;
  };

  // Gérer le changement de sélection du pack
  const handlePackCategorySelect = (packCategoryId) => {
    const currentPackId = abonnementDetails?.abonnement?.pack_categorie_id;

    if (currentPackId && currentPackId.toString() !== packCategoryId) {
      // Ouvrir la modale pour demander la date de changement
      setTempPackCategoryId(packCategoryId);
      setIsDateModalOpen(true);
    } else {
      setSelectedPackCategory(packCategoryId);
    }
  };

  // Confirmer la date de changement
  const handleConfirmDateChange = () => {
    if (!dateChangementPack || !tempPackCategoryId) {
      alert("Veuillez sélectionner une date de changement");
      return;
    }

    const currentPackId = abonnementDetails?.abonnement?.pack_categorie_id;

    // Calculer le nouveau prix avec la date spécifiée
    const calcul = calculateNewPrice(currentPackId.toString(), tempPackCategoryId, dateChangementPack);

    if (calcul && calcul.error) {
      alert(calcul.error);
      return;
    }

    setCalculDetails(calcul);
    setNewPackCategory(tempPackCategoryId);

    const newPack = packCategories.find(pack => pack.id === parseInt(tempPackCategoryId));
    const currentAdherentsCount = getUniqueAdherentsCount();

    if (newPack && currentAdherentsCount > newPack.nombre_de_personne) {
      setIsPackConfirmationModalOpen(true);
    } else {
      setSelectedPackCategory(tempPackCategoryId);
      setIsDateModalOpen(false);
    }
  };

  // Annuler la sélection de date
  const handleCancelDateChange = () => {
    setIsDateModalOpen(false);
    setTempPackCategoryId("");
    // Réinitialiser à la date actuelle pour la prochaine fois
    const aujourdhui = new Date();
    const formattedDate = aujourdhui.toISOString().split('T')[0];
    setDateChangementPack(formattedDate);
  };

  // Confirmer le changement de pack
  const handleConfirmPackChange = async () => {
    setIsPackConfirmationModalOpen(false);
    setSelectedPackCategory(newPackCategory);
    setIsDateModalOpen(false);
  };

  // Annuler le changement de pack
  const handleCancelPackChange = () => {
    setIsPackConfirmationModalOpen(false);
    setNewPackCategory(selectedPackCategory);
    setCalculDetails(null);
    setIsDateModalOpen(false);
  };

  // Enregistrer le changement de pack
  const handleSavePackCategory = async () => {
    if (!abonnement?.id) return;

    setSavingPack(true);
    try {
      const packCategoryId = selectedPackCategory ? parseInt(selectedPackCategory) : null;
      const currentPackId = abonnementDetails?.abonnement?.pack_categorie_id;

      let totalePrixTTC = abonnement.prix_ttc;
      let nouveauPrixTTC = abonnement.prix_ttc;
      let nouveauDurerMois = abonnement.durer_mois;
      let nouveauNombreActiviter = abonnement.nombre_activiter;
      let nouveauNombrePersonne = abonnement.nombre_de_personne;
      let nouvelleDateFin = abonnement.date_fin;

      // Si le pack change, calculer le nouveau prix et mettre à jour les autres champs
      if (currentPackId && currentPackId.toString() !== selectedPackCategory && calculDetails) {
        nouveauPrixTTC = calculDetails.nouveauPrixTTC;
        totalePrixTTC = calculDetails.totalePrixTTC;

        const newPack = packCategories.find(pack => pack.id === packCategoryId);
        if (newPack) {
          nouveauDurerMois = newPack.durer_mois;
          nouveauNombreActiviter = newPack.nombre_activiter;
          nouveauNombrePersonne = newPack.nombre_de_personne;

          // Recalculer la date de fin
          if (abonnement.date_debut) {
            const dateDebutObj = new Date(abonnement.date_debut);
            const dateFinObj = new Date(dateDebutObj);
            dateFinObj.setMonth(dateFinObj.getMonth() + nouveauDurerMois);
            nouvelleDateFin = dateFinObj.toISOString().split('T')[0];
          }
        }
      }

      const response = await fetch(`${API_BASE_URL}/abnmts/abnms/${abonnement.id}/pack_categorie`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          pack_categorie_id: packCategoryId,
          prix_ttc: nouveauPrixTTC + parseFloat(abonnement.avance_paiement || 0),
          durer_mois: nouveauDurerMois,
          nombre_activiter: nouveauNombreActiviter,
          nombre_de_personne: nouveauNombrePersonne,
          date_fin: nouvelleDateFin
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        refreshData();
        setCalculDetails(null);
        alert("Pack catégorie et prix mis à jour avec succès");

        // Forcer le rechargement de la page
        window.location.reload();

        // Ajuster automatiquement le nombre d'adhérents si nécessaire
        if (packCategoryId !== null) {
          const packCategory = packCategories.find(pack => pack.id === packCategoryId);
          const currentAdherentsCount = getUniqueAdherentsCount();

          if (packCategory && currentAdherentsCount > packCategory.nombre_de_personne) {
            const shouldAdjust = window.confirm(
              `Ce pack est limité à ${packCategory.nombre_de_personne} adhérent(s). ` +
              `Vous avez actuellement ${currentAdherentsCount} adhérent(s). ` +
              `Voulez-vous supprimer automatiquement les adhérents en excès ?`
            );

            if (shouldAdjust) {
              await adjustAdherentsToPack(packCategory.nombre_de_personne);
            }
          }
        }
      } else {
        alert(`Erreur: ${data.message}`);
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde du pack:", error);
      alert("Erreur lors de la sauvegarde du pack");
    } finally {
      setSavingPack(false);
    }
  };

  // Obtenir le nombre d'adhérents uniques
  const getUniqueAdherentsCount = () => {
    if (!abonnementDetails?.adherents) return 0;

    const uniqueAdherentIds = new Set(
      abonnementDetails.adherents.map(adherent => adherent.adherent_id)
    );
    return uniqueAdherentIds.size;
  };

  // Ajuster automatiquement le nombre d'adhérents
  const adjustAdherentsToPack = async (requiredCount) => {
    const currentAdherentsCount = getUniqueAdherentsCount();
    const currentAdherents = getUniqueAdherents();

    if (currentAdherentsCount > requiredCount) {
      await removeExcessAdherents(currentAdherents, requiredCount);
    }
  };

  // Obtenir la liste des adhérents uniques
  const getUniqueAdherents = () => {
    if (!abonnementDetails?.adherents) return [];

    const uniqueAdherents = [];
    const seenAdherentIds = new Set();

    abonnementDetails.adherents.forEach(adherent => {
      if (!seenAdherentIds.has(adherent.adherent_id)) {
        seenAdherentIds.add(adherent.adherent_id);
        uniqueAdherents.push(adherent);
      }
    });

    return uniqueAdherents;
  };

  // Supprimer les adhérents en excès
  const removeExcessAdherents = async (currentAdherents, requiredCount) => {
    const excessCount = currentAdherents.length - requiredCount;
    const adherentsToRemove = currentAdherents.slice(-excessCount);

    for (const adherent of adherentsToRemove) {
      await removeAdherentFromAbonnement(adherent.adherent_id);
    }

    refreshData();
    alert(`${excessCount} adhérent(s) supprimé(s) automatiquement`);
  };

  // Supprimer un adhérent de l'abonnement
  const removeAdherentFromAbonnement = async (adherentId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/abnms/${abonnement.id}/adherents/${adherentId}`, {
        method: "DELETE",
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
    } catch (error) {
      console.error("Erreur lors de la suppression de l'adhérent:", error);
      throw error;
    }
  };

  // Obtenir la nouvelle catégorie de pack sélectionnée
  const newPackCategoryData = packCategories.find(pack =>
    pack.id === parseInt(newPackCategory)
  );

  // Obtenir le pack temporaire sélectionné
  const tempPackCategoryData = packCategories.find(pack =>
    pack.id === parseInt(tempPackCategoryId)
  );

  // Imprimer les détails de l'abonnement
  const handlePrintDetails = () => {
    if (!abonnementDetails) return;
    const printWindow = window.open('', '_blank');
    const totalPaye = parseFloat(totalVerse || 0).toFixed(2);
    const resteAPayer = (parseFloat(abonnement?.prix_ttc || 0) - parseFloat(totalVerse || 0)).toFixed(2);
    const adherentsUniques = getUniqueAdherents();

    // Préparer la section du calcul si disponible
    const calculSection = calculDetails ? `
      <div class="section-title">Calcul du Nouveau Prix</div>
      <div class="info-grid">
        <div class="info-item"><span class="info-label">Date de changement:</span> <strong>${calculDetails.details.dateChangement}</strong></div>
        <div class="info-item"><span class="info-label">Nouveau prix TTC:</span> <strong>${calculDetails.nouveauPrixTTC} dt</strong></div>
        <div class="info-item"><span class="info-label">Prix total TTC (nouveau pack - consommé):</span> <strong>${calculDetails.totalePrixTTC} dt</strong></div>
        <div class="info-item" style="grid-column: span 2;"><span class="info-label">Détail du calcul:</span> ${calculDetails.details.calcul}</div>
      </div>
      <div style="margin-top:10px;">
        <strong>Analyse des paiements déduits:</strong>
        <table>
          <thead>
            <tr><th>Type</th><th>Montant</th><th>Nombre</th></tr>
          </thead>
          <tbody>
            ${Object.entries(calculDetails.details.analysePaiements).map(([type, data]) => {
              if (type === 'total') return '';
              return '<tr><td>' + getTypePaiementLabel(type) + '</td><td>' + data.montant.toFixed(2) + ' dt</td><td>' + data.count + '</td></tr>';
            }).join('')}
            <tr><td><strong>Total</strong></td><td><strong>${calculDetails.details.analysePaiements.total.toFixed(2)} dt</strong></td><td></td></tr>
          </tbody>
        </table>
      </div>
    ` : '';

    printWindow.document.write(`
      <html>
        <head>
          <title>Fiche d'Abonnement</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            
            body { 
              font-family: 'Inter', -apple-system, sans-serif; 
              padding: 20mm; 
              color: #1a1a1a; 
              line-height: 1.5;
              background-color: #fff;
            }
            
            .header-container {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-top: 30px;
              margin-bottom: 35px;
              padding-bottom: 20px;
              border-bottom: 2px solid #D9D932;
            }
            
            .club-info {
              flex: 1;
            }
            
            .club-name {
              font-size: 20px;
              font-weight: 800;
              color: #000;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            
            .contact-item {
              font-size: 11px;
              color: #444;
              margin-bottom: 4px;
              display: flex;
              align-items: center;
            }
            
            .logo-container {
              text-align: right;
            }
            
            .logo-img {
              height: 120px;
              object-fit: contain;
            }
            
            .title-section {
              text-align: center;
              margin-bottom: 35px;
            }
            
            .main-title {
              font-size: 28px;
              font-weight: 800;
              color: #000;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            
            .subtitle {
              font-size: 13px;
              color: #666;
              margin-top: 5px;
              font-weight: 500;
              letter-spacing: 1px;
            }

            .section-title {
              font-size: 16px;
              font-weight: 700;
              color: #000;
              margin: 30px 0 15px 0;
              padding-bottom: 8px;
              border-bottom: 2px solid #eee;
              text-transform: uppercase;
            }
            
            .info-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 20px;
              margin-bottom: 30px;
            }
            
            .info-item {
              margin-bottom: 10px;
              font-size: 14px;
            }
            
            .info-label {
              font-weight: 600;
              color: #666;
              margin-right: 10px;
            }
            
            .summary-box {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 20px;
              margin-bottom: 30px;
              padding: 20px;
              background: #f8f9fa;
              border-radius: 12px;
              border: 1px solid #eee;
            }
            
            .summary-item {
              text-align: center;
            }
            
            .summary-label {
              font-size: 10px;
              font-weight: 600;
              color: #666;
              text-transform: uppercase;
              margin-bottom: 5px;
              display: block;
            }
            
            .summary-value {
              font-size: 18px;
              font-weight: 800;
              color: #000;
            }
            
            .reste-payer {
              color: ${parseFloat(resteAPayer) > 0 ? '#e11d48' : '#10b981'};
            }
            
            table { 
              width: 100%; 
              border-collapse: separate; 
              border-spacing: 0;
              margin-top: 10px;
              border-radius: 10px;
              overflow: hidden;
              border: 1px solid #eee;
            }
            
            th, td { 
              padding: 14px 12px; 
              text-align: left; 
              font-size: 12px; 
              border-bottom: 1px solid #eee;
            }
            
            th { 
              background-color: #000; 
              color: #fff; 
              font-weight: 700; 
              text-transform: uppercase;
              font-size: 10px;
              letter-spacing: 1px;
            }
            
            tr:last-child td {
              border-bottom: none;
            }
            
            tr:nth-child(even) {
              background-color: #fafafa;
            }
            
            .badge {
              display: inline-block;
              padding: 4px 10px;
              border-radius: 20px;
              font-size: 10px;
              font-weight: 700;
              background-color: #eee;
              color: #333;
            }

            .badge-primary {
              background-color: #D9D932;
              color: #000;
            }
            
            .footer { 
              margin-top: 50px; 
              padding-top: 20px;
              font-size: 10px; 
              text-align: center; 
              color: #888; 
              border-top: 1px solid #eee;
            }
            
            @media print {
              body { padding: 0; }
              @page { margin: 0 !important; }
              body { margin: 15mm !important; }
            }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div class="club-info">
              <div class="club-name">Complexe Sportif Vamos</div>
              <div class="contact-item">Tél: +216 98 510 150</div>
              <div class="contact-item">Email: contact@vamossport.net</div>
              <div class="contact-item">Web: www.vamossport.net</div>
            </div>
            <div class="logo-container">
              <img src="/logo.png" class="logo-img" alt="Vamos Logo" onerror="this.style.display='none'">
            </div>
          </div>
          
          <div class="title-section">
            <h1 class="main-title">Fiche d'Abonnement</h1>
            <p class="subtitle">DÉTAILS COMPLETS • DOCUMENT OFFICIEL</p>
          </div>

          <div class="section-title">Informations Générales</div>
          <div class="info-grid">
            <div class="info-item"><span class="info-label">Pack:</span> <strong>${abonnementDetails.abonnement.pack_categorie_nom || '-'}</strong></div>
            <div class="info-item"><span class="info-label">Date Début:</span> ${abonnement?.date_debut ? new Date(abonnement.date_debut).toLocaleDateString() : '-'}</div>
            <div class="info-item"><span class="info-label">Date Fin:</span> ${abonnement?.date_fin ? new Date(abonnement.date_fin).toLocaleDateString() : '-'}</div>
            <div class="info-item"><span class="info-label">Type de paiement:</span> ${abonnement?.type_paiement || '-'}</div>
          </div>
          
          <div class="section-title">État Financier</div>
          <div class="summary-box">
            <div class="summary-item">
              <span class="summary-label">Total à Payer</span>
              <span class="summary-value">${abonnement?.prix_ttc ? parseFloat(abonnement.prix_ttc).toFixed(2) + ' dt' : '-'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Total Déjà Versé</span>
              <span class="summary-value">${totalPaye} dt</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Reste à Payer</span>
              <span class="summary-value reste-payer">${resteAPayer} dt</span>
            </div>
          </div>

          ${calculSection}

          <div class="section-title">Adhérents (${adherentsUniques.length})</div>
          <table>
            <thead>
              <tr>
                <th>Nom & Prénom</th>
                <th>École / Groupe</th>
                <th>Rôle</th>
              </tr>
            </thead>
            <tbody>
              ${adherentsUniques.map((member, idx) => `
                <tr>
                  <td style="font-weight: 700;">${(member.adherent_nom || '').toUpperCase()} ${(member.adherent_prenom || '').toUpperCase()}</td>
                  <td>${member.ecole_nom || '-'} / ${member.groupe_nom || '-'}</td>
                  <td><span class="badge ${idx === 0 ? 'badge-primary' : ''}">${idx === 0 ? 'Titulaire' : 'Bénéficiaire'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="footer">
            <strong>Vamos Business Management System</strong>
          </div>
        </body>
      </html>
    `);

    printWindow.document.title = "Fiche d'Abonnement";
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  // Vérifier si le pack a changé
  const hasPackChanged = selectedPackCategory !== (abonnementDetails?.abonnement?.pack_categorie_id?.toString() || "");

  return (
    <div className="space-y-6" style={{ background: '#ffffffff', padding: '16px', borderRadius: '8px' }}>
      {/* Paiements */}
      <PaiementsAbonnement
        idAbonnement={abonnement.id}
        onOpenModal={() => setIsModalOpen(true)}
        onEditPayment={(payment) => {
          setPaymentToEdit(payment);
          setIsModalOpen(true);
        }}
      />

      {/* Détails Généraux */}
      <Card style={{
        border: '3px solid #000',
        background: '#ffffffff'
      }}>
        <CardHeader style={{
          background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.8) 100%)',
          borderBottom: '3px solid #000'
        }}>
          <div className="flex items-center justify-between">
            <CardTitle style={{ color: '#ffffffff' }}>Détails de l'Abonnement</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrintDetails}
              className="flex items-center"
              style={{
                background: '#ffffffff',
                color: '#000',
                border: '2px solid #000',
                fontWeight: '700'
              }}
            >
              <Printer className="h-4 w-4 mr-2" />
              Imprimer
            </Button>
          </div>
        </CardHeader>
        <CardContent style={{ background: '#ffffffff' }}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p style={{ color: '#000' }}>
                  <strong style={{ color: '#000' }}>Date de début:</strong> {abonnement?.date_debut ? new Date(abonnement.date_debut).toLocaleDateString() : "N/A"}
                </p>
                <p style={{ color: '#000' }}>
                  <strong style={{ color: '#000' }}>Date de fin:</strong> {abonnement?.date_fin ? new Date(abonnement.date_fin).toLocaleDateString() : "N/A"}
                </p>
                <p style={{ color: '#000' }}>
                  <strong style={{ color: '#000' }}>Prix TTC:</strong> {abonnement?.prix_ttc} dt
                </p>
                <p style={{ color: '#000' }}>
                  <strong style={{ color: '#000' }}>Total versé:</strong> {totalVerse} dt
                </p>
                <p style={{ color: '#000' }}>
                  <strong style={{ color: '#000' }}>Reste à payer:</strong> {(abonnement?.prix_ttc - totalVerse).toFixed(2)} dt
                </p>
              </div>
            </div>

            {/* Sélecteur de catégorie de pack */}
            <div className="border-t pt-4" style={{ borderTopColor: 'rgba(0, 0, 0, 0.3)' }}>
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block" style={{ color: '#000' }}>Catégorie de Pack</label>
                  <Select
                    value={selectedPackCategory}
                    onValueChange={handlePackCategorySelect}
                  >
                    <SelectTrigger style={{
                      background: '#fff',
                      border: '2px solid #000',
                      color: '#000'
                    }}>
                      <SelectValue placeholder="Sélectionner un pack" />
                    </SelectTrigger>
                    <SelectContent style={{
                      background: '#fff',
                      border: '2px solid #000'
                    }}>
                      {packCategories.map(pack => (
                        <SelectItem
                          key={pack.id}
                          value={pack.id.toString()}
                          style={{ color: '#000' }}
                        >
                          {pack.nom} - {pack.nombre_de_personne} personne(s) - {pack.tarif} dt
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {isAutorised && (
                  <Button
                    onClick={handleSavePackCategory}
                    disabled={savingPack || !hasPackChanged}
                    className="mb-2"
                    style={{
                      background: '#000',
                      color: '#ffffffff',
                      border: '2px solid #ffffffff'
                    }}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {savingPack ? "Enregistrement..." : "Enregistrer"}
                  </Button>
                )}
              </div>

              {currentPackCategory && (
                <div className="mt-2 p-3 rounded-md" style={{
                  background: 'rgba(0, 0, 0, 0.8)',
                  border: '2px solid #000'
                }}>
                  <div className="flex items-start gap-2 text-sm">
                    <Info className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: '#ffffffff' }} />
                    <div>
                      <div style={{ color: '#ffffffff', fontWeight: 'bold' }}>Pack {currentPackCategory.nom}</div>
                      <div style={{ color: '#ffffffff' }}>
                        Limitée à <strong>{currentPackCategory.nombre_de_personne}</strong> adhérent(s) •
                        Activités: <strong>{currentPackCategory.nombre_activiter}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Affichage du calcul du nouveau prix */}
              {calculDetails && (
                <div className="mt-4 p-4 rounded-md" style={{
                  background: 'rgba(0, 0, 0, 0.9)',
                  border: '2px solid #000'
                }}>
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <Calculator className="h-4 w-4" style={{ color: '#ffffffff' }} />
                    <span style={{ color: '#ffffffff', fontWeight: 'bold' }}>Calcul du nouveau prix</span>
                  </div>
                  <div className="text-sm space-y-2" style={{ color: '#ffffffff' }}>
                    <p><strong>Date de changement:</strong> {calculDetails.details.dateChangement}</p>
                    <p><strong>Nouveau prix TTC:</strong> {calculDetails.nouveauPrixTTC} dt</p>
                    <p><strong>Détail du calcul:</strong> {calculDetails.details.calcul}</p>

                    <div style={{ borderTop: '1px solid rgba(217, 217, 50, 0.3)', paddingTop: '8px' }}>
                      <p style={{ fontWeight: 'bold', marginBottom: '4px' }}>Analyse des paiements déduits:</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(calculDetails.details.analysePaiements).map(([type, data]) => {
                          if (type === 'total') return null;
                          return (
                            <div key={type} className="flex justify-between">
                              <span>{getTypePaiementLabel(type)}:</span>
                              <span>{data.count} paiement(s) - {data.montant.toFixed(2)} dt</span>
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ borderTop: '1px solid rgba(217, 217, 50, 0.3)', marginTop: '4px', paddingTop: '4px', fontWeight: 'bold' }}>
                        <div className="flex justify-between">
                          <span>Total déduit:</span>
                          <span>{calculDetails.details.analysePaiements.total.toFixed(2)} dt</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(217, 217, 50, 0.3)', paddingTop: '8px' }}>
                      <p><strong>Ancien pack:</strong> {calculDetails.details.ancienPack} ({calculDetails.details.tarifAncienPack} dt)</p>
                      <p><strong>Nouveau pack:</strong> {calculDetails.details.nouveauPack} ({calculDetails.details.tarifNouveauPack} dt)</p>
                      <p><strong>Jours consommés:</strong> {calculDetails.details.joursConsommes} / {calculDetails.details.joursTotaux} (durée nouveau pack)</p>
                      <p><strong>Prix journalier (nouveau pack):</strong> {calculDetails.details.prixJournalierNouveauPack} dt/jour</p>
                      <p><strong>Montant période consommée:</strong> {calculDetails.details.montantConsomme} dt</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Adhérents de l'Abonnement */}
      <AdherentsAbonnement
        abonnement={abonnement}
        abonnementDetails={abonnementDetails}
        ecoles={ecoles}
        adherents={adherents}
        packCategories={packCategories}
        onRefresh={refreshData}
        loading={loading}
        nombreAdherentMax={currentPackCategory?.nombre_de_personne}
      />

      {/* Modale de Paiement */}
      <ModalePaiement
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setPaymentToEdit(null);
        }}
        abonnementId={abonnement?.id}
        onPaiementSuccess={handlePaiementSuccess}
        paymentToEdit={paymentToEdit}
      />

      {/* ==================================== */}
      {/* NOUVELLE MODALE POUR LA DATE DE CHANGEMENT */}
      {/* ==================================== */}
      <Dialog open={isDateModalOpen} onOpenChange={setIsDateModalOpen}>
        <DialogContent className="max-w-md" style={{
          background: '#ffffffff',
          border: '3px solid #000'
        }}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" style={{ color: '#000' }}>
              <Calendar className="h-5 w-5" style={{ color: '#000' }} />
              Date de changement de pack
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p style={{ color: '#000' }}>
              Vous allez changer le pack de <strong style={{ color: '#000' }}>{abonnementDetails?.abonnement?.pack_categorie_nom}</strong> à{" "}
              <strong style={{ color: '#000' }}>{tempPackCategoryData?.nom}</strong>.
            </p>

            <div className="space-y-2">
              <Label htmlFor="dateChangement" style={{ color: '#000' }}>
                Date de changement <span style={{ color: '#ff4444' }}>*</span>
              </Label>
              <Input
                id="dateChangement"
                type="date"
                value={dateChangementPack}
                onChange={(e) => setDateChangementPack(e.target.value)}
                className="w-full"
                style={{
                  background: '#fff',
                  border: '2px solid #000',
                  color: '#000'
                }}
                max={new Date().toISOString().split('T')[0]}
                min={abonnement?.date_debut ? new Date(abonnement.date_debut).toISOString().split('T')[0] : undefined}
              />
              <p className="text-sm" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                La date doit être entre {abonnement?.date_debut ? new Date(abonnement.date_debut).toLocaleDateString() : ''}
                et aujourd'hui
              </p>
            </div>

            {/* Aperçu du calcul basé sur la date sélectionnée */}
            {dateChangementPack && tempPackCategoryData && abonnementDetails?.abonnement?.pack_categorie_id && (
              <div className="p-3 rounded-md" style={{
                background: 'rgba(0, 0, 0, 0.8)',
                border: '2px solid #000'
              }}>
                <div className="flex items-center gap-2 text-sm mb-2">
                  <Calculator className="h-4 w-4" style={{ color: '#ffffffff' }} />
                  <span style={{ color: '#ffffffff', fontWeight: 'bold' }}>Aperçu du calcul</span>
                </div>
                <div className="text-sm space-y-1" style={{ color: '#ffffffff' }}>
                  <p><strong>Date sélectionnée:</strong> {new Date(dateChangementPack).toLocaleDateString()}</p>
                  <p><strong>Jusqu'à cette date:</strong>
                    {(() => {
                      const dateDebut = new Date(abonnement.date_debut);
                      const dateChangement = new Date(dateChangementPack);
                      const jours = Math.ceil((dateChangement - dateDebut) / (1000 * 60 * 60 * 24));
                      return ` ${jours} jour(s)`;
                    })()}
                  </p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCancelDateChange}
              style={{
                background: '#ffffffff',
                color: '#000',
                border: '2px solid #000'
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={handleConfirmDateChange}
              style={{
                background: '#000',
                color: '#ffffffff',
                border: '2px solid #ffffffff'
              }}
            >
              Confirmer la date
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modale de confirmation pour le changement de pack */}
      <Dialog open={isPackConfirmationModalOpen} onOpenChange={setIsPackConfirmationModalOpen}>
        <DialogContent className="max-w-2xl" style={{
          background: '#ffffffff',
          border: '3px solid #000'
        }}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" style={{ color: '#000' }}>
              <AlertCircle className="h-5 w-5" style={{ color: '#000' }} />
              Confirmation requise
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p style={{ color: '#000' }}>
              Le pack <strong style={{ color: '#000' }}>{newPackCategoryData?.nom}</strong> est limité à{" "}
              <strong style={{ color: '#000' }}>{newPackCategoryData?.nombre_de_personne}</strong> adhérent(s).
            </p>
            <p style={{ color: '#000' }}>
              Vous avez actuellement <strong style={{ color: '#000' }}>{getUniqueAdherentsCount()}</strong> adhérent(s) dans cet abonnement.
            </p>
            <p style={{ color: '#000', fontWeight: 'bold' }}>
              Vous devrez supprimer {getUniqueAdherentsCount() - newPackCategoryData?.nombre_de_personne} adhérent(s) manuellement après avoir enregistré le changement.
            </p>

            {/* Affichage du calcul du prix dans la modale */}
            {calculDetails && (
              <div className="p-3 rounded-md" style={{
                background: 'rgba(0, 0, 0, 0.9)',
                border: '2px solid #000'
              }}>
                <div className="flex items-center gap-2 text-sm mb-2">
                  <Calculator className="h-4 w-4" style={{ color: '#ffffffff' }} />
                  <span style={{ color: '#ffffffff', fontWeight: 'bold' }}>Nouveau prix calculé</span>
                </div>
                <div className="text-sm space-y-2" style={{ color: '#ffffffff' }}>
                  <p><strong>Date de changement:</strong> {calculDetails.details.dateChangement}</p>
                  <p><strong>Nouveau prix TTC:</strong> {calculDetails.nouveauPrixTTC} dt</p>
                  <p><strong>Détail:</strong> {calculDetails.details.calcul}</p>

                  <div style={{ borderTop: '1px solid rgba(217, 217, 50, 0.3)', paddingTop: '4px' }}>
                    <p style={{ fontWeight: 'bold', marginBottom: '4px' }}>Paiements déduits:</p>
                    <div className="grid grid-cols-2 gap-1 text-xs">
                      {Object.entries(calculDetails.details.analysePaiements).map(([type, data]) => {
                        if (type === 'total') return null;
                        if (data.count > 0) {
                          return (
                            <div key={type} className="flex justify-between">
                              <span>{getTypePaiementLabel(type)}:</span>
                              <span>{data.montant.toFixed(2)} dt</span>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>

                  <p><strong>Période:</strong> {calculDetails.details.joursConsommes} jours consommés sur {calculDetails.details.joursTotaux} jours (durée nouveau pack)</p>
                  <p><strong>Total versé déduit:</strong> {calculDetails.details.totalVerse} dt</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCancelPackChange}
              style={{
                background: '#ffffffff',
                color: '#000',
                border: '2px solid #000'
              }}
            >
              Annuler
            </Button>
            <Button
              onClick={handleConfirmPackChange}
              style={{
                background: '#000',
                color: '#ffffffff',
                border: '2px solid #ffffffff'
              }}
            >
              Confirmer la sélection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DetailsAbonnement;