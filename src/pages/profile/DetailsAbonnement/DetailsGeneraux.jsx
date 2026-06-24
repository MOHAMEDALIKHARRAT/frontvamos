// components/DetailsGeneraux.jsx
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
import { AlertCircle, Info, Save, Calculator, Calendar } from "lucide-react";



const DetailsGeneraux = ({ 
  abonnement, 
  abonnementDetails, 
  packCategories, 
  onRefresh,
  onPackChange
}) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [selectedPackCategory, setSelectedPackCategory] = useState("");
  const [newPackCategory, setNewPackCategory] = useState("");
  const [isPackConfirmationModalOpen, setIsPackConfirmationModalOpen] = useState(false);
  const [savingPack, setSavingPack] = useState(false);
  const [calculDetails, setCalculDetails] = useState(null);
  const [totalVerse, setTotalVerse] = useState(0);
  const [historiquePaiements, setHistoriquePaiements] = useState([]);
  
  // Nouveaux états pour la date de changement
  const [dateChangementPack, setDateChangementPack] = useState("");
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [tempPackCategoryId, setTempPackCategoryId] = useState("");

  // Charger l'historique complet des paiements
  useEffect(() => {
    const chargerHistoriquePaiements = async () => {
      if (!abonnement?.id) return;
      
      try {
        const response = await fetch(`${API_BASE_URL}/abnmts/${abonnement.id}/historique-versements` , {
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
    
    // Initialiser la date de changement avec la date actuelle
    const aujourdhui = new Date();
    const formattedDate = aujourdhui.toISOString().split('T')[0];
    setDateChangementPack(formattedDate);
  }, [abonnement]);

  // Initialiser le pack sélectionné
  useEffect(() => {
    if (abonnementDetails?.abonnement?.pack_categorie_id) {
      const packId = abonnementDetails.abonnement.pack_categorie_id.toString();
      setSelectedPackCategory(packId);
      
      // Notifier le parent du pack actuel
      const currentPack = packCategories.find(pack => pack.id === parseInt(packId));
      if (currentPack && onPackChange) {
        onPackChange(currentPack.nombre_de_personne);
      }
    } else {
      // Si pas de pack, sélectionner le premier pack disponible
      if (packCategories.length > 0) {
        const firstPackId = packCategories[0].id.toString();
        setSelectedPackCategory(firstPackId);
        
        // Notifier le parent du premier pack
        if (onPackChange) {
          onPackChange(packCategories[0].nombre_de_personne);
        }
      }
    }
  }, [abonnementDetails, packCategories, onPackChange]);

  // Calculer le nouveau prix TTC avec date personnalisée
  const calculateNewPrice = (oldPackCategoryId, newPackCategoryId, dateChangement) => {
    if (!abonnement || !oldPackCategoryId || !newPackCategoryId || !dateChangement) return null;

    const oldPack = packCategories.find(pack => pack.id === parseInt(oldPackCategoryId));
    const newPack = packCategories.find(pack => pack.id === parseInt(newPackCategoryId));
    
    if (!oldPack || !newPack) return null;

    const dateDebut = new Date(abonnement.date_debut);
    const dateFinAncien = new Date(abonnement.date_fin);
    const dateChangementObj = new Date(dateChangement);
    
    // Validation des dates
    if (dateChangementObj < dateDebut || dateChangementObj > dateFinAncien) {
      return {
        error: `La date de changement doit être entre ${dateDebut.toLocaleDateString()} et ${dateFinAncien.toLocaleDateString()}`
      };
    }
    
    const aujourdhui = new Date();
    if (dateChangementObj > aujourdhui) {
      return {
        error: "La date de changement ne peut pas être dans le futur"
      };
    }

    // 1. Calculer la période déjà consommée
    const joursTotaux = Math.ceil((dateFinAncien - dateDebut) / (1000 * 60 * 60 * 24));
    const joursConsommes = Math.ceil((dateChangementObj - dateDebut) / (1000 * 60 * 60 * 24));
    
    const joursEffectivementConsommes = Math.min(joursConsommes, joursTotaux);
    
    // 2. Calculer le prix proportionnel de l'ancien pack
    const prixJournalierAncien = oldPack.tarif / joursTotaux;
    const montantConsomme = prixJournalierAncien * joursEffectivementConsommes;
    
    // 3. Calcul final
    const nouveauPrixTTC = newPack.tarif + montantConsomme - totalVerse;

    // 4. Analyser les types de paiement
    const analysePaiements = analyserTypesPaiement(historiquePaiements);

    return {
      nouveauPrixTTC: parseFloat(Math.max(nouveauPrixTTC, 0).toFixed(2)),
      details: {
        ancienPack: oldPack.nom,
        nouveauPack: newPack.nom,
        joursTotaux,
        joursConsommes: joursEffectivementConsommes,
        prixJournalierAncien: parseFloat(prixJournalierAncien.toFixed(2)),
        montantConsomme: parseFloat(montantConsomme.toFixed(2)),
        totalVerse: parseFloat(totalVerse),
        tarifNouveauPack: newPack.tarif,
        tarifAncienPack: oldPack.tarif,
        dateChangement: dateChangementObj.toLocaleDateString(),
        analysePaiements: analysePaiements,
        calcul: `${newPack.tarif} dt (nouveau pack) + ${montantConsomme.toFixed(2)} dt (période consommée jusqu'au ${dateChangementObj.toLocaleDateString()}) - ${totalVerse} dt (total versé)`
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
      
      // Notifier le parent du pack sélectionné
      const selectedPack = packCategories.find(pack => pack.id === parseInt(packCategoryId));
      if (selectedPack && onPackChange) {
        onPackChange(selectedPack.nombre_de_personne);
      }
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

    // Notifier le parent du nouveau pack sélectionné
    if (newPack && onPackChange) {
      onPackChange(newPack.nombre_de_personne);
    }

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
    // Réinitialiser à la date actuelle
    const aujourdhui = new Date();
    const formattedDate = aujourdhui.toISOString().split('T')[0];
    setDateChangementPack(formattedDate);
  };

  // Confirmer le changement de pack
  const handleConfirmPackChange = async () => {
    setIsPackConfirmationModalOpen(false);
    setSelectedPackCategory(newPackCategory);
    setIsDateModalOpen(false);
    
    // Notifier le parent du nouveau pack confirmé
    const newPack = packCategories.find(pack => pack.id === parseInt(newPackCategory));
    if (newPack && onPackChange) {
      onPackChange(newPack.nombre_de_personne);
    }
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
      
      let nouveauPrixTTC = abonnement.prix_ttc;
      let nouveauDurerMois = abonnement.durer_mois;
      let nouveauNombreActiviter = abonnement.nombre_activiter;
      let nouveauNombrePersonne = abonnement.nombre_de_personne;
      
      // Si le pack change, calculer le nouveau prix et mettre à jour les autres champs
      if (currentPackId && currentPackId.toString() !== selectedPackCategory && calculDetails) {
        nouveauPrixTTC = calculDetails.nouveauPrixTTC;
        
        const newPack = packCategories.find(pack => pack.id === packCategoryId);
        if (newPack) {
          nouveauDurerMois = newPack.durer_mois;
          nouveauNombreActiviter = newPack.nombre_activiter;
          nouveauNombrePersonne = newPack.nombre_de_personne;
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
          prix_ttc: nouveauPrixTTC,
          durer_mois: nouveauDurerMois,
          nombre_activiter: nouveauNombreActiviter,
          nombre_de_personne: nouveauNombrePersonne
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        onRefresh();
        setCalculDetails(null);
        alert("Pack catégorie et prix mis à jour avec succès");
        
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
    
    onRefresh();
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

  // Obtenir la catégorie de pack actuelle
  const currentPackCategory = packCategories.find(pack => 
    pack.id === parseInt(selectedPackCategory)
  );

  // Obtenir la nouvelle catégorie de pack sélectionnée
  const newPackCategoryData = packCategories.find(pack => 
    pack.id === parseInt(newPackCategory)
  );

  // Obtenir le pack temporaire sélectionné
  const tempPackCategoryData = packCategories.find(pack => 
    pack.id === parseInt(tempPackCategoryId)
  );

  // Vérifier si le pack a changé
  const hasPackChanged = selectedPackCategory !== (abonnementDetails?.abonnement?.pack_categorie_id?.toString() || "");

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Détails de l'Abonnement </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p><strong>Date de début:</strong> {abonnement?.date_debut ? new Date(abonnement.date_debut).toLocaleDateString() : "N/A"}</p>
                <p><strong>Date de fin:</strong> {abonnement?.date_fin ? new Date(abonnement.date_fin).toLocaleDateString() : "N/A"}</p>
                <p><strong>Prix TTC:</strong> {abonnement?.prix_ttc} dt</p>
                <p><strong>Remise:</strong> {(() => {
                  const finalPrice = parseFloat(abonnement?.prix_ttc || 0);
                  const percent = parseFloat(abonnement?.remise || 0);
                  if (finalPrice <= 0 || percent <= 0 || percent >= 100) return "0.00";
                  const prixInitial = finalPrice / (1 - percent / 100);
                  const montantRemise = prixInitial - finalPrice;
                  return (Math.round(montantRemise * 100) / 100).toFixed(2);
                })()} dt</p>
              </div>
              <div>
                <p><strong>Type de paiement:</strong> {abonnement?.type_paiement}</p>
                <p><strong>Total versé:</strong> {totalVerse} dt</p>
                <p><strong>Reste à payer:</strong> {(abonnement?.prix_ttc - totalVerse).toFixed(2)} dt</p>
              </div>
            </div>

            {/* Sélecteur de catégorie de pack */}
            <div className="border-t pt-4">
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Catégorie de Pack</label>
                  <Select 
                    value={selectedPackCategory} 
                    onValueChange={handlePackCategorySelect}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un pack" />
                    </SelectTrigger>
                    <SelectContent>
                      {packCategories.map(pack => (
                        <SelectItem key={pack.id} value={pack.id.toString()}>
                          {pack.nom} - {pack.nombre_de_personne} personne(s) - {pack.tarif} dt
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  onClick={handleSavePackCategory}
                  disabled={savingPack || !hasPackChanged}
                  className="mb-2"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {savingPack ? "Enregistrement..." : "Enregistrer"}
                </Button>
              </div>
              
              {currentPackCategory && (
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-md">
                  <div className="flex items-start gap-2 text-sm text-blue-800">
                    <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="font-medium">Pack {currentPackCategory.nom}</div>
                      <div>
                        Limitée à <strong>{currentPackCategory.nombre_de_personne}</strong> adhérent(s) • 
                        Durée: <strong>{currentPackCategory.durer_mois}</strong> mois • 
                        Activités: <strong>{currentPackCategory.nombre_activiter}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Affichage du calcul du nouveau prix */}
              {calculDetails && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                  <div className="flex items-center gap-2 text-sm text-green-800 mb-2">
                    <Calculator className="h-4 w-4" />
                    <span className="font-medium">Calcul du nouveau prix</span>
                  </div>
                  <div className="text-sm space-y-2">
                    <p><strong>Date de changement:</strong> {calculDetails.details.dateChangement}</p>
                    <p><strong>Nouveau prix TTC:</strong> {calculDetails.nouveauPrixTTC} dt</p>
                    <p><strong>Détail du calcul:</strong> {calculDetails.details.calcul}</p>
                    
                    <div className="border-t pt-2">
                      <p className="font-medium mb-1">Analyse des paiements déduits:</p>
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
                      <div className="border-t mt-1 pt-1 font-medium">
                        <div className="flex justify-between">
                          <span>Total déduit:</span>
                          <span>{calculDetails.details.analysePaiements.total.toFixed(2)} dt</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-2">
                      <p><strong>Ancien pack:</strong> {calculDetails.details.ancienPack} ({calculDetails.details.tarifAncienPack} dt)</p>
                      <p><strong>Nouveau pack:</strong> {calculDetails.details.nouveauPack} ({calculDetails.details.tarifNouveauPack} dt)</p>
                      <p><strong>Jours consommés:</strong> {calculDetails.details.joursConsommes} / {calculDetails.details.joursTotaux}</p>
                      <p><strong>Prix journalier:</strong> {calculDetails.details.prixJournalierAncien} dt/jour</p>
                      <p><strong>Montant période consommée:</strong> {calculDetails.details.montantConsomme} dt</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modale pour la date de changement */}
      <Dialog open={isDateModalOpen} onOpenChange={setIsDateModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500" />
              Date de changement de pack
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>
              Vous allez changer le pack de <strong>{abonnementDetails?.abonnement?.pack_categorie_nom}</strong> à{" "}
              <strong>{tempPackCategoryData?.nom}</strong>.
            </p>
            
            <div className="space-y-2">
              <Label htmlFor="dateChangement">
                Date de changement <span className="text-red-500">*</span>
              </Label>
              <Input
                id="dateChangement"
                type="date"
                value={dateChangementPack}
                onChange={(e) => setDateChangementPack(e.target.value)}
                className="w-full"
                max={new Date().toISOString().split('T')[0]}
                min={abonnement?.date_debut ? new Date(abonnement.date_debut).toISOString().split('T')[0] : undefined}
              />
              <p className="text-sm text-gray-500">
                La date doit être entre {abonnement?.date_debut ? new Date(abonnement.date_debut).toLocaleDateString() : ''} 
                et aujourd'hui
              </p>
            </div>

            {/* Aperçu du calcul */}
            {dateChangementPack && tempPackCategoryData && abonnementDetails?.abonnement?.pack_categorie_id && (
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-md">
                <div className="flex items-center gap-2 text-sm text-gray-700 mb-2">
                  <Calculator className="h-4 w-4" />
                  <span className="font-medium">Aperçu du calcul</span>
                </div>
                <div className="text-sm space-y-1">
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
            <Button variant="outline" onClick={handleCancelDateChange}>
              Annuler
            </Button>
            <Button onClick={handleConfirmDateChange}>
              Confirmer la date
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modale de confirmation pour le changement de pack */}
      <Dialog open={isPackConfirmationModalOpen} onOpenChange={setIsPackConfirmationModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-500" />
              Confirmation requise
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>
              Le pack <strong>{newPackCategoryData?.nom}</strong> est limité à{" "}
              <strong>{newPackCategoryData?.nombre_de_personne}</strong> adhérent(s).
            </p>
            <p>
              Vous avez actuellement <strong>{getUniqueAdherentsCount()}</strong> adhérent(s) dans cet abonnement.
            </p>
            <p className="text-yellow-600 font-medium">
              Vous devrez supprimer {getUniqueAdherentsCount() - newPackCategoryData?.nombre_de_personne} adhérent(s) manuellement après avoir enregistré le changement.
            </p>

            {/* Affichage du calcul du prix dans la modale */}
            {calculDetails && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex items-center gap-2 text-sm text-green-800 mb-2">
                  <Calculator className="h-4 w-4" />
                  <span className="font-medium">Nouveau prix calculé</span>
                </div>
                <div className="text-sm space-y-2">
                  <p><strong>Date de changement:</strong> {calculDetails.details.dateChangement}</p>
                  <p><strong>Nouveau prix TTC:</strong> {calculDetails.nouveauPrixTTC} dt</p>
                  <p><strong>Détail:</strong> {calculDetails.details.calcul}</p>
                  
                  <div className="border-t pt-1">
                    <p className="font-medium mb-1">Paiements déduits:</p>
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
                  
                  <p><strong>Période:</strong> {calculDetails.details.joursConsommes} jours consommés sur {calculDetails.details.joursTotaux}</p>
                  <p><strong>Total versé déduit:</strong> {calculDetails.details.totalVerse} dt</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelPackChange}>
              Annuler
            </Button>
            <Button onClick={handleConfirmPackChange}>
              Confirmer la sélection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DetailsGeneraux;