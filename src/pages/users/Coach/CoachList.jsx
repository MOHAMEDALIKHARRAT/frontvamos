import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate, Link } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import CoachFiche from "./CoachFiche";
import CoachPaymentHistory from "./CoachPaymentHistory";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { History, Edit, Plus, Trash, Printer, User, Calendar, X, Download, MoreHorizontal, Eye } from "lucide-react";

const CoachList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [coaches, setCoaches] = useState([]);
  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [selectedCoachForHistory, setSelectedCoachForHistory] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const navigate = useNavigate();

  // Définir l'URL de l'API
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');

  useEffect(() => {
    const fetchCoaches = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/coaches`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setCoaches(res.data);
      } catch (err) {
        console.error("Erreur lors du chargement des coachs :", err);
      }
    };

    fetchCoaches();
  }, []);


  const filteredCoaches = coaches.filter((coach) => {
    const fullName = `${coach.nom || ''} ${coach.prenom || ''}`.toLowerCase();
    const email = coach.email ? coach.email.toLowerCase() : '';
    const phone = coach.phone ? coach.phone.toString() : '';

    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase()) ||
      phone.includes(searchTerm)
    );
  });

  const deleteCoach = async (id, email) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce coach ?")) {
      return;
    }

    try {
      // 1. D'abord supprimer le coach de la table coaches
      const response = await axios.delete(`${API_BASE_URL}/coaches/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        // 2. Si le coach a un email, supprimer aussi l'utilisateur de la table users
        if (email && email.trim() !== '') {
          try {
            // Appeler l'API pour supprimer l'utilisateur par email
            await axios.delete(`${API_BASE_URL}/users/delete-by-email`, {
              data: { email: email },
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
          } catch (userError) {
            // Si l'erreur est 404 (utilisateur non trouvé), c'est normal
            // Sinon, on affiche un warning mais on continue
            if (userError.response?.status !== 404) {
              console.warn("Note: L'utilisateur coach n'a pas été supprimé de la table users:", userError.message);
            }
          }
        }

        // 3. Mettre à jour l'état local
        setCoaches(coaches.filter(coach => coach.id !== id));
        alert("Coach supprimé avec succès");
      }
    } catch (err) {
      console.error("Erreur lors de la suppression du coach :", err);

      // Gestion d'erreur améliorée
      let errorMessage = "Erreur lors de la suppression du coach";

      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = "Coach non trouvé";
        } else if (err.response.status === 400) {
          errorMessage = "Données invalides";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      }

      alert(errorMessage);
    }
  };

  const handlePrintClick = (coach) => {
    setSelectedCoach(coach);
    setIsPrintDialogOpen(true);
  };

  const handleHistoryClick = (coach) => {
    setSelectedCoachForHistory(coach);
    setIsHistoryDialogOpen(true);
  };

  const handlePrint = () => {
    if (!selectedCoach) return;

    // Créer une fenêtre d'impression dédiée
    const printWindow = window.open('', '_blank');

    // Créer le contenu HTML pour l'impression
    const printContent = document.createElement('div');
    printContent.style.cssText = `
      position: fixed;
      left: -10000px;
      top: 0;
    `;
    document.body.appendChild(printContent);

    // Ajouter la fiche au contenu
    const ficheContainer = document.createElement('div');
    ficheContainer.id = 'print-container';
    printContent.appendChild(ficheContainer);

    // Rendre la fiche dans le conteneur
    const printRoot = document.createElement('div');
    printRoot.innerHTML = `
      <div id="print-root"></div>
    `;
    ficheContainer.appendChild(printRoot);

    // Ajouter le composant CoachFiche via un rendu temporaire
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fiche du coach - ${selectedCoach.nom} ${selectedCoach.prenom}</title>
        <style>
          @media print {
            @page {
              size: A4;
              margin: 0 !important;
            }
            body {
              margin: 15mm !important;
              padding: 0 !important;
            }
          }
          body {
            margin: 0;
            padding: 0;
            background: white;
            color: black;
            font-family: Arial, sans-serif;
          }
        </style>
      </head>
      <body>
        <div id="content"></div>
      </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(tempDiv.innerHTML);
    printWindow.document.title = " ";
    printWindow.document.close();

    // Ajouter le contenu de la fiche
    const contentDiv = printWindow.document.getElementById('content');
    const previewContent = document.getElementById(`preview-${selectedCoach.id}`);
    if (previewContent) {
      contentDiv.innerHTML = previewContent.innerHTML;
    }

    // Appliquer les styles d'impression
    const style = printWindow.document.createElement('style');
    style.textContent = `
      @media print {
        @page {
          size: A4;
          margin: 0 !important;
        }
        body {
          margin: 15mm !important;
          padding: 0 !important;
        }
      }
    `;
    printWindow.document.head.appendChild(style);

    // Attendre un peu puis imprimer
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      // Nettoyer après impression
      setTimeout(() => {
        printWindow.close();
        document.body.removeChild(printContent);
      }, 100);
    }, 500);

    setIsPrintDialogOpen(false);
  };

  const handleExportPDF = async () => {
    if (!selectedCoach) return;

    setIsGeneratingPDF(true);

    try {
      // Créer un élément temporaire pour le rendu
      const tempDiv = document.createElement('div');
      tempDiv.style.cssText = `
        position: fixed;
        left: -10000px;
        top: 0;
        width: 210mm;
        background: white;
      `;
      document.body.appendChild(tempDiv);

      // Ajouter la fiche au conteneur temporaire
      const previewContent = document.getElementById(`preview-${selectedCoach.id}`);
      if (previewContent) {
        tempDiv.innerHTML = previewContent.innerHTML;
      }

      // Attendre un peu pour le rendu
      await new Promise(resolve => setTimeout(resolve, 100));

      // Utiliser html2canvas pour capturer le contenu
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: 210 * 3.78,
        height: tempDiv.scrollHeight
      });

      // Nettoyer l'élément temporaire
      document.body.removeChild(tempDiv);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);

      // Télécharger le PDF
      pdf.save(`fiche-coach-${selectedCoach.nom}-${selectedCoach.prenom}.pdf`);

      setIsPrintDialogOpen(false);
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error);
      alert("Erreur lors de la génération du PDF. Veuillez réessayer.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non renseigné';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Fonction pour rediriger vers l'interface de présence
  const goToPresenceInterface = () => {
    navigate("/utilisateurs/coachs/presence");
  };

  const handleExportCSV = () => {
    // En-têtes CSV
    const headers = ["Nom", "Prénom", "Email", "Téléphone", "Type Salaire", "Taux", "Total Payé"];
    
    // Générer les lignes CSV
    const csvRows = filteredCoaches.map(coach => {
      const salaryType = coach.salary_type === 'hourly' ? 'Horaire' : coach.salary_type === 'commission' ? 'Commission' : coach.salary_type || 'Non défini';
      const rate = coach.salary_type === 'hourly' ? `${coach.hourly_rate || 0} DT` : coach.salary_type === 'commission' ? `${coach.commission_rate || 0}%` : '-';
      const totalPaid = coach.total_paye ? `${parseFloat(coach.total_paye).toFixed(3)} DT` : '0.000 DT';
      
      return [
        `"${(coach.nom || '').replace(/"/g, '""')}"`,
        `"${(coach.prenom || '').replace(/"/g, '""')}"`,
        `"${(coach.email || '').replace(/"/g, '""')}"`,
        `"${(coach.phone || '').replace(/"/g, '""')}"`,
        `"${salaryType.replace(/"/g, '""')}"`,
        `"${rate.replace(/"/g, '""')}"`,
        `"${totalPaid.replace(/"/g, '""')}"`
      ].join(",");
    });

    // Joindre les en-têtes et les lignes
    const csvContent = "\ufeff" + [headers.join(","), ...csvRows].join("\n");

    // Créer et déclencher le téléchargement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `liste_coachs_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#000" }}>Gestion des Coachs  </h1>
        <p className="text-muted-foreground">
          Gérez les entraîneurs du complexe sportif
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle style={{ color: "#000" }}>Coachs</CardTitle>
            <div className="flex items-center gap-2">
              {/* Bouton pour accéder à l'interface de présence */}
              <Button
                variant="outline"
                onClick={goToPresenceInterface}
                className="flex items-center gap-2"
              >
                <Calendar className="h-4 w-4" />
                Présence des Coachs
              </Button>

              <Button
                variant="outline"
                onClick={handleExportCSV}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Exporter CSV
              </Button>

              <Link to="/utilisateurs/coachs/add">
                <Button style={{ backgroundColor: '#D9D932', color: '#000' }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un coach
                </Button>
              </Link>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Input
                placeholder="Rechercher un coach..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          <div className="overflow-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px] h-[100px]">Photo</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Prénom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Total Payé</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCoaches.map((coach) => (
                  <TableRow key={coach.id}>
                    <TableCell>
                      <div
                         onClick={() => navigate(`/utilisateurs/coachs/profile/${coach.id}`)}
                        className="cursor-pointer"
                        title="Voir le profil du coach"
                      >
                        {coach.image ? (
                          <img
                            src={coach.image}
                            alt={`${coach.prenom} ${coach.nom}`}
                            className="h-20 w-20 rounded-full object-cover border border-gray-200 hover:border-yellow-400 hover:shadow-lg transition-all duration-200"
                          />
                        ) : (
                          <div className="h-15 w-15 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200 hover:border-yellow-400 hover:shadow-lg transition-all duration-200">
                            <User className="h-10 w-10" />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{coach.nom}</TableCell>
                    <TableCell>{coach.prenom}</TableCell>
                    <TableCell>{coach.email}</TableCell>
                    <TableCell>{coach.phone}</TableCell>
                    <TableCell>{coach.total_paye ? `${(Math.trunc(parseFloat(coach.total_paye) * 1000) / 1000).toFixed(3)} DT` : "0.000 DT"}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          title="Historique des paiements"
                          className="text-green-600 hover:text-green-800 hover:bg-green-50"
                          onClick={() => handleHistoryClick(coach)}
                        >
                          <History className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          title="Imprimer la fiche"
                          className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                          onClick={() => handlePrintClick(coach)}
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Link to={`/utilisateurs/coachs/edit/${coach.id}`}>
                          <Button variant="outline" size="icon" title="Modifier">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="icon"
                          title="Supprimer"
                          className="text-red-600 hover:text-red-800 hover:bg-red-50"
                          onClick={() => deleteCoach(coach.id, coach.email)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>

                    {/* Contenu caché pour l'aperçu et l'impression */}
                    <div
                      id={`preview-${coach.id}`}
                      style={{
                        position: 'absolute',
                        left: '-9999px',
                        top: '0',
                        width: '210mm',
                        background: 'white'
                      }}
                    >
                      <CoachFiche coach={coach} />
                    </div>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modal compacte pour impression */}
      <Dialog open={isPrintDialogOpen} onOpenChange={setIsPrintDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2">
                <Printer className="h-5 w-5" />
                Options d'impression - Fiche Coach
              </DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsPrintDialogOpen(false)}
                className="h-6 w-6"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="py-4">
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid #D9D932',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: selectedCoach?.image ? 'transparent' : '#f0f0f0',
                    flexShrink: 0
                  }}
                >
                  {selectedCoach?.image ? (
                    <img
                      src={selectedCoach.image}
                      alt={`${selectedCoach.nom} ${selectedCoach.prenom} `}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <User className="h-5 w-5" style={{ color: '#D9D932' }} />
                  )}
                </div>
                <div>
                  <p className="font-semibold">Coach {selectedCoach?.nom} {selectedCoach?.prenom}</p>
                  <p className="text-sm text-gray-600">{selectedCoach?.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-1 rounded-full"
                      style={{
                        backgroundColor: '#D9D932',
                        color: '#000',
                        fontWeight: '500'
                      }}>
                      ID: #{selectedCoach?.id?.toString().padStart(6, '0')}
                    </span>
                    <span className="text-xs text-gray-500">
                      {selectedCoach?.salary_type === 'hourly' ? 'Salaire horaire' : 'Commission'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-medium text-sm mb-2 text-gray-700">Aperçu rapide :</h3>
              <div className="text-xs text-gray-600 space-y-1">
                <div className="flex">
                  <span className="w-32 font-medium">Téléphone:</span>
                  <span>{selectedCoach?.phone || 'Non renseigné'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Type salaire:</span>
                  <span>
                    {selectedCoach?.salary_type === 'hourly' ? 'Horaire' :
                      selectedCoach?.salary_type === 'commission' ? 'Commission' :
                        selectedCoach?.salary_type || 'Non défini'}
                  </span>
                </div>
                {selectedCoach?.hourly_rate && (
                  <div className="flex">
                    <span className="w-32 font-medium">Taux horaire:</span>
                    <span>{selectedCoach.hourly_rate} TND</span>
                  </div>
                )}
                {selectedCoach?.commission_rate && (
                  <div className="flex">
                    <span className="w-32 font-medium">Commission:</span>
                    <span>{selectedCoach.commission_rate}%</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-3">
                <Printer className="h-5 w-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-800 font-medium mb-1">ℹ️ Fiche professionnelle</p>
                  <p className="text-xs text-yellow-700">
                    Cette fiche contient les informations professionnelles du coach, son contrat, et les conditions spécifiques.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex flex-col sm:flex-row gap-3">
            <Button
              variant="outline"
              onClick={() => setIsPrintDialogOpen(false)}
              style={{
                borderColor: '#D9D932',
                color: '#000'
              }}
              className="hover:bg-yellow-50 flex-1 sm:flex-none"
            >
              Annuler
            </Button>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button
                onClick={handleExportPDF}
                disabled={isGeneratingPDF}
                style={{
                  backgroundColor: '#000',
                  color: '#fff',
                  border: '1px solid #000'
                }}
                className="hover:bg-gray-800 flex-1 sm:flex-none min-w-[140px]"
              >
                {isGeneratingPDF ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Création PDF...</span>
                  </div>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger PDF
                  </>
                )}
              </Button>

              <Button
                onClick={handlePrint}
                style={{
                  backgroundColor: '#D9D932',
                  color: '#000',
                  border: '1px solid #D9D932'
                }}
                className="hover:bg-yellow-600 flex-1 sm:flex-none min-w-[140px]"
              >
                <Printer className="h-4 w-4 mr-2" />
                Imprimer
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <CoachPaymentHistory
        open={isHistoryDialogOpen}
        onClose={() => setIsHistoryDialogOpen(false)}
        coach={selectedCoachForHistory}
      />
    </div>
  );
};

export default CoachList;