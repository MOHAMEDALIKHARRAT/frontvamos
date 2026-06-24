import { useState, useEffect } from "react";
import axios from "axios";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { 
    DollarSign, 
    Calendar, 
    CreditCard, 
    FileText, 
    User, 
    TrendingUp,
    Clock,
    XCircle,
    CheckCircle,
    Pencil,
    Trash2
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import PaymentCoachModal1 from "./PaymentCoachModal1";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const PaymentHistoryModal1 = ({ coachId, onClose, totals = null, onRefresh }) => {
    const [loading, setLoading] = useState(true);
    const [payments, setPayments] = useState([]);
    const [totalPaye, setTotalPaye] = useState(0);
    const [editPayment, setEditPayment] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [stats, setStats] = useState({
        nombre_paiements: 0,
        moyenne_paiement: 0,
        dernier_paiement: null,
        paiements_par_type: {}
    });
    const getAuthHeaders = () => {
        const token = localStorage.getItem('authToken');
        return {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };
    };

    useEffect(() => {
        fetchPayments();
    }, [coachId]);

    const fetchPayments = async () => {
        setLoading(true);
        try {
            const response = await axios.get(
                `${API_BASE_URL}/paymentCoach/${coachId}`,
                getAuthHeaders()
            );
            setPayments(response.data);
            
            const total = response.data.reduce((sum, payment) => sum + parseFloat(payment.montant), 0);
            setTotalPaye(total);
            
            // Calculer les statistiques
            const nombre = response.data.length;
            const moyenne = nombre > 0 ? total / nombre : 0;
            const dernier = response.data.length > 0 ? response.data[0].date_paiement : null;
            
            // Regrouper par type de paiement
            const parType = {};
            response.data.forEach(payment => {
                const type = payment.type_paiement;
                if (!parType[type]) {
                    parType[type] = {
                        count: 0,
                        total: 0
                    };
                }
                parType[type].count++;
                parType[type].total += parseFloat(payment.montant);
            });
            
            setStats({
                nombre_paiements: nombre,
                moyenne_paiement: moyenne,
                dernier_paiement: dernier,
                paiements_par_type: parType
            });
        } catch (error) {
            console.error("Erreur lors du chargement des paiements:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (payment) => {
        setEditPayment(payment);
    };

    const handleDelete = async (paymentId) => {
        if (!window.confirm("Voulez-vous supprimer ce paiement ?")) {
            return;
        }

        setDeletingId(paymentId);
        try {
            await axios.delete(
                `${API_BASE_URL}/paymentCoach/${paymentId}`,
                getAuthHeaders()
            );
            await fetchPayments();
            if (onRefresh) {
                onRefresh();
            }
        } catch (error) {
            console.error("Erreur lors de la suppression du paiement:", error);
            alert("Erreur lors de la suppression du paiement");
        } finally {
            setDeletingId(null);
        }
    };

    const getTypeBadgeColor = (type) => {
        switch(type) {
            case 'salaire': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'avance': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'commission': return 'bg-green-100 text-green-800 border-green-200';
            case 'prime': return 'bg-purple-100 text-purple-800 border-purple-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getTypeIcon = (type) => {
        switch(type) {
            case 'salaire': return <DollarSign className="h-3 w-3" />;
            case 'avance': return <TrendingUp className="h-3 w-3" />;
            case 'commission': return <CheckCircle className="h-3 w-3" />;
            case 'prime': return <CheckCircle className="h-3 w-3" />;
            default: return <DollarSign className="h-3 w-3" />;
        }
    };

    const getMethodeIcon = (methode) => {
        switch(methode) {
            case 'espece': return '💰';
            case 'cheque': return '📝';
            case 'virement': return '💻';
            case 'carte': return '💳';
            default: return '💵';
        }
    };

    const getMethodeLabel = (methode) => {
        switch(methode) {
            case 'espece': return 'Espèce';
            case 'cheque': return 'Chèque';
            case 'virement': return 'Virement';
            case 'carte': return 'Carte bancaire';
            default: return methode;
        }
    };

    const getTypeLabel = (type) => {
        switch(type) {
            case 'salaire': return 'Salaire';
            case 'avance': return 'Avance';
            case 'commission': return 'Commission';
            case 'prime': return 'Prime';
            case 'autre': return 'Autre';
            default: return type;
        }
    };

    const totalsAvailable = Boolean(totals);
    const totalAPayer = totalsAvailable ? parseFloat(totals.montant_total_a_payer || 0) : 0;
    const totalDejaPaye = totalsAvailable ? parseFloat(totals.montant_total_deja_paye || 0) : totalPaye;
    const totalReste = totalsAvailable ? parseFloat(totals.montant_reste_a_payer || 0) : Math.max(totalAPayer - totalDejaPaye, 0);

    return (
        <Dialog open={true} onOpenChange={onClose}>
            <DialogContent className="w-[90%] max-w-[1200px]" style={{height: "90vh" , overflowY: "auto"}}>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl" style={{ color: "#000" }}>
                        <DollarSign className="h-6 w-6 text-green-600" />
                        Historique des paiements
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Totaux coach */}
                    {totalsAvailable && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
                                <CardContent className="pt-6">
                                    <div>
                                        <p className="text-sm text-yellow-700 font-medium">Total a payer</p>
                                        <p className="text-3xl font-bold text-yellow-800">{totalAPayer.toFixed(2)} dt</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
                                <CardContent className="pt-6">
                                    <div>
                                        <p className="text-sm text-green-600 font-medium">Total deja paye</p>
                                        <p className="text-3xl font-bold text-green-700">{totalDejaPaye.toFixed(2)} dt</p>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
                                <CardContent className="pt-6">
                                    <div>
                                        <p className="text-sm text-red-600 font-medium">Reste a payer</p>
                                        <p className="text-3xl font-bold text-red-700">{totalReste.toFixed(2)} dt</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Statistiques */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                            <CardContent className="pt-6">
                                <div>
                                    <p className="text-sm text-blue-600 font-medium">Nombre de paiements</p>
                                    <p className="text-3xl font-bold text-blue-700">{stats.nombre_paiements}</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
                            <CardContent className="pt-6">
                                <div>
                                    <p className="text-sm text-purple-600 font-medium">Moyenne par paiement</p>
                                    <p className="text-3xl font-bold text-purple-700">{stats.moyenne_paiement.toFixed(2)} dt</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Dernier paiement */}
                    {stats.dernier_paiement && (
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <div className="flex items-center gap-2 mb-2">
                                <Clock className="h-4 w-4 text-gray-500" />
                                <span className="font-medium text-gray-700">Dernier paiement</span>
                            </div>
                            <p className="text-gray-600">
                                {format(new Date(stats.dernier_paiement), "dd MMMM yyyy", { locale: fr })}
                            </p>
                        </div>
                    )}

                    {/* Résumé par type de paiement */}
                    {Object.keys(stats.paiements_par_type).length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-gray-700">Résumé par type</h3>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(stats.paiements_par_type).map(([type, data]) => (
                                    <Badge key={type} className={`${getTypeBadgeColor(type)} px-3 py-1 text-sm`}>
                                        {getTypeIcon(type)}
                                        <span className="ml-1">{getTypeLabel(type)}</span>
                                        <span className="ml-2 font-bold">{data.total.toFixed(2)} dt</span>
                                        <span className="ml-1 text-xs opacity-75">({data.count})</span>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Liste des paiements */}
                    <div>
                        <h3 className="font-semibold text-gray-700 mb-3">Liste détaillée</h3>
                        {loading ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                                <p className="mt-2 text-gray-500">Chargement...</p>
                            </div>
                        ) : payments.length === 0 ? (
                            <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">
                                <DollarSign className="h-12 w-12 mx-auto text-gray-300 mb-2" />
                                Aucun paiement enregistré
                            </div>
                        ) : (
                            <div className="border rounded-lg overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-gray-50">
                                        <TableRow>
                                            <TableHead className="font-semibold" style={{color : "#000"}}>
                                                <Calendar className="h-4 w-4 inline mr-1" /> Date
                                            </TableHead>
                                            <TableHead className="font-semibold" style={{color : "#000"}}>
                                                <DollarSign className="h-4 w-4 inline mr-1" /> Type
                                            </TableHead>
                                            <TableHead className="font-semibold" style={{color : "#000"}}>Méthode</TableHead>
                                            <TableHead className="font-semibold text-right" style={{color : "#000"}}>Montant</TableHead>
                                            <TableHead className="font-semibold" style={{color : "#000"}}>
                                                <FileText className="h-4 w-4 inline mr-1" /> Détails
                                            </TableHead>
                                            <TableHead className="font-semibold text-right" style={{color : "#000"}}>
                                                Actions
                                            </TableHead>

                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {payments.map((payment, index) => (
                                            <TableRow key={payment.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                <TableCell style={{color : "#000"}}>
                                                    {format(new Date(payment.date_paiement), "dd/MM/yyyy", { locale: fr })}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={getTypeBadgeColor(payment.type_paiement)}>
                                                        {getTypeIcon(payment.type_paiement)}
                                                        <span className="ml-1">{getTypeLabel(payment.type_paiement)}</span>
                                                    </Badge>
                                                </TableCell>
                                                <TableCell style={{color : "#000"}}>
                                                    <span className="flex items-center gap-1">
                                                        <span>{getMethodeIcon(payment.methode_paiement)}</span>
                                                        {getMethodeLabel(payment.methode_paiement)}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-right font-bold text-green-600">
                                                    {parseFloat(payment.montant).toFixed(2)} dt
                                                </TableCell>
                                                <TableCell style={{color : "#000"}} className="max-w-[200px] truncate">
                                                    {payment.details ? (
                                                        <span className="flex items-center gap-1 text-sm text-gray-600">
                                                            <FileText className="h-3 w-3" />
                                                            {payment.details}
                                                        </span>
                                                    ) : "-"}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="outline"
                                                            onClick={() => handleEdit(payment)}
                                                        >
                                                            <Pencil className="mr-1 h-3 w-3" />
                                                            Modifier
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            variant="destructive"
                                                            disabled={deletingId === payment.id}
                                                            onClick={() => handleDelete(payment.id)}
                                                        >
                                                            <Trash2 className="mr-1 h-3 w-3" />
                                                            {deletingId === payment.id ? "Suppression..." : "Supprimer"}
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end mt-6 pt-4 border-t">
                    <Button onClick={onClose} variant="outline">
                        Fermer
                    </Button>
                </div>

                {editPayment && (
                    <PaymentCoachModal1
                        coachId={coachId}
                        payment={editPayment}
                        onClose={() => setEditPayment(null)}
                        onSuccess={async () => {
                            await fetchPayments();
                            if (onRefresh) {
                                onRefresh();
                            }
                            setEditPayment(null);
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
};

export default PaymentHistoryModal1;