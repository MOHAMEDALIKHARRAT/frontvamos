// components/EditAdherentsModal.jsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, Info } from "lucide-react";


const EditAdherentsModal = ({ abonnementDetails, adherents, ecoles, packCategory, onUpdate, onClose, loading }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const [currentAdherents, setCurrentAdherents] = useState([]);
  const [selectedAdherent, setSelectedAdherent] = useState("");
  const [selectedEcole, setSelectedEcole] = useState("");
  const [selectedGroupe, setSelectedGroupe] = useState("");
  const [groupes, setGroupes] = useState([]);

  useEffect(() => {
    if (abonnementDetails?.adherents) {
      const uniqueAdherents = [];
      const seenAdherentIds = new Set();
      
      abonnementDetails.adherents.forEach(adherent => {
        if (!seenAdherentIds.has(adherent.adherent_id)) {
          seenAdherentIds.add(adherent.adherent_id);
          uniqueAdherents.push({
            adherent_id: adherent.adherent_id,
            ecole_id: adherent.ecole_id,
            groupe_id: adherent.group_id,
            nom: adherent.nom,
            prenom: adherent.prenom,
            ecole_nom: adherent.ecole_nom,
            groupe_nom: adherent.groupe_nom
          });
        }
      });
      
      setCurrentAdherents(uniqueAdherents);
    }
  }, [abonnementDetails]);

  const fetchGroupesByEcole = async (ecoleId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/groupes/ecole/${ecoleId}`  , {
        headers: {
          'Authorization': `Bearer ${token}` 
        }
      });
      const data = await response.json();
      if (data.success) {
        setGroupes(data.data);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des groupes:", error);
      setGroupes([]);
    }
  };

  const addAdherent = () => {
    if (!selectedAdherent || !selectedEcole || !selectedGroupe) {
      alert("Veuillez sélectionner un adhérent, une école et un groupe");
      return;
    }

    if (packCategory && currentAdherents.length >= packCategory.nombre_de_personne) {
      alert(`Ce pack est limité à ${packCategory.nombre_de_personne} adhérent(s). Vous ne pouvez pas ajouter plus d'adhérents.`);
      return;
    }

    const adherent = adherents.find(a => a.id === parseInt(selectedAdherent));
    const ecole = ecoles.find(e => e.id === parseInt(selectedEcole));
    const groupe = groupes.find(g => g.id === parseInt(selectedGroupe));

    if (adherent && ecole && groupe) {
      const newAdherent = {
        adherent_id: adherent.id,
        ecole_id: ecole.id,
        groupe_id: groupe.id,
        nom: adherent.nom,
        prenom: adherent.prenom,
        ecole_nom: ecole.nom,
        groupe_nom: groupe.nom
      };

      setCurrentAdherents(prev => [...prev, newAdherent]);
      setSelectedAdherent("");
      setSelectedEcole("");
      setSelectedGroupe("");
      setGroupes([]);
    }
  };

  const removeAdherent = (index) => {
    setCurrentAdherents(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (packCategory && currentAdherents.length > packCategory.nombre_de_personne) {
      alert(`Ce pack est limité à ${packCategory.nombre_de_personne} adhérent(s). Vous avez sélectionné ${currentAdherents.length} adhérent(s).`);
      return;
    }

    const adherentsToUpdate = currentAdherents.map(adherent => ({
      adherent_id: adherent.adherent_id,
      ecole_id: adherent.ecole_id,
      groupe_id: adherent.groupe_id
    }));

    onUpdate(adherentsToUpdate);
  };

  const availableAdherents = adherents.filter(adherent => 
    !currentAdherents.some(current => current.adherent_id === adherent.id)
  );

  const canAddMoreAdherents = !packCategory || currentAdherents.length < packCategory.nombre_de_personne;

  return (
    <div className="space-y-4">
      {packCategory && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center gap-2 text-sm text-blue-800">
            <Info className="h-4 w-4" />
            <span>
              Pack <strong>{packCategory.nom}</strong> - 
              Maximum <strong>{packCategory.nombre_de_personne}</strong> adhérent(s) autorisé(s)
            </span>
          </div>
        </div>
      )}

      <div className="space-y-4 max-h-96 overflow-y-auto">
        {currentAdherents.map((adherent, index) => (
          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex-1">
              <div className="font-medium">{adherent.nom} {adherent.prenom}</div>
              <div className="text-sm text-muted-foreground">
                {adherent.ecole_nom} - {adherent.groupe_nom}
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => removeAdherent(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>

      {canAddMoreAdherents && (
        <div className="space-y-3 border-t pt-4">
          <div className="grid grid-cols-3 gap-2">
            <Select value={selectedAdherent} onValueChange={setSelectedAdherent}>
              <SelectTrigger>
                <SelectValue placeholder="Adhérent" />
              </SelectTrigger>
              <SelectContent>
                {availableAdherents.map(adherent => (
                  <SelectItem key={adherent.id} value={adherent.id.toString()}>
                    {adherent.nom} {adherent.prenom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select 
              value={selectedEcole} 
              onValueChange={(value) => {
                setSelectedEcole(value);
                fetchGroupesByEcole(value);
                setSelectedGroupe("");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="École" />
              </SelectTrigger>
              <SelectContent>
                {ecoles.map(ecole => (
                  <SelectItem key={ecole.id} value={ecole.id.toString()}>
                    {ecole.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select 
              value={selectedGroupe} 
              onValueChange={setSelectedGroupe}
              disabled={!selectedEcole}
            >
              <SelectTrigger>
                <SelectValue placeholder="Groupe" />
              </SelectTrigger>
              <SelectContent>
                {groupes.map(groupe => (
                  <SelectItem key={groupe.id} value={groupe.id.toString()}>
                    {groupe.nom}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={addAdherent} className="w-full" disabled={!selectedAdherent || !selectedEcole || !selectedGroupe}>
            <Plus className="h-4 w-4 mr-2" />
            Ajouter à la liste
          </Button>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Annuler
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? "Mise à jour..." : "Mettre à jour"}
        </Button>
      </div>
    </div>
  );
};

export default EditAdherentsModal;