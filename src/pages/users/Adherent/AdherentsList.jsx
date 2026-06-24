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
import { Edit, Plus, Trash, Printer, User, Download, X, QrCode, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import InscriptionFiche from "./InscriptionFiche";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const AdherentsList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [members, setMembers] = useState([]);
  const [isPrintDialogOpen, setIsPrintDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const navigate = useNavigate();

  // Dimensions des images
  const IMAGE_WIDTH = "80px";
  const IMAGE_HEIGHT = "80px";

  // Définir l'URL de l'API
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";
  const token = localStorage.getItem('authToken');

  const fetchMembers = async (pageToFetch = 1, isInitial = false) => {
    if (loading) return;
    setLoading(true);
    if (isInitial) setInitialLoading(true);

    try {
      const res = await axios.get(`${API_BASE_URL}/adherents`, {
        params: { page: pageToFetch, limit: 20 },
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const newMembers = res.data.data;
      const pagination = res.data.pagination;

      if (isInitial) {
        setMembers(newMembers);
      } else {
        setMembers(prev => [...prev, ...newMembers]);
      }

      setHasMore(pageToFetch < pagination.totalPages);
      setPage(pageToFetch);
    } catch (err) {
      console.error("Erreur lors du chargement des adhérents :", err);
    } finally {
      setLoading(false);
      if (isInitial) setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers(1, true);
  }, []);

  // Observer pour le scroll infini
  useEffect(() => {
    if (!hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchMembers(page + 1);
        }
      },
      { threshold: 0.1 }
    );

    const sentinel = document.getElementById('infinite-scroll-sentinel');
    if (sentinel) observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, loading, page]);

  const filteredMembers = members.filter((member) => {
    const fullName = `${member.nom || ''} ${member.prenom || ''}`.toLowerCase();
    const email = member.email ? member.email.toLowerCase() : '';
    const phone = member.phone ? member.phone.toString() : '';

    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      email.includes(searchTerm.toLowerCase()) ||
      phone.includes(searchTerm)
    );
  });

  const deleteMember = async (id, email) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet adhérent ?")) {
      return;
    }

    try {
      const response = await axios.delete(`${API_BASE_URL}/adherents/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 200) {
        if (email && email.trim() !== '') {
          try {
            await axios.delete(`${API_BASE_URL}/users/delete-by-email`, {
              data: { email: email },
              headers: {
                'Authorization': `Bearer ${token}`
              }
            });
          } catch (userError) {
            if (userError.response?.status !== 404) {
              console.warn("Note: L'utilisateur n'a pas été supprimé de la table users:", userError.message);
            }
          }
        }

        setMembers(members.filter((member) => member.id !== id));
        alert("Adhérent supprimé avec succès");
      }
    } catch (err) {
      console.error("Erreur lors de la suppression :", err);

      let errorMessage = "Erreur lors de la suppression de l'adhérent";

      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = "Adhérent non trouvé";
        } else if (err.response.status === 400) {
          errorMessage = "Données invalides";
        } else if (err.response.data?.message) {
          errorMessage = err.response.data.message;
        }
      }

      alert(errorMessage);
    }
  };

  const handlePrintClick = (member) => {
    setSelectedMember(member);
    setIsPrintDialogOpen(true);
  };

  const handlePrint = () => {
    if (!selectedMember) return;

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

    // Ajouter le composant InscriptionFiche via un rendu temporaire
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = `
      <!DOCTYPE html>
      <html>
      <head>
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
    const previewContent = document.getElementById(`preview-${selectedMember.id}`);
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
    if (!selectedMember) return;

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
      const previewContent = document.getElementById(`preview-${selectedMember.id}`);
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
      pdf.save(`fiche-${selectedMember.nom}-${selectedMember.prenom}.pdf`);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "#000" }}>Gestion des Adhérents</h1>
        <p className="text-muted-foreground">
          Liste complète des adhérents du club
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle style={{ color: "#000" }}>Adhérents</CardTitle>
            <Link to="/utilisateurs/adherents/add">
              <Button style={{ backgroundColor: '#D9D932', color: '#000' }}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter un adhérent
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Input
                placeholder="Rechercher un adhérent..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          <div
            className="overflow-auto rounded-md border"
            style={{ height: '70vh' }}
          >
            <Table stickyHeader>
              <TableHeader>
                <TableRow>
                  <TableHead style={{ width: IMAGE_WIDTH }}>Photo</TableHead>
                  <TableHead>Favori</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Prénom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead style={{ textAlign: "right" }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-20">
                      <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
                        <p className="text-muted-foreground font-medium">Chargement des adhérents...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredMembers.map((member) => (
                  <TableRow key={member.id}>
                    <TableCell
                      onClick={() => navigate(`/profile/${member.id}`)}
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      <div
                        style={{
                          width: IMAGE_WIDTH,
                          height: IMAGE_HEIGHT,
                          borderRadius: '50%',
                          overflow: 'hidden',
                          border: '2px solid #D9D932',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: member.image ? 'transparent' : '#f0f0f0',
                          margin: '0 auto'
                        }}
                      >
                        {member.image ? (
                          <img
                            src={member.image}
                            alt={`${member.nom} ${member.prenom}`}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover'
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.parentElement.innerHTML = `
                                <div style="
                                  display: flex;
                                  align-items: center;
                                  justify-content: center;
                                  width: 100%;
                                  height: 100%;
                                ">
                                  <User className="h-6 w-6" style="color: #D9D932;" />
                                </div>
                              `;
                            }}
                          />
                        ) : (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '100%',
                            height: '100%'
                          }}>
                            <User className="h-6 w-6" style={{ color: '#D9D932' }} />
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="cursor-pointer hover:bg-gray-50">
                      {member.favorie === 1 || member.favorie === true ? (
                        <Star className="h-5 w-5" style={{ color: '#FFD700', fill: '#FFD700' }} />
                      ) : (
                        <Star className="h-5 w-5" style={{ color: '#D3D3D3' }} />
                      )}
                    </TableCell>
                    <TableCell
                      className="font-medium cursor-pointer hover:bg-gray-50"
                    >
                      {member.nom || 'Non renseigné'}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      {member.prenom || 'Non renseigné'}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      {member.email || 'Non renseigné'}
                    </TableCell>
                    <TableCell
                      className="cursor-pointer hover:bg-gray-50"
                    >
                      {member.phone || 'Non renseigné'}
                    </TableCell>
                    <TableCell style={{ textAlign: "right" }}>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          title="Imprimer la fiche"
                          className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                          onClick={() => handlePrintClick(member)}
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Link to={`/utilisateurs/adherents/edit/${member.id}`}>
                          <Button variant="outline" size="icon" title="Modifier">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="icon"
                          title="Supprimer"
                          className="text-red-600 hover:text-red-800 hover:bg-red-50"
                          onClick={() => deleteMember(member.id, member.email)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>

                    {/* Contenu caché pour l'aperçu et l'impression */}
                    <div
                      id={`preview-${member.id}`}
                      style={{
                        position: 'absolute',
                        left: '-9999px',
                        top: '0',
                        width: '210mm',
                        background: 'white'
                      }}
                    >
                      <InscriptionFiche adherent={member} />
                    </div>
                  </TableRow>
                ))}
                {!hasMore && members.length > 0 && !searchTerm && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4 text-muted-foreground text-sm italic">
                      Fin de la liste
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {hasMore && (
              <div
                id="infinite-scroll-sentinel"
                className="w-full flex justify-center py-4 border-t"
              >
                {loading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                    Chargement...
                  </div>
                ) : (
                  <div className="h-1" />
                )}
              </div>
            )}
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
                Options d'impression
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
                    backgroundColor: selectedMember?.image ? 'transparent' : '#f0f0f0',
                    flexShrink: 0
                  }}
                >
                  {selectedMember?.image ? (
                    <img
                      src={selectedMember.image}
                      alt={`${selectedMember.nom} ${selectedMember.prenom}`}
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
                  <p className="font-semibold">{selectedMember?.nom} {selectedMember?.prenom}</p>
                  <p className="text-sm text-gray-600">{selectedMember?.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {/* ID Badge removed at user request */}
                    <span className="text-xs text-gray-500">
                      Membre depuis {selectedMember ? formatDate(selectedMember.created_at) : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="font-medium text-sm mb-2 text-gray-700">Aperçu rapide :</h3>
              <div className="text-xs text-gray-600 space-y-1">
                <div className="flex">
                  <span className="w-32 font-medium">Nom complet:</span>
                  <span>{selectedMember?.nom} {selectedMember?.prenom}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Téléphone:</span>
                  <span>{selectedMember?.phone || 'Non renseigné'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Date naissance:</span>
                  <span>{selectedMember ? formatDate(selectedMember.date_naissance) : ''}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Assurance:</span>
                  <span>{selectedMember?.assurance ? `Oui (Voir fiche)` : 'Multiple (Voir détails en fiche)'}</span>
                </div>
                <div className="flex">
                  <span className="w-32 font-medium">Mot de passe:</span>
                  <span>{selectedMember?.password || 'Non renseigné'}</span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <div className="flex items-start gap-3">
                <QrCode className="h-5 w-5 text-yellow-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-800 font-medium mb-1">ℹ️ QR Code inclus</p>
                  <p className="text-xs text-yellow-700">
                    Un QR code sera généré sur la fiche. En le scannant, vous serez redirigé vers
                    <span className="font-mono font-bold"> {import.meta.env.VITE_QR_CODE_URL || "http://localhost:8080/"}</span>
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
    </div>
  );
};

export default AdherentsList;