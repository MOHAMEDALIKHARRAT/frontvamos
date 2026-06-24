// components/PaiementsAbonnement.jsx
import { useState, useEffect } from "react";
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
import { Plus, Loader2, Download, RefreshCw, Edit, Trash2, Printer } from "lucide-react";



const PaiementsAbonnement = ({ idAbonnement, onOpenModal, onEditPayment }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem('authToken');
  const isAutorised = localStorage.getItem('userRole') === 'admin' || localStorage.getItem('userRole') === 'recepcioniste';
  const [historiquePaiements, setHistoriquePaiements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resume, setResume] = useState(null);
  const [abonnementDetails, setAbonnementDetails] = useState(null);

  // Fonction pour charger l'historique des paiements
  const chargerHistoriquePaiements = async () => {
    if (!idAbonnement) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/${idAbonnement}/historique-versements`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setHistoriquePaiements(data.data.versements || []);
        setResume(data.data.resume || null);

        // Charger également les détails de l'abonnement pour le prix total
        const detailsResponse = await fetch(`${API_BASE_URL}/abnmts/abnms/${idAbonnement}/details`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (detailsResponse.ok) {
          const detailsData = await detailsResponse.json();
          setAbonnementDetails(detailsData);
        }
      } else {
        setError(data.message || "Erreur lors du chargement des paiements");
      }
    } catch (err) {
      console.error("Erreur:", err);
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  // Charger l'historique quand l'idAbonnement change
  useEffect(() => {
    chargerHistoriquePaiements();
  }, [idAbonnement]);

  // Formater la date
  const formaterDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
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

  // Calculer le pourcentage de progression
  const getProgressionPourcentage = () => {
    if (!abonnementDetails?.prix_ttc || !resume?.total_verse) return 0;
    return (parseFloat(resume.total_verse) / parseFloat(abonnementDetails.prix_ttc)) * 100;
  };

  // Exporter l'historique en CSV
  const exporterCSV = () => {
    if (historiquePaiements.length === 0) return;

    const headers = ['Date', 'Type de paiement', 'Montant (dt)', 'Banque', 'Numéro de compte', 'Détails'];
    const csvData = historiquePaiements.map(paiement => [
      formaterDate(paiement.date_versement),
      getTypePaiementLabel(paiement.type_paiement_verse),
      parseFloat(paiement.montant_verse).toFixed(2),
      paiement.banque || '',
      paiement.numero_compte || '',
      paiement.details_versement || ''
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `paiements-abonnement-${idAbonnement}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Imprimer l'historique
  const handlePrint = () => {
    if (historiquePaiements.length === 0) return;

    const printWindow = window.open('', '_blank');
    const totalPaye = parseFloat(resume?.total_verse || 0).toFixed(2);
    const resteAPayer = abonnementDetails?.prix_ttc ? (parseFloat(abonnementDetails.prix_ttc) - parseFloat(resume?.total_verse || 0)).toFixed(2) : '-';

    printWindow.document.write(`
      <html>
        <head>
          <title>Historique des Paiements</title>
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
            
            .text-right { text-align: right; }
            .font-bold { font-weight: 700; }
            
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
            <h1 class="main-title">Historique des Paiements</h1>
            <p class="subtitle">DOCUMENT OFFICIEL</p>
          </div>
          
          <div class="summary-box">
            <div class="summary-item">
              <span class="summary-label">Total Abonnement</span>
              <span class="summary-value">${abonnementDetails?.prix_ttc ? parseFloat(abonnementDetails.prix_ttc).toFixed(2) + ' dt' : '-'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Total Versé</span>
              <span class="summary-value">${totalPaye} dt</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Reste à Payer</span>
              <span class="summary-value reste-payer">${resteAPayer} dt</span>
            </div>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Date & Heure</th>
                <th>Type</th>
                <th class="text-right">Montant</th>
                <th>Banque</th>
                <th>N° Compte/Chèque</th>
                <th>Détails</th>
              </tr>
            </thead>
            <tbody>
              ${historiquePaiements.map(paiement => `
                <tr>
                  <td class="font-bold">${formaterDate(paiement.date_versement)}</td>
                  <td>${getTypePaiementLabel(paiement.type_paiement_verse)}</td>
                  <td class="text-right font-bold">${parseFloat(paiement.montant_verse).toFixed(2)} dt</td>
                  <td>${paiement.banque || '-'}</td>
                  <td>${paiement.numero_compte || '-'}</td>
                  <td>${paiement.details_versement || '-'}</td>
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

  // Supprimer un paiement
  const handleDeletePayment = async (paiementId) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible.")) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/abnmts/versements/${paiementId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        // Recharger les données
        chargerHistoriquePaiements();
        // Rafraîchir la page pour mettre à jour les infos globales si nécessaire
        // Mais chargerHistoriquePaiements met déjà à jour le résumé local
      } else {
        setError(data.message || "Erreur lors de la suppression");
      }
    } catch (err) {
      console.error("Erreur suppression:", err);
      setError("Erreur lors de la connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-0 shadow-lg" style={{
      border: '3px solid #000',
      borderRadius: '12px',
      background: '#ffffffff'
    }}>
      <CardHeader className="border-b" style={{
        background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.9) 0%, rgba(0, 0, 0, 0.8) 100%)',
        borderBottom: '3px solid #000',
        padding: '24px'
      }}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
          <div>
            <CardTitle className="text-2xl font-bold flex items-center" style={{ color: '#ffffffff' }}>
              Historique des Paiements
            </CardTitle>
            {resume && (
              <p className="text-sm mt-2" style={{ color: 'rgba(157, 157, 157, 0.9)' }}>
                {resume.nombre_versements || 0} paiement(s) • {parseFloat(resume.total_verse || 0).toFixed(2)} dt total
              </p>
            )}
          </div>

          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={exporterCSV}
              disabled={historiquePaiements.length === 0}
              className="flex items-center"
              style={{
                background: '#ffffffff',
                color: '#000',
                border: '2px solid #000',
                fontWeight: '700'
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Exporter
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              disabled={historiquePaiements.length === 0}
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

            <Button
              variant="outline"
              size="sm"
              onClick={chargerHistoriquePaiements}
              disabled={loading}
              className="flex items-center"
              style={{
                background: '#ffffffff',
                color: '#000',
                border: '2px solid #000',
                fontWeight: '700'
              }}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Actualiser
            </Button>

            {isAutorised && (
              <Button
                onClick={onOpenModal}
                className="flex items-center shadow-sm"
                style={{
                  background: '#000',
                  color: '#ffffffff',
                  border: '2px solid #ffffffff',
                  fontWeight: '700'
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                Nouveau Paiement
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6" style={{ background: '#ffffffff' }}>
        {error && (
          <div className="mb-6 p-4 rounded-xl" style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid rgba(255, 68, 68, 0.8)',
            borderLeft: '4px solid #ff4444'
          }}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#ff4444' }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium" style={{ color: '#ffffffff' }}>{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={chargerHistoriquePaiements}
                  style={{
                    background: '#ffffffff',
                    color: '#ff4444',
                    border: '2px solid #ff4444'
                  }}
                >
                  Réessayer
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Barre de progression */}
        {abonnementDetails?.prix_ttc && resume && (
          <div className="mb-6 rounded-xl p-4 shadow-sm" style={{
            background: 'rgba(0, 0, 0, 0.9)',
            border: '2px solid rgba(0, 0, 0, 1)',
            borderRadius: '10px'
          }}>
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-medium" style={{ color: '#ffffffff' }}>
                Progression du paiement
              </span>
              <span className="text-sm font-bold" style={{ color: '#ffffffff' }}>
                {getProgressionPourcentage().toFixed(1)}%
              </span>
            </div>
            <div className="w-full rounded-full h-3 mb-2" style={{ background: 'rgba(217, 217, 50, 0.3)' }}>
              <div
                className="h-3 rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${Math.min(getProgressionPourcentage(), 100)}%`,
                  background: getProgressionPourcentage() >= 100
                    ? 'linear-gradient(90deg, #10b981, #ffffffff)'
                    : 'linear-gradient(90deg, #000, #ffffffff)'
                }}
              ></div>
            </div>
            <div className="flex justify-between text-xs" style={{ color: '#ffffffff' }}>
              <span>0 dt</span>
              <span>{parseFloat(abonnementDetails.prix_ttc).toFixed(2)} dt</span>
            </div>
          </div>
        )}

        {/* Tableau des paiements */}
        <div className="rounded-xl overflow-hidden shadow-sm" style={{
          border: '2px solid rgba(0, 0, 0, 0.8)',
          borderRadius: '10px'
        }}>
          {/* En-tête avec statistiques au-dessus du tableau */}
          {historiquePaiements.length > 0 && resume && (
            <div className="border-b px-6 py-4" style={{
              background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.85) 100%)',
              borderBottom: '2px solid #ffffffff'
            }}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center space-x-6">
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{
                      background: '#ffffffff',
                      border: '2px solid #000'
                    }}></div>
                    <span className="text-sm font-medium" style={{ color: '#ffffffff' }}>
                      Total versé :
                    </span>
                    <span className="text-lg font-bold ml-2" style={{ color: '#ffffffff' }}>
                      {parseFloat(resume.total_verse || 0).toFixed(2)} dt
                    </span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{
                      background: '#ffffffff',
                      border: '2px solid #000'
                    }}></div>
                    <span className="text-sm font-medium" style={{ color: '#ffffffff' }}>
                      Nombre de versements:
                    </span>
                    <span className="text-lg font-bold ml-2" style={{ color: '#ffffffff' }}>
                      {resume.nombre_versements || 0}
                    </span>
                  </div>
                </div>
                {abonnementDetails?.prix_ttc && (
                  <div className="mt-2 sm:mt-0 flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{
                      background: '#ffffffff',
                      border: '2px solid #000'
                    }}></div>
                    <span className="text-sm font-medium" style={{ color: '#ffffffff' }}>
                      Reste à payer:
                    </span>
                    <span className="text-lg font-bold ml-2" style={{ color: '#ffffffff' }}>
                      {(parseFloat(abonnementDetails.prix_ttc) - parseFloat(resume.total_verse || 0)).toFixed(2)} dt
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <Table>
            <TableHeader style={{
              background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.85) 100%)'
            }}>
              <TableRow>
                <TableHead className="font-semibold" style={{
                  color: '#ffffffff',
                  borderRight: '1px solid rgba(217, 217, 50, 0.3)'
                }}>
                  Date
                </TableHead>
                <TableHead className="font-semibold" style={{
                  color: '#ffffffff',
                  borderRight: '1px solid rgba(217, 217, 50, 0.3)'
                }}>
                  Type
                </TableHead>
                <TableHead className="font-semibold text-right" style={{
                  color: '#ffffffff',
                  borderRight: '1px solid rgba(217, 217, 50, 0.3)'
                }}>
                  Montant
                </TableHead>
                <TableHead className="font-semibold" style={{
                  color: '#ffffffff',
                  borderRight: '1px solid rgba(217, 217, 50, 0.3)'
                }}>
                  Banque
                </TableHead>
                <TableHead className="font-semibold" style={{
                  color: '#ffffffff',
                  borderRight: '1px solid rgba(217, 217, 50, 0.3)'
                }}>
                  N° Compte/Chèque
                </TableHead>
                <TableHead className="font-semibold" style={{ color: '#ffffffff' }}>
                  Détails
                </TableHead>
                <TableHead className="font-semibold text-right" style={{ color: '#ffffffff' }}>
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody style={{ background: '#ffffffff' }}>
              {loading ? (
                <TableRow style={{ background: '#ffffffff' }}>
                  <TableCell colSpan={7} className="text-center py-12" style={{ background: '#ffffffff' }}>
                    <div className="flex flex-col items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin mb-3" style={{ color: '#000' }} />
                      <p className="font-medium" style={{ color: '#000' }}>Chargement des paiements...</p>
                      <p className="text-sm mt-1" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>Veuillez patienter</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : historiquePaiements.length === 0 ? (
                <TableRow style={{ background: '#ffffffff' }}>
                  <TableCell colSpan={7} className="text-center py-12" style={{ background: '#ffffffff' }}>
                    <div className="flex flex-col items-center justify-center">
                      <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: 'rgba(0, 0, 0, 0.3)' }}>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                      <p className="font-medium text-lg mb-2" style={{ color: '#000' }}>Aucun paiement enregistré</p>
                      <p className="text-sm mb-4" style={{ color: 'rgba(0, 0, 0, 0.6)' }}>Commencez par ajouter votre premier paiement</p>
                      <Button onClick={onOpenModal} style={{
                        background: '#000',
                        color: '#ffffffff',
                        border: '2px solid #ffffffff'
                      }}>
                        <Plus className="h-4 w-4 mr-2" />
                        Ajouter un paiement
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                historiquePaiements.map((paiement, index) => (
                  <TableRow
                    key={paiement.id}
                    className="transition-colors"
                    style={{
                      background: index % 2 === 0 ? '#ffffffff' : 'rgba(0, 0, 0, 0.1)',
                      borderBottom: '1px solid rgba(0, 0, 0, 0.2)'
                    }}
                  >
                    <TableCell className="whitespace-nowrap font-medium" style={{ color: '#000' }}>
                      {formaterDate(paiement.date_versement)}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${paiement.type_paiement_verse === 'espece'
                        ? 'text-green-800 border-green-800'
                        : paiement.type_paiement_verse === 'cheque'
                          ? 'text-blue-800 border-blue-800'
                          : paiement.type_paiement_verse === 'virement'
                            ? 'text-purple-800 border-purple-800'
                            : 'text-orange-800 border-orange-800'
                        }`}
                        style={{
                          background: index % 2 === 0 ? 'rgba(0, 0, 0, 0.1)' : 'rgba(0, 0, 0, 0.2)'
                        }}>
                        {getTypePaiementLabel(paiement.type_paiement_verse)}
                      </span>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <span className="font-bold text-lg" style={{ color: '#000' }}>
                        {parseFloat(paiement.montant_verse).toFixed(2)} dt
                      </span>
                    </TableCell>
                    <TableCell className="max-w-[150px]">
                      <div className="truncate" title={paiement.banque}>
                        {paiement.banque || (
                          <span className="italic" style={{ color: 'rgba(0, 0, 0, 0.5)' }}>-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[120px]">
                      <div className="truncate" title={paiement.numero_compte}>
                        {paiement.numero_compte || (
                          <span className="italic" style={{ color: 'rgba(0, 0, 0, 0.5)' }}>-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px]">
                      <div className="truncate" title={paiement.details_versement}>
                        {paiement.details_versement || (
                          <span className="italic" style={{ color: 'rgba(0, 0, 0, 0.5)' }}>-</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {isAutorised && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditPayment && onEditPayment(paiement)}
                          className="h-8 w-8 p-0 hover:bg-black/10"
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Modifier</span>
                        </Button>
                      )}

                      {isAutorised && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeletePayment(paiement.id)}
                          className="h-8 w-8 p-0 hover:bg-red-100 text-red-600 hover:text-red-700 ml-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Supprimer</span>
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pied de page informatif */}
        {historiquePaiements.length > 0 && (
          <div className="mt-4 flex justify-between items-center text-sm" style={{ color: 'rgba(0, 0, 0, 0.7)' }}>
            <span>
              Affichage de {historiquePaiements.length} paiement(s)
            </span>
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: '#000' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Données à jour
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PaiementsAbonnement;