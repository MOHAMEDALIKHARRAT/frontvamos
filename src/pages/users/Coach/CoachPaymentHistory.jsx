import { useEffect, useState } from "react";
import axios from "axios";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { History, Printer, User } from "lucide-react";

const CoachPaymentHistory = ({ open, onClose, coach }) => {
    const token = localStorage.getItem('authToken');
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && coach) {
            fetchHistory();
        }
    }, [open, coach]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/paymentCoach/${coach.id}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );
            setPayments(res.data);
        } catch (err) {
            console.error("Erreur lors du chargement de l'historique :", err);
        } finally {
            setLoading(false);
        }
    };

    const formatMontant = (montant) => {
        if (montant === null || montant === undefined) return "0.000";
        const nombre = typeof montant === 'string' ? parseFloat(montant) : montant;
        return isNaN(nombre) ? "0.000" : nombre.toFixed(3);
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');

        // Grouper les paiements par adhérent pour l'impression
        const paymentsByAdherent = payments.reduce((acc, payment) => {
            const key = `${payment.adherent_id}_${payment.adherent_nom}_${payment.adherent_prenom}`;
            if (!acc[key]) {
                acc[key] = {
                    adherent_nom: payment.adherent_nom,
                    adherent_prenom: payment.adherent_prenom,
                    payments: []
                };
            }
            acc[key].payments.push(payment);
            return acc;
        }, {});

        const htmlContent = `
          <html>
            <head>
              <title>Historique des paiements - ${coach?.prenom || ''} ${coach?.nom || ''}</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                .header { display: flex; justify-content: center; align-items: center; margin-bottom: 20px; }
                h1 { text-align: center; color: #333; font-size: 24px; margin: 0; }
                .info { margin-bottom: 20px; font-size: 16px; }
                .adherent-section { margin-top: 30px; margin-bottom: 20px; }
                .adherent-title { background-color: #e9ecef; padding: 10px; font-size: 18px; font-weight: bold; color: #495057; border-left: 4px solid #6f42c1; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 20px; }
                th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 14px; }
                th { background-color: #f8f9fa; font-weight: bold; color: #333; }
                .total { text-align: right; font-weight: bold; margin-top: 20px; font-size: 18px; padding: 10px; background-color: #f8f9fa; border: 1px solid #ddd; }
                .amount { color: #16a34a; font-weight: bold; }
                .subtotal { text-align: right; font-weight: bold; margin-top: 10px; margin-bottom: 20px; padding: 8px; background-color: #f1f3f5; border: 1px solid #dee2e6; }
                @media print {
                  body { -webkit-print-color-adjust: exact; }
                }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>Historique des paiements</h1>
              </div>
              <div class="info">
                <strong>Coach :</strong> ${coach?.prenom || ''} ${coach?.nom || ''}<br>
                <strong>Date d'impression :</strong> ${format(new Date(), "dd/MM/yyyy HH:mm", { locale: fr })}
              </div>
              
              ${Object.values(paymentsByAdherent).map(adherentData => {
            const totalAdherent = adherentData.payments.reduce((acc, curr) => acc + parseFloat(curr.montant || 0), 0);
            return `
                    <div class="adherent-section">
                      <div class="adherent-title">
                        📋 Adhérent : ${adherentData.adherent_prenom || ''} ${adherentData.adherent_nom || ''}
                      </div>
                      <table>
                        <thead>
                          <tr>
                            <th>Date</th>
                            <th>Montant</th>
                            <th>Type</th>
                            <th>Méthode</th>
                            <th>Détails</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${adherentData.payments.map(payment => `
                            <tr>
                              <td>${payment.date_paiement ? format(new Date(payment.date_paiement), "dd/MM/yyyy", { locale: fr }) : "-"}</td>
                              <td class="amount">${formatMontant(payment.montant)} DT</td>
                              <td style="text-transform: capitalize;">${payment.type_paiement || 'salaire'}</td>
                              <td style="text-transform: capitalize;">${payment.methode_paiement || '-'}</td>
                              <td>${payment.details || ''}</td>
                            </tr>
                          `).join('')}
                        </tbody>
                      </table>
                      <div class="subtotal">
                        Total pour ${adherentData.adherent_prenom || ''} ${adherentData.adherent_nom || ''} : ${formatMontant(totalAdherent)} DT
                      </div>
                    </div>
                  `;
        }).join('')}
              
              <div class="total">
                Total Général : ${payments.reduce((acc, curr) => acc + parseFloat(curr.montant || 0), 0).toFixed(3)} DT
              </div>
            </body>
          </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();

        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    };

    // Grouper les paiements par adhérent pour l'affichage
    const paymentsByAdherent = payments.reduce((acc, payment) => {
        const key = `${payment.adherent_id}_${payment.adherent_nom}_${payment.adherent_prenom}`;
        if (!acc[key]) {
            acc[key] = {
                adherent_id: payment.adherent_id,
                adherent_nom: payment.adherent_nom,
                adherent_prenom: payment.adherent_prenom,
                payments: []
            };
        }
        acc[key].payments.push(payment);
        return acc;
    }, {});

    const totalGeneral = payments.reduce((acc, curr) => acc + parseFloat(curr.montant || 0), 0);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto" style={{ width: '85%' }}>
                <DialogHeader className="flex flex-row items-center justify-between mt-2 mr-4">
                    <DialogTitle style={{ color: '#000' }} className="flex items-center gap-2">
                        <History size={20} className="text-purple-600" />
                        Historique des paiements - {coach?.prenom} {coach?.nom}
                    </DialogTitle>
                    <Button
                        onClick={handlePrint}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2 bg-[#6f42c1] text-white hover:bg-[#5a32a3]"
                        disabled={loading || payments.length === 0}
                        style={{ color: "#000" }}
                    >
                        <Printer size={16} />
                        Imprimer
                    </Button>
                </DialogHeader>

                {loading ? (
                    <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
                        <p className="mt-2 text-gray-500">Chargement...</p>
                    </div>
                ) : payments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        Aucun paiement trouvé pour ce coach
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Résumé des totaux par adhérent */}
                        <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
                            <h3 className="font-semibold text-purple-800 mb-3">Résumé des paiements par adhérent</h3>
                            <div className="space-y-2">
                                {Object.values(paymentsByAdherent).map(adherentData => {
                                    const totalAdherent = adherentData.payments.reduce((acc, curr) => acc + parseFloat(curr.montant || 0), 0);
                                    return (
                                        <div key={adherentData.adherent_id} className="flex justify-between items-center p-2 bg-white rounded-md">
                                            <div className="flex items-center gap-2">
                                                <User size={16} className="text-purple-600" />
                                                <span style={{ color: "#000" }} className="font-medium">
                                                    {adherentData.adherent_prenom} {adherentData.adherent_nom}
                                                </span>
                                            </div>
                                            <span className="font-bold text-green-600">{formatMontant(totalAdherent)} DT</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-purple-200">
                                <span className="font-bold text-purple-800">Total Général</span>
                                <span className="font-bold text-xl text-purple-700">{formatMontant(totalGeneral)} DT</span>
                            </div>
                        </div>

                        {/* Détail des paiements par adhérent */}
                        {Object.values(paymentsByAdherent).map(adherentData => {
                            const totalAdherent = adherentData.payments.reduce((acc, curr) => acc + parseFloat(curr.montant || 0), 0);
                            return (
                                <div key={adherentData.adherent_id} className="border rounded-lg overflow-hidden">
                                    <div className="bg-gray-100 px-4 py-3 border-b">
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center gap-2">
                                                <User size={18} className="text-purple-600" />
                                                <h3 style={{ color: "#000" }} className="font-semibold text-gray-800">
                                                    Adhérent : {adherentData.adherent_prenom} {adherentData.adherent_nom}
                                                </h3>
                                            </div>
                                            <span className="text-sm font-medium text-green-600">
                                                Total : {formatMontant(totalAdherent)} DT
                                            </span>
                                        </div>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow className="bg-gray-50">
                                                    <TableHead className="font-semibold">Date</TableHead>
                                                    <TableHead className="font-semibold">Montant</TableHead>
                                                    <TableHead className="font-semibold">Type</TableHead>
                                                    <TableHead className="font-semibold">Méthode</TableHead>
                                                    <TableHead className="font-semibold">Détails</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {adherentData.payments.map((payment) => (
                                                    <TableRow key={payment.id} className="hover:bg-gray-50">
                                                        <TableCell>
                                                            {payment.date_paiement ?
                                                                format(new Date(payment.date_paiement), "dd/MM/yyyy", { locale: fr }) :
                                                                "-"}
                                                        </TableCell>
                                                        <TableCell className="font-medium text-green-600">
                                                            {formatMontant(payment.montant)} DT
                                                        </TableCell>
                                                        <TableCell className="capitalize">
                                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                                                                {payment.type_paiement || 'salaire'}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="capitalize">
                                                            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                                                                {payment.methode_paiement || '-'}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell className="whitespace-pre-wrap text-sm text-gray-600 max-w-xs">
                                                            {payment.details || '-'}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default CoachPaymentHistory;