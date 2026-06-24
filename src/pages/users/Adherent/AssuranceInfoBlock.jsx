// AssuranceInfoBlock.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Edit, Save, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const AssuranceInfoBlock = ({ adherentId, isEditing }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');

  const [assurances, setAssurances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentAssurance, setCurrentAssurance] = useState({
    id: null,
    montant: '',
    date_debut: '',
    date_expiration: '',
    date_encasement: '',
    remarque: '',
    type_paiement_verse: 'espece',
    banque: '',
    numero_compte: '',
    details_paiement: ''
  });

  // Fonction pour calculer la date d'expiration (1 an - 1 jour à partir de la date de début)
  const calculateExpirationDate = (startDate) => {
    if (!startDate) return '';
    
    const date = new Date(startDate);
    // Ajouter 1 an
    date.setFullYear(date.getFullYear() + 1);
    // Retirer 1 jour
    date.setDate(date.getDate() - 1);
    
    return date.toISOString().split('T')[0];
  };

  // Fonction pour gérer le changement de date de début
  const handleDateDebutChange = (e) => {
    const startDate = e.target.value;
    const expirationDate = calculateExpirationDate(startDate);
    
    setCurrentAssurance(prev => ({
      ...prev,
      date_debut: startDate,
      date_expiration: expirationDate
    }));
  };

  // Charger les assurances de l'adhérent
  useEffect(() => {
    fetchAssurances();
  }, [adherentId]);

  const fetchAssurances = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/assurances/adherent/${adherentId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setAssurances(response.data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des assurances:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (assurance = null) => {
    if (assurance) {
      setCurrentAssurance({
        id: assurance.id,
        montant: assurance.montant || '',
        date_debut: assurance.date_debut ? assurance.date_debut.split('T')[0] : '',
        date_expiration: assurance.date_expiration ? assurance.date_expiration.split('T')[0] : '',
        date_encasement: toDateTimeLocal(assurance.date_encasement),
        remarque: assurance.remarque || '',
        type_paiement_verse: assurance.type_paiement_verse || 'espece',
        banque: assurance.banque || '',
        numero_compte: assurance.numero_compte || '',
        details_paiement: assurance.details_paiement || ''
      });
      setIsEditMode(true);
    } else {
      setCurrentAssurance({
        id: null,
        montant: '',
        date_debut: '',
        date_expiration: '',
        // default encashment = now + 1 hour
        date_encasement: toDateTimeLocal(new Date(Date.now() + 60 * 60 * 1000).toISOString()),
        remarque: '',
        type_paiement_verse: 'espece',
        banque: '',
        numero_compte: '',
        details_paiement: ''
      });
      setIsEditMode(false);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentAssurance({
      id: null,
      montant: '',
      date_debut: '',
      date_expiration: '',
      date_encasement: '',
      remarque: '',
      type_paiement_verse: 'espece',
      banque: '',
      numero_compte: '',
      details_paiement: ''
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentAssurance(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setCurrentAssurance(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveAssurance = async () => {
    // Validation : la date d'expiration ne doit pas être antérieure à la date de début
    if (currentAssurance.date_debut && currentAssurance.date_expiration) {
      const startDate = new Date(currentAssurance.date_debut);
      const endDate = new Date(currentAssurance.date_expiration);
      
      if (endDate < startDate) {
        alert("La date d'expiration ne peut pas être antérieure à la date de début");
        return;
      }
    }

    try {
      // Déterminer la date d'encaissement à envoyer à l'API.
      // Si une date est fournie, l'utiliser; sinon pour une création
      // automatique, utiliser la date/heure actuelle.
      let dateEncasementApi = null;
      if (currentAssurance.date_encasement) {
        dateEncasementApi = formatDateTimeForAPI(currentAssurance.date_encasement);
      } else if (!isEditMode) {
        // use now +1h for API when creating new assurance
        dateEncasementApi = formatDateTimeForAPI(new Date(Date.now() + 60 * 60 * 1000).toISOString());
      }

      const dataToSend = {
        adherent_id: adherentId,
        montant: currentAssurance.montant,
        date_debut: currentAssurance.date_debut,
        date_expiration: currentAssurance.date_expiration,
        date_encasement: dateEncasementApi,
        remarque: currentAssurance.remarque,
        type_paiement_verse: currentAssurance.type_paiement_verse,
        banque: currentAssurance.banque,
        numero_compte: currentAssurance.numero_compte,
        details_paiement: currentAssurance.details_paiement
      };

      if (isEditMode && currentAssurance.id) {
        await axios.put(`${API_BASE_URL}/assurances/${currentAssurance.id}`, dataToSend, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API_BASE_URL}/assurances`, dataToSend, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }

      fetchAssurances();
      handleCloseModal();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      alert("Erreur lors de la sauvegarde de l'assurance");
    }
  };

  // Convert HTML datetime-local value or ISO string to 'YYYY-MM-DD HH:MM:SS'
  const formatDateTimeForAPI = (value) => {
    try {
      if (!value) return null;
      if (value.includes('T')) {
        const [datePart, timePart] = value.split('T');
        const time = timePart.length === 5 ? `${timePart}:00` : timePart.split('.')[0];
        return `${datePart} ${time}`;
      }
      const d = new Date(value);
      if (isNaN(d.getTime())) return null;
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    } catch (err) {
      return null;
    }
  };

  // Convert DB datetime 'YYYY-MM-DD HH:MM:SS' or ISO to input value 'YYYY-MM-DDTHH:MM'
  const toDateTimeLocal = (value) => {
    if (!value) return '';
    try {
      // If value contains space between date and time, replace with T
      let v = value;
      if (v.includes(' ')) v = v.replace(' ', 'T');
      // Remove seconds and milliseconds if present
      if (v.includes(':')) {
        const parts = v.split('T');
        const timePart = parts[1].split(':');
        const hh = timePart[0] || '00';
        const mm = timePart[1] || '00';
        return `${parts[0]}T${hh}:${mm}`;
      }
      return v;
    } catch (err) {
      return '';
    }
  };

  const handleDeleteAssurance = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette assurance ?")) {
      try {
        await axios.delete(`${API_BASE_URL}/assurances/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchAssurances();
      } catch (error) {
        console.error("Erreur lors de la suppression:", error);
        alert("Erreur lors de la suppression");
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'Non renseignée';

    const normalizedValue = dateString.includes('T')
      ? dateString
      : dateString.replace(' ', 'T');

    const parsedDate = new Date(normalizedValue);
    if (isNaN(parsedDate.getTime())) {
      return dateString;
    }

    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(parsedDate.getDate())}/${pad(parsedDate.getMonth() + 1)}/${parsedDate.getFullYear()} ${pad(parsedDate.getHours())}:${pad(parsedDate.getMinutes())}`;
  };

  if (loading) {
    return <div className="text-center py-4">Chargement des assurances...</div>;
  }

  return (
    <div className="assurance-block border rounded-lg p-4 bg-gray-50">
      <div className="flex flex-col items-center mb-4 text-center">
        <h3 className="text-lg font-semibold" style={{color: "#000"}}>Gestion des Assurances</h3>
        <Button
          onClick={() => handleOpenModal()}
          size="sm"
          className="mt-3"
          style={{ backgroundColor: '#D9D932', color: '#000', border: '1px solid #D9D932' }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Ajouter une assurance
        </Button>
      </div>

      {assurances.length === 0 ? (
        <p className="text-gray-500 text-center py-4" style={{color: "#000"}}>Aucune assurance enregistrée</p>
      ) : (
        <div className="space-y-3">
          {assurances.map((assurance) => (
            <div key={assurance.id} className="border rounded-lg p-3 bg-white">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-medium">Montant:</span> {assurance.montant} TND
                    </div>
                    <div>
                      <span className="font-medium">Date début:</span> {formatDate(assurance.date_debut)}
                    </div>
                    <div>
                      <span className="font-medium">Date expiration:</span> {formatDate(assurance.date_expiration)}
                    </div>
                    <div>
                      <span className="font-medium">Date encaissement:</span> {formatDateTime(assurance.date_encasement)}
                    </div>
                    <div>
                      <span className="font-medium">Mode paiement:</span> {assurance.type_paiement_verse || 'Non spécifié'}
                    </div>
                    {assurance.banque && (
                      <div className="col-span-2">
                        <span className="font-medium">Banque:</span> {assurance.banque}
                      </div>
                    )}
                    {assurance.numero_compte && (
                      <div className="col-span-2">
                        <span className="font-medium">N° compte:</span> {assurance.numero_compte}
                      </div>
                    )}
                    {assurance.remarque && (
                      <div className="col-span-2">
                        <span className="font-medium">Remarque:</span> {assurance.remarque}
                      </div>
                    )}
                    {assurance.details_paiement && (
                      <div className="col-span-2">
                        <span className="font-medium">Détails paiement:</span> {assurance.details_paiement}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    onClick={() => handleOpenModal(assurance)}
                    size="sm"
                    variant="outline"
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => handleDeleteAssurance(assurance.id)}
                    size="sm"
                    variant="outline"
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal d'ajout/modification d'assurance */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent className="sm:max-w-md" style={{height: '600px' , overflow: 'auto'}}>
          <DialogHeader>
            <DialogTitle style={{color: "#000"}}>
              {isEditMode ? "Modifier l'assurance" : "Ajouter une assurance"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="montant">Montant (TND) *</Label>
              <Input
                id="montant"
                name="montant"
                type="number"
                step="0.01"
                value={currentAssurance.montant}
                onChange={handleInputChange}
                required
              />
            </div>

            <div>
              <Label htmlFor="date_debut">Date de début</Label>
              <Input
                id="date_debut"
                name="date_debut"
                type="date"
                value={currentAssurance.date_debut}
                onChange={handleDateDebutChange}
              />
              <p className="text-xs text-gray-500 mt-1">
                La date d'expiration sera automatiquement calculée (1 an - 1 jour)
              </p>
            </div>

            <div>
              <Label htmlFor="date_expiration">Date d'expiration</Label>
              <Input
                id="date_expiration"
                name="date_expiration"
                type="date"
                value={currentAssurance.date_expiration}
                onChange={handleInputChange}
                className="bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">
                {currentAssurance.date_debut && (
                  <span>Expiration: {formatDate(currentAssurance.date_expiration)}</span>
                )}
              </p>
            </div>

            <div>
              <Label htmlFor="date_encasement">Date d'encaissement</Label>
              <Input
                id="date_encasement"
                name="date_encasement"
                type="datetime-local"
                value={currentAssurance.date_encasement}
                onChange={handleInputChange}
              />
              <p className="text-xs text-gray-500 mt-1">Saisir la date et l'heure d'encaissement</p>
            </div>

            <div>
              <Label htmlFor="type_paiement_verse">Mode de paiement</Label>
              <Select
                value={currentAssurance.type_paiement_verse}
                onValueChange={(value) => handleSelectChange('type_paiement_verse', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="espece">Espèce</SelectItem>
                  <SelectItem value="chèque">Chèque</SelectItem>
                  <SelectItem value="virement">Virement</SelectItem>
                  <SelectItem value="carte">Carte</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="banque">Banque</Label>
              <Input
                id="banque"
                name="banque"
                value={currentAssurance.banque}
                onChange={handleInputChange}
                placeholder="Nom de la banque"
              />
            </div>

            <div>
              <Label htmlFor="numero_compte">Numéro de compte</Label>
              <Input
                id="numero_compte"
                name="numero_compte"
                value={currentAssurance.numero_compte}
                onChange={handleInputChange}
                placeholder="Numéro de compte"
              />
            </div>

            <div>
              <Label htmlFor="details_paiement">Détails du paiement</Label>
              <Textarea
                id="details_paiement"
                name="details_paiement"
                value={currentAssurance.details_paiement}
                onChange={handleInputChange}
                placeholder="Informations complémentaires sur le paiement..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="remarque">Remarque</Label>
              <Textarea
                id="remarque"
                name="remarque"
                value={currentAssurance.remarque}
                onChange={handleInputChange}
                placeholder="Remarques..."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseModal}>
              <X className="w-4 h-4 mr-2" />
              Annuler
            </Button>
            <Button style={{color: "#000"}}  onClick={handleSaveAssurance} className="bg-green-600 hover:bg-green-700">
              <Save className="w-4 h-4 mr-2" />
              {isEditMode ? "Enregistrer" : "Ajouter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AssuranceInfoBlock;