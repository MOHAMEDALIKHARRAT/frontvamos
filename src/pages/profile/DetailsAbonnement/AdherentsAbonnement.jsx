import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Plus, Users, Trash2, Edit, AlertCircle, Search, Printer } from "lucide-react";

const AdherentsAbonnement = ({
  abonnement,
  abonnementDetails,
  ecoles,
  adherents,
  packCategories,
  onRefresh,
  loading,
  nombreAdherentMax
}) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const isAutorised = localStorage.getItem('userRole') === 'admin' || localStorage.getItem('userRole') === 'recepcioniste';
  const [isAddAdherentModalOpen, setIsAddAdherentModalOpen] = useState(false);
  const [isEditAdherentsModalOpen, setIsEditAdherentsModalOpen] = useState(false);
  const [selectedEcole, setSelectedEcole] = useState("");
  const [selectedGroupe, setSelectedGroupe] = useState("");
  const [selectedAdherent, setSelectedAdherent] = useState("");
  const [groupes, setGroupes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchAdherentTerm, setSearchAdherentTerm] = useState("");
  const [showAdherentDropdown, setShowAdherentDropdown] = useState(false);

  // Charger les groupes d'une école
  const fetchGroupesByEcole = async (ecoleId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/groupes/ecole/${ecoleId}`, {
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

  // Obtenir le nombre d'adhérents uniques
  const getUniqueAdherentsCount = () => {
    if (!abonnementDetails?.adherents) return 0;

    const uniqueAdherentIds = new Set(
      abonnementDetails.adherents.map(adherent => adherent.adherent_id)
    );
    return uniqueAdherentIds.size;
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

  // Obtenir la liste complète des adhérents (avec doublons)
  const getAllAdherents = () => {
    return abonnementDetails?.adherents || [];
  };

  // Vérifier si un adhérent est déjà dans l'abonnement
  const isAdherentInAbonnement = (adherentId) => {
    return abonnementDetails?.adherents?.some(adherent => adherent.adherent_id === adherentId);
  };

  // Filtrer les adhérents disponibles
  const availableAdherents = useMemo(() => {
    return adherents.filter(adherent =>
      !isAdherentInAbonnement(adherent.id)
    );
  }, [adherents, abonnementDetails?.adherents]);

  // Filtrer les adhérents basé sur la recherche
  const filteredAdherents = useMemo(() => {
    const allAdherents = getAllAdherents();

    if (!searchTerm.trim()) {
      return allAdherents;
    }

    const searchLower = searchTerm.toLowerCase();
    return allAdherents.filter(adherent =>
      adherent.nom?.toLowerCase().includes(searchLower) ||
      adherent.prenom?.toLowerCase().includes(searchLower) ||
      adherent.email?.toLowerCase().includes(searchLower) ||
      adherent.phone?.toLowerCase().includes(searchLower) ||
      adherent.ecole_nom?.toLowerCase().includes(searchLower) ||
      adherent.groupe_nom?.toLowerCase().includes(searchLower)
    );
  }, [abonnementDetails?.adherents, searchTerm]);

  // Filtrer les adhérents disponibles pour l'ajout
  const filteredAvailableAdherents = useMemo(() => {
    if (!searchAdherentTerm.trim()) {
      return availableAdherents;
    }

    const searchLower = searchAdherentTerm.toLowerCase();
    return availableAdherents.filter(adherent =>
      adherent.nom?.toLowerCase().includes(searchLower) ||
      adherent.prenom?.toLowerCase().includes(searchLower) ||
      adherent.email?.toLowerCase().includes(searchLower) ||
      adherent.phone?.toLowerCase().includes(searchLower)
    );
  }, [availableAdherents, searchAdherentTerm]);

  const handleSelectAdherent = (adherent) => {
    setSelectedAdherent(adherent.id.toString());
    setSearchAdherentTerm(`${adherent.nom} ${adherent.prenom}`);
    setShowAdherentDropdown(false);
  };

  // Ajouter un adhérent à l'abonnement
  const addAdherentToAbonnement = async (adherentId, ecoleId, groupeId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/abnms/${abonnement.id}/adherents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          adherent_id: adherentId,
          ecole_id: ecoleId,
          groupe_id: groupeId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message);
      }
    } catch (error) {
      console.error("Erreur lors de l'ajout de l'adhérent:", error);
      throw error;
    }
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

  // Ajouter un adhérent manuellement
  const handleAddAdherent = async () => {
    if (!selectedAdherent || !selectedEcole || !selectedGroupe) {
      alert("Veuillez sélectionner un adhérent, une école et un groupe");
      return;
    }

    const currentPackCategory = packCategories.find(pack =>
      pack.id === parseInt(abonnementDetails?.abonnement?.pack_categorie_id || "")
    );
    const currentAdherentsCount = getUniqueAdherentsCount();

    if (currentPackCategory && currentAdherentsCount >= nombreAdherentMax) {
      alert(`Ce pack est limité à ${nombreAdherentMax} adhérent(s). Vous ne pouvez pas ajouter plus d'adhérents.`);
      return;
    }

    try {
      await addAdherentToAbonnement(
        parseInt(selectedAdherent),
        parseInt(selectedEcole),
        parseInt(selectedGroupe)
      );

      onRefresh();
      setIsAddAdherentModalOpen(false);
      resetForm();
      alert("Adhérent ajouté avec succès");
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  // Supprimer un adhérent de l'abonnement
  const handleRemoveAdherent = async (adherentId) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet adhérent de l'abonnement ?")) {
      return;
    }

    try {
      await removeAdherentFromAbonnement(adherentId);
      onRefresh();
      alert("Adhérent supprimé avec succès");
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  // Mettre à jour tous les adhérents
  const handleUpdateAdherents = async (newAdherents) => {
    const currentPackCategory = packCategories.find(pack =>
      pack.id === parseInt(abonnementDetails?.abonnement?.pack_categorie_id || "")
    );

    if (currentPackCategory && newAdherents.length > currentPackCategory.nombre_de_personne) {
      alert(`Ce pack est limité à ${currentPackCategory.nombre_de_personne} adhérent(s). Vous ne pouvez pas avoir plus d'adhérents.`);
      return;
    }

    try {
      const adherentsToSend = newAdherents.map(adherent => ({
        adherent_id: adherent.adherent_id,
        ecole_id: adherent.ecole_id,
        groupe_id: adherent.groupe_id
      }));

      const response = await fetch(`${API_BASE_URL}/abnmts/abnms/${abonnement.id}/adherents`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          adherents: adherentsToSend,
        }),
      });

      if (response.ok) {
        onRefresh();
        setIsEditAdherentsModalOpen(false);
        alert("Adhérents mis à jour avec succès");
      } else {
        const errorData = await response.json();
        alert(`Erreur: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Erreur lors de la mise à jour des adhérents:", error);
      alert("Erreur lors de la mise à jour des adhérents");
    }
  };

  const resetForm = () => {
    setSelectedEcole("");
    setSelectedGroupe("");
    setSelectedAdherent("");
    setGroupes([]);
    setSearchAdherentTerm("");
    setShowAdherentDropdown(false);
  };

  // Obtenir la catégorie de pack actuelle
  const currentPackCategory = packCategories.find(pack =>
    pack.id === parseInt(abonnementDetails?.abonnement?.pack_categorie_id || "")
  );

  // Vérifier si on peut ajouter plus d'adhérents
  const canAddMoreAdherents = currentPackCategory &&
    getUniqueAdherentsCount() < nombreAdherentMax;

  // Imprimer la liste des adhérents
  const handlePrint = () => {
    const allAdherents = getAllAdherents();
    const printWindow = window.open('', '_blank');

    printWindow.document.write(`
      <html>
        <head>
          <title>Liste des Adhérents</title>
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

            .info-summary {
              margin-bottom: 30px;
              font-size: 14px;
              font-weight: 600;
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
            <h1 class="main-title">Liste des Adhérents</h1>
            <p class="subtitle">DOCUMENT OFFICIEL • VAMOS</p>
          </div>

          <div class="info-summary">
            Nombre total d'adhérents : ${allAdherents.length}
          </div>

          <table>
            <thead>
              <tr>
                <th>Nom & Prénom</th>
                <th>Email / Téléphone</th>
                <th>École / Groupe</th>
                <th>Rôle</th>
              </tr>
            </thead>
            <tbody>
              ${allAdherents.map((adherent, idx) => `
                <tr>
                  <td style="font-weight: 700;">${(adherent.nom || '').toUpperCase()} ${(adherent.prenom || '').toUpperCase()}</td>
                  <td>${adherent.email || '-'}<br>${adherent.phone || '-'}</td>
                  <td>${adherent.ecole_nom || '-'}<br>${adherent.groupe_nom || '-'}</td>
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

    printWindow.document.close();
    printWindow.document.title = " ";
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 500);
  };

  // Fonction pour ouvrir le profil dans un nouvel onglet
  const openProfileInNewTab = (adherentId) => {
    const url = `/profile/${adherentId}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card style={{
      border: '3px solid #000',
      background: '#ffffffff'
    }}>
      <CardHeader style={{
        background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.8) 100%)',
        borderBottom: '3px solid #000'
      }}>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2" style={{ color: '#ffffffff' }}>
            <Users className="h-5 w-5" />
            Adhérents de l'Abonnement
            {currentPackCategory && (
              <span className="text-sm font-normal" style={{ color: 'rgba(217, 217, 50, 0.8)' }}>
                ({getUniqueAdherentsCount()}/{currentPackCategory.nombre_de_personne})
              </span>
            )}
            <Button
              size="sm"
              onClick={() => window.open('http://localhost:8080/utilisateurs/adherents/add', '_blank')}
              style={{
                background: '#000',
                color: '#fff',
                border: '1px solid #d4af37',
                fontWeight: '600',
                marginLeft: '10px',
                height: '28px'
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              Ajouter un adhérent
            </Button>
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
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
            <div className="text-sm" style={{ color: 'rgba(217, 217, 50, 0.8)' }}>
              {getAllAdherents().length} ligne(s) d'adhérent(s)
            </div>

            {canAddMoreAdherents && (
              <Dialog open={isAddAdherentModalOpen} onOpenChange={setIsAddAdherentModalOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" style={{
                    background: '#000',
                    color: '#ffffffff',
                    border: '2px solid #ffffffff'
                  }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter
                  </Button>
                </DialogTrigger>
                <DialogContent style={{
                  background: '#ffffffff',
                  border: '3px solid #000'
                }}>
                  <DialogHeader>
                    <DialogTitle style={{ color: '#000' }}>Ajouter un adhérent à l'abonnement</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block" style={{ color: '#000' }}>Adhérent</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: '#000' }} />
                        <Input
                          placeholder="Rechercher / sélectionner un adhérent..."
                          value={searchAdherentTerm}
                          onChange={(e) => { setSearchAdherentTerm(e.target.value); setSelectedAdherent(''); setShowAdherentDropdown(true); }}
                          onFocus={() => setShowAdherentDropdown(true)}
                          className="pl-10 pr-4"
                          style={{
                            background: '#fff',
                            border: '2px solid #000',
                            color: '#000'
                          }}
                        />

                        {showAdherentDropdown && (
                          <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-auto" style={{ zIndex: 60, background: '#fff', border: '2px solid #000', borderRadius: '6px' }}>
                            {filteredAvailableAdherents.length === 0 ? (
                              <div className="p-2 text-center" style={{ color: '#666' }}>
                                {searchAdherentTerm ? "Aucun adhérent trouvé" : "Aucun adhérent disponible"}
                              </div>
                            ) : (
                              filteredAvailableAdherents.map(adherent => (
                                <div key={adherent.id} onMouseDown={() => handleSelectAdherent(adherent)} className="p-3 hover:bg-gray-100 cursor-pointer" style={{ borderBottom: '1px solid #eee' }}>
                                  <div className="flex flex-col">
                                    <span className="font-medium" style={{ color: '#000' }}>{adherent.nom} {adherent.prenom}</span>
                                    <span className="text-xs" style={{ color: '#666' }}>{adherent.email} - {adherent.phone}</span>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                      {searchAdherentTerm && (
                        <div className="mt-1 text-sm" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                          {filteredAvailableAdherents.length} adhérent(s) trouvé(s)
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-medium" style={{ color: '#000' }}>École</label>
                      <Select
                        value={selectedEcole}
                        onValueChange={(value) => {
                          setSelectedEcole(value);
                          fetchGroupesByEcole(value);
                          setSelectedGroupe("");
                        }}
                      >
                        <SelectTrigger style={{
                          background: '#fff',
                          border: '2px solid #000',
                          color: '#000'
                        }}>
                          <SelectValue placeholder="Sélectionner une école" />
                        </SelectTrigger>
                        <SelectContent style={{
                          background: '#fff',
                          border: '2px solid #000'
                        }}>
                          {ecoles.map(ecole => (
                            <SelectItem key={ecole.id} value={ecole.id.toString()}>
                              {ecole.nom}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium" style={{ color: '#000' }}>Groupe</label>
                      <Select
                        value={selectedGroupe}
                        onValueChange={setSelectedGroupe}
                        disabled={!selectedEcole}
                      >
                        <SelectTrigger style={{
                          background: '#fff',
                          border: '2px solid #000',
                          color: '#000'
                        }}>
                          <SelectValue placeholder="Sélectionner un groupe" />
                        </SelectTrigger>
                        <SelectContent style={{
                          background: '#fff',
                          border: '2px solid #000'
                        }}>
                          {groupes.map(groupe => (
                            <SelectItem key={groupe.id} value={groupe.id.toString()}>
                              {groupe.nom} - {groupe.description}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsAddAdherentModalOpen(false);
                          resetForm();
                        }}
                        style={{
                          background: '#ffffffff',
                          color: '#000',
                          border: '2px solid #000'
                        }}
                      >
                        Annuler
                      </Button>
                      <Button
                        onClick={handleAddAdherent}
                        disabled={loading || !selectedAdherent || !selectedEcole || !selectedGroupe}
                        style={{
                          background: '#000',
                          color: '#ffffffff',
                          border: '2px solid #ffffffff'
                        }}
                      >
                        {loading ? "Ajout..." : "Ajouter"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}

            {/* <Dialog open={isEditAdherentsModalOpen} onOpenChange={setIsEditAdherentsModalOpen}>
              {isAutorised && ( 
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" style={{ 
                  background: '#ffffffff',
                  color: '#000',
                  border: '2px solid #000'
                }}>
                  <Edit className="h-4 w-4 mr-2" />
                  Modifier tous
                </Button>
              </DialogTrigger>
              )}
              <DialogContent className="max-w-2xl" style={{ 
                background: '#ffffffff',
                border: '3px solid #000'
              }}>
                <DialogHeader>
                  <DialogTitle style={{ color: '#000' }}>Modifier tous les adhérents</DialogTitle>
                </DialogHeader>
                <EditAdherentsModal 
                  abonnementDetails={abonnementDetails}
                  adherents={adherents}
                  ecoles={ecoles}
                  packCategory={currentPackCategory}
                  onUpdate={handleUpdateAdherents}
                  onClose={() => setIsEditAdherentsModalOpen(false)}
                  loading={loading}
                />
              </DialogContent>
            </Dialog> */}
          </div>
        </div>
      </CardHeader>
      <CardContent style={{ background: '#ffffffff' }}>
        {currentPackCategory && !canAddMoreAdherents && (
          <div className="mb-4 p-3 rounded-md" style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid #000'
          }}>
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4" style={{ color: '#ffffffff' }} />
              <span style={{ color: '#ffffffff' }}>
                Limite du pack atteinte ({getUniqueAdherentsCount()}/{nombreAdherentMax} adhérents)
              </span>
            </div>
          </div>
        )}

        {/* Barre de recherche pour les adhérents existants */}
        <div className="mb-4 relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4" style={{ color: '#000' }} />
            <Input
              placeholder="Rechercher un adhérent par nom, prénom, email, téléphone, école ou groupe..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4"
              style={{
                background: '#fff',
                border: '2px solid #000',
                color: '#000'
              }}
            />
          </div>
          {searchTerm && (
            <div className="mt-2 text-sm" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>
              {filteredAdherents.length} résultat(s) trouvé(s)
            </div>
          )}
        </div>

        <div className="overflow-auto rounded-md border" style={{
          border: '2px solid #000'
        }}>
          <Table>
            <TableHeader style={{
              background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.8) 100%)'
            }}>
              <TableRow>
                <TableHead style={{ color: '#ffffffff' }}>Nom</TableHead>
                <TableHead style={{ color: '#ffffffff' }}>Prénom</TableHead>
                <TableHead style={{ color: '#ffffffff' }}>Email</TableHead>
                <TableHead style={{ color: '#ffffffff' }}>Téléphone</TableHead>
                <TableHead style={{ color: '#ffffffff' }}>École</TableHead>
                <TableHead style={{ color: '#ffffffff' }}>Groupe</TableHead>
                {isAutorised && <TableHead style={{ color: '#ffffffff' }}>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody style={{ background: '#ffffffff' }}>
              {!filteredAdherents.length ? (
                <TableRow style={{ background: '#ffffffff' }}>
                  <TableCell colSpan={7} className="text-center py-8" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>
                    {searchTerm ? "Aucun adhérent trouvé pour votre recherche" : "Aucun adhérent dans cet abonnement"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredAdherents.map((adherent, index) => (
                  <TableRow 
                    key={`${adherent.adherent_id}-${adherent.group_id || 'no-group'}-${adherent.cours_id || 'no-cours'}-${index}`} 
                    style={{
                      background: index % 2 === 0 ? '#ffffffff' : 'rgba(0, 0, 0, 0.1)',
                      borderBottom: '1px solid rgba(0, 0, 0, 0.2)',
                      cursor: 'pointer'
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      openProfileInNewTab(adherent.adherent_id);
                    }}
                  >
                    <TableCell className="font-medium" style={{ color: '#000' }}>
                      {adherent.nom}
                    </TableCell>
                    <TableCell style={{ color: '#000' }}>{adherent.prenom}</TableCell>
                    <TableCell style={{ color: '#000' }}>{adherent.email}</TableCell>
                    <TableCell style={{ color: '#000' }}>{adherent.phone}</TableCell>
                    <TableCell style={{ color: '#000' }}>{adherent.ecole_nom}</TableCell>
                    <TableCell style={{ color: '#000' }}>{adherent.groupe_nom}</TableCell>
                    {isAutorised && (
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemoveAdherent(adherent.adherent_id)}
                          style={{
                            background: '#ff4444',
                            color: '#fff',
                            border: '2px solid #000'
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdherentsAbonnement;