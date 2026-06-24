import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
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
import { Button } from "@/components/ui/button";
import { 
    ArrowLeft, 
    CheckCircle, 
    DollarSign, 
    Printer, 
    Clock, 
    MapPin, 
    Users, 
    PieChart,
    Building2,
    School,
    CreditCard,
    History,
    Filter,
    X
} from "lucide-react";
import PaymentCoachModal1 from "./PaymentCoachModal1";
import PaymentHistoryModal1 from "./PaymentHistoryModal1";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const MONTHS = [
    { value: "1", label: "Janvier" },
    { value: "2", label: "Février" },
    { value: "3", label: "Mars" },
    { value: "4", label: "Avril" },
    { value: "5", label: "Mai" },
    { value: "6", label: "Juin" },
    { value: "7", label: "Juillet" },
    { value: "8", label: "Août" },
    { value: "9", label: "Septembre" },
    { value: "10", label: "Octobre" },
    { value: "11", label: "Novembre" },
    { value: "12", label: "Décembre" },
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => (currentYear - 2 + i).toString());

const CoachProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [coachData, setCoachData] = useState(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [activeTab, setActiveTab] = useState("reservations");

    const currentMonthStr = (new Date().getMonth() + 1).toString();
    const currentYearStr = new Date().getFullYear().toString();

    const [filterType, setFilterType] = useState("month"); // 'all' | 'period' | 'month' | 'year'
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
    const [selectedYear, setSelectedYear] = useState(currentYearStr);

    const getAuthHeaders = () => {
        const token = localStorage.getItem('authToken');
        return {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };
    };

    const fetchCoachPresence = async (filters = {}) => {
        setLoading(true);
        try {
            const params = {};
            if (filters.startDate) params.startDate = filters.startDate;
            if (filters.endDate) params.endDate = filters.endDate;
            if (filters.month) params.month = filters.month;
            if (filters.year) params.year = filters.year;

            const response = await axios.get(
                `${API_BASE_URL}/presenceCoach/coach/${id}`,
                {
                    ...getAuthHeaders(),
                    params
                }
            );
            setCoachData(response.data);
        } catch (error) {
            console.error("Erreur lors du chargement des données:", error);
            if (error.response?.status === 401) {
                localStorage.removeItem('authToken');
                navigate('/login');
            }
        } finally {
            setLoading(false);
        }
    };

    const resetFilters = () => {
        const currentMonthStr = (new Date().getMonth() + 1).toString();
        const currentYearStr = new Date().getFullYear().toString();
        setFilterType("month");
        setStartDate("");
        setEndDate("");
        setSelectedMonth(currentMonthStr);
        setSelectedYear(currentYearStr);
        fetchCoachPresence({ month: currentMonthStr, year: currentYearStr });
    };

    useEffect(() => {
        resetFilters();
    }, [id]);

    const handleFilterTypeChange = (type) => {
        setFilterType(type);
        setStartDate("");
        setEndDate("");
        setSelectedMonth("");
        setSelectedYear("");
        if (type === "all") {
            fetchCoachPresence({});
        }
    };

    const applyFilters = () => {
        if (filterType === "period") {
            if (startDate && endDate) {
                fetchCoachPresence({ startDate, endDate });
            }
        }
    };

    const handleMonthChange = (month) => {
        setSelectedMonth(month);
        if (month) {
            fetchCoachPresence({ month, year: selectedYear });
        } else {
            if (selectedYear) {
                fetchCoachPresence({ year: selectedYear });
            } else {
                fetchCoachPresence({});
            }
        }
    };

    const handleYearChange = (year) => {
        setSelectedYear(year);
        if (year) {
            if (filterType === "year") {
                fetchCoachPresence({ year });
            } else if (filterType === "month") {
                fetchCoachPresence({ month: selectedMonth, year });
            }
        } else {
            if (filterType === "month" && selectedMonth) {
                fetchCoachPresence({ month: selectedMonth });
            } else {
                fetchCoachPresence({});
            }
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleAddPayment = () => {
        setShowPaymentModal(true);
    };

    const handleViewHistory = () => {
        setShowHistoryModal(true);
    };

    // Regrouper par client/groupe pour le récapitulatif
    const getGroupedByClient = () => {
        if (!coachData?.reservations) return [];
        
        const grouped = {};
        coachData.reservations.forEach(reservation => {
            const clientName = reservation.client;
            const groupName = reservation.groupe?.nom || clientName;
            
            if (!grouped[groupName]) {
                grouped[groupName] = {
                    client: clientName,
                    groupe: reservation.groupe,
                    ecole: reservation.ecole,
                    total_heures: 0,
                    total_montant: 0,
                    nombre_seances: 0,
                    reservations: []
                };
            }
            
            grouped[groupName].total_heures += reservation.duree_heures;
            grouped[groupName].total_montant += reservation.montant_du;
            grouped[groupName].nombre_seances += 1;
            grouped[groupName].reservations.push(reservation);
        });
        
        return Object.values(grouped);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Chargement des données...</p>
                </div>
            </div>
        );
    }

    if (!coachData) {
        return (
            <div className="text-center py-12">
                <p className="text-red-500">Erreur lors du chargement des données</p>
                <Button onClick={() => navigate(-1)} className="mt-4">
                    <ArrowLeft className="mr-2 h-4 w-4" /> Retour
                </Button>
            </div>
        );
    }

    const { coach_info, statistiques, reservations, ecoles } = coachData;
    const progressPercentage = (statistiques.montant_total_deja_paye / statistiques.montant_total_a_payer) * 100;
    const groupedByClient = getGroupedByClient();

    return (
        <div className="p-6 space-y-6">
            {/* En-tête */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="outline" onClick={() => navigate(-1)}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Retour
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold" style={{color : "#000"}}>
                            {coach_info.prenom} {coach_info.nom}
                        </h1>
                        <p className="text-gray-500">
                            Coach • {coach_info.salary_type === 'horaire' ? 'Rémunération à l\'heure' : 'Commission'}
                            {coach_info.ecole && (
                                <span className="ml-2 inline-flex items-center gap-1">
                                    <School className="h-3 w-3" /> {coach_info.ecole.nom}
                                </span>
                            )}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button onClick={handleAddPayment} variant="default" className="bg-green-600 hover:bg-green-700" style={{color : "#000"}}>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Ajouter paiement
                    </Button>
                    <Button onClick={handleViewHistory} variant="outline">
                        <History className="mr-2 h-4 w-4" />
                        Historique
                    </Button>
                    <Button onClick={handlePrint} variant="outline">
                        <Printer className="mr-2 h-4 w-4" /> Imprimer
                    </Button>
                </div>
            </div>

            {/* Barre de filtres Premium */}
            <Card className="border border-yellow-500/20 bg-black/5 shadow-sm">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-semibold flex items-center gap-1.5" style={{color: "#000"}}>
                            <Filter className="h-4 w-4 text-yellow-500" /> Filtrer par :
                        </span>
                        <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200">
                            {[
                                { id: "all", label: "Tout" },
                                { id: "period", label: "Période" },
                                { id: "month", label: "Mois" },
                                { id: "year", label: "Année" }
                            ].map((type) => (
                                <button
                                    key={type.id}
                                    type="button"
                                    onClick={() => handleFilterTypeChange(type.id)}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                                        filterType === type.id
                                            ? "bg-black text-yellow-500 shadow-sm"
                                            : "text-gray-600 hover:text-black"
                                    }`}
                                >
                                    {type.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Inputs conditionnels selon le type de filtre */}
                    <div className="flex flex-wrap items-center gap-3">
                        {filterType === "period" && (
                            <div className="flex items-center gap-2">
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-500 bg-white"
                                />
                                <span className="text-xs text-gray-500 font-medium">à</span>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-500 bg-white"
                                />
                                <Button 
                                    size="sm" 
                                    onClick={applyFilters}
                                    className="bg-black hover:bg-gray-900 text-yellow-500"
                                >
                                    Appliquer
                                </Button>
                            </div>
                        )}

                        {filterType === "month" && (
                            <div className="flex items-center gap-2">
                                <select
                                    value={selectedMonth}
                                    onChange={(e) => handleMonthChange(e.target.value)}
                                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-500 bg-white"
                                >
                                    <option value="">Sélectionner Mois</option>
                                    {MONTHS.map(m => (
                                        <option key={m.value} value={m.value}>{m.label}</option>
                                    ))}
                                </select>
                                <select
                                    value={selectedYear}
                                    onChange={(e) => handleYearChange(e.target.value)}
                                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-500 bg-white"
                                >
                                    <option value="">Année (Optionnel)</option>
                                    {YEARS.map(y => (
                                        <option key={y} value={y}>{y}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {filterType === "year" && (
                            <div className="flex items-center gap-2">
                                <select
                                    value={selectedYear}
                                    onChange={(e) => handleYearChange(e.target.value)}
                                    className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-500 bg-white"
                                >
                                    <option value="">Sélectionner Année</option>
                                    {YEARS.map(y => (
                                        <option key={y} value={y}>{y}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {filterType !== "all" && (
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={resetFilters}
                                className="text-gray-500 hover:text-black"
                            >
                                <X className="h-4 w-4 mr-1" /> Effacer
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Cartes de statistiques globales */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium" style={{color : "#000"}}>Total séances présentes</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold" style={{color : "#000"}}>{statistiques.total_reservations_present}</div>
                        <p className="text-xs text-gray-500">sur {statistiques.total_reservations_total} séances</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium" style={{color : "#000"}}>Total heures prestées</CardTitle>
                        <Clock className="h-4 w-4 text-blue-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold" style={{color : "#000"}}>{statistiques.total_heures_present} h</div>
                        <p className="text-xs text-gray-500">Taux horaire: {coach_info.hourly_rate} dt/h</p>
                        <p className="text-xs text-gray-500 mt-1">
                            = {statistiques.total_heures_present} h × {coach_info.hourly_rate} dt/h = {statistiques.montant_total_a_payer.toFixed(2)} dt
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium" style={{color : "#000"}}>Montant total à payer</CardTitle>
                        <DollarSign className="h-4 w-4 text-yellow-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold" style={{color : "#000"}}>{statistiques.montant_total_a_payer.toFixed(2)} dt</div>
                        <p className="text-xs text-gray-500">Déjà payé: {statistiques.montant_total_deja_paye.toFixed(2)} dt</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium" style={{color : "#000"}}>Reste à payer</CardTitle>
                        <DollarSign className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{statistiques.montant_reste_a_payer.toFixed(2)} dt</div>
                        <Progress value={progressPercentage} className="mt-2" />
                        <p className="text-xs text-gray-500 mt-1">
                            {progressPercentage.toFixed(1)}% payé
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Récapitulatif par école */}
            {ecoles && ecoles.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2" style={{color : "#000"}}>
                            <Building2 className="h-5 w-5" />
                            Récapitulatif par école
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead style={{color : "#000"}}>École</TableHead>
                                    <TableHead className="text-center" style={{color : "#000"}}>Nb séances</TableHead>
                                    <TableHead className="text-center" style={{color : "#000"}}>Total heures</TableHead>
                                    <TableHead className="text-right" style={{color : "#000"}}>Montant total</TableHead>
                                    <TableHead className="text-center" style={{color : "#000"}}>% du total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {ecoles.map((ecole) => (
                                    <TableRow key={ecole.ecole_id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <School className="h-4 w-4 text-gray-500" />
                                                <span className="font-medium" style={{color : "#000"}}>{ecole.ecole_nom}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-center" style={{color : "#000"}}>{ecole.nombre_seances}</TableCell>
                                        <TableCell className="text-center" style={{color : "#000"}}>{ecole.total_heures} h</TableCell>
                                        <TableCell className="text-right font-semibold" style={{color : "#000"}}>{ecole.total_montant.toFixed(2)} dt</TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant="secondary">
                                                {ecole.pourcentage_total}%
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                <TableRow className="bg-gray-50 font-bold">
                                    <TableCell style={{color : "#000"}}>TOTAL</TableCell>
                                    <TableCell className="text-center" style={{color : "#000"}}>{statistiques.total_reservations_present}</TableCell>
                                    <TableCell className="text-center" style={{color : "#000"}}>{statistiques.total_heures_present} h</TableCell>
                                    <TableCell className="text-right" style={{color : "#000"}}>{statistiques.montant_total_a_payer.toFixed(2)} dt</TableCell>
                                    <TableCell className="text-center" style={{color : "#000"}}>100%</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {/* Récapitulatif par client/groupe AVEC ÉCOLE */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2" style={{color : "#000"}}>
                        <PieChart className="h-5 w-5" />
                        Récapitulatif par client / groupe
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead style={{color : "#000"}}>Client / Groupe</TableHead>
                                <TableHead style={{color : "#000"}}>École</TableHead>
                                <TableHead className="text-center" style={{color : "#000"}}>Nb séances</TableHead>
                                <TableHead className="text-center" style={{color : "#000"}}>Total heures</TableHead>
                                <TableHead className="text-right" style={{color : "#000"}}>Montant total</TableHead>
                                <TableHead className="text-center" style={{color : "#000"}}>% du total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {groupedByClient.map((client) => (
                                <TableRow key={client.client}>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium" style={{color : "#000"}}>{client.client}</p>
                                            {client.groupe && (
                                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                                    <Users className="h-3 w-3" /> Groupe: {client.groupe.nom}
                                                </p>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {client.ecole && (
                                            <Badge variant="outline" className="text-xs">
                                                <School className="h-3 w-3 mr-1" />
                                                {client.ecole.nom}
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-center" style={{color : "#000"}}>{client.nombre_seances}</TableCell>
                                    <TableCell className="text-center" style={{color : "#000"}}>{client.total_heures.toFixed(1)} h</TableCell>
                                    <TableCell className="text-right font-semibold" style={{color : "#000"}}>{client.total_montant.toFixed(2)} dt</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant="secondary">
                                            {((client.total_montant / statistiques.montant_total_a_payer) * 100).toFixed(1)}%
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                            <TableRow className="bg-gray-50 font-bold">
                                <TableCell style={{color : "#000"}}>TOTAL</TableCell>
                                <TableCell style={{color : "#000"}}></TableCell>
                                <TableCell className="text-center" style={{color : "#000"}}>{statistiques.total_reservations_present}</TableCell>
                                <TableCell className="text-center" style={{color : "#000"}}>{statistiques.total_heures_present} h</TableCell>
                                <TableCell className="text-right" style={{color : "#000"}}>{statistiques.montant_total_a_payer.toFixed(2)} dt</TableCell>
                                <TableCell className="text-center" style={{color : "#000"}}>100%</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Tabs pour les réservations détaillées */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                    <TabsTrigger value="reservations" style={{color : "#000"}}>Toutes les réservations</TabsTrigger>
                    <TabsTrigger value="byClient" style={{color : "#000"}}>Par client</TabsTrigger>
                    {ecoles && ecoles.length > 0 && (
                        <TabsTrigger value="byEcole" style={{color : "#000"}}>Par école</TabsTrigger>
                    )}
                </TabsList>

                <TabsContent value="reservations" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle style={{color : "#000"}}>Liste détaillée des séances</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead style={{color : "#000"}}>Date</TableHead>
                                        <TableHead style={{color : "#000"}}>Créneau</TableHead>
                                        <TableHead style={{color : "#000"}}>Terrain</TableHead>
                                        <TableHead style={{color : "#000"}}>Client</TableHead>
                                        <TableHead style={{color : "#000"}}>École</TableHead>
                                        <TableHead style={{color : "#000"}}>Durée</TableHead>
                                        <TableHead className="text-right" style={{color : "#000"}}>Montant dû</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reservations.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center" style={{color : "#000"}}>
                                                Aucune séance trouvée
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        reservations.map((reservation) => (
                                            <TableRow key={reservation.id}>
                                                <TableCell style={{color : "#000"}}>{reservation.jour}</TableCell>
                                                <TableCell style={{color : "#000"}}>{reservation.creneau}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <MapPin className="h-4 w-4 text-gray-400" />
                                                        <span style={{color : "#000"}}>{reservation.terrain}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium" style={{color : "#000"}}>{reservation.client}</p>
                                                        {reservation.groupe && (
                                                            <p className="text-xs text-gray-500">{reservation.groupe.nom}</p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {reservation.ecole && (
                                                        <Badge variant="outline" className="text-xs">
                                                            <School className="h-3 w-3 mr-1" />
                                                            {reservation.ecole.nom}
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell style={{color : "#000"}}>{reservation.duree_heures} h</TableCell>
                                                <TableCell className="text-right font-semibold" style={{color : "#000"}}>
                                                    {reservation.montant_du.toFixed(2)} dt
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="byClient" className="space-y-4">
                    {groupedByClient.map((client) => (
                        <Card key={client.client}>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center">
                                    <span style={{color : "#000"}}>{client.client}</span>
                                    <div className="text-sm font-normal text-gray-500">
                                        {client.nombre_seances} séances • {client.total_heures.toFixed(1)} h • {client.total_montant.toFixed(2)} dt
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead style={{color : "#000"}}>Date</TableHead>
                                            <TableHead style={{color : "#000"}}>Créneau</TableHead>
                                            <TableHead style={{color : "#000"}}>Terrain</TableHead>
                                            <TableHead style={{color : "#000"}}>École</TableHead>
                                            <TableHead style={{color : "#000"}}>Durée</TableHead>
                                            <TableHead className="text-right" style={{color : "#000"}}>Montant</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {client.reservations.map((reservation) => (
                                            <TableRow key={reservation.id}>
                                                <TableCell style={{color : "#000"}}>{reservation.jour}</TableCell>
                                                <TableCell style={{color : "#000"}}>{reservation.creneau}</TableCell>
                                                <TableCell style={{color : "#000"}}>{reservation.terrain}</TableCell>
                                                <TableCell>
                                                    {reservation.ecole && (
                                                        <Badge variant="outline" className="text-xs">
                                                            {reservation.ecole.nom}
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell style={{color : "#000"}}>{reservation.duree_heures} h</TableCell>
                                                <TableCell className="text-right font-semibold" style={{color : "#000"}}>
                                                    {reservation.montant_du.toFixed(2)} dt
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    ))}
                </TabsContent>

                {ecoles && ecoles.length > 0 && (
                    <TabsContent value="byEcole" className="space-y-4">
                        {ecoles.map((ecole) => (
                            <Card key={ecole.ecole_id}>
                                <CardHeader>
                                    <CardTitle className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-5 w-5" />
                                            <span style={{color : "#000"}}>{ecole.ecole_nom}</span>
                                        </div>
                                        <div className="text-sm font-normal text-gray-500">
                                            {ecole.nombre_seances} séances • {ecole.total_heures} h • {ecole.total_montant.toFixed(2)} dt
                                        </div>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex gap-4 mb-4">
                                        <Badge variant="secondary">
                                            {((ecole.total_heures / statistiques.total_heures_present) * 100).toFixed(1)}% des heures
                                        </Badge>
                                        <Badge variant="secondary">
                                            {ecole.pourcentage_total}% du montant
                                        </Badge>
                                    </div>
                                    
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead style={{color : "#000"}}>Date</TableHead>
                                                <TableHead style={{color : "#000"}}>Créneau</TableHead>
                                                <TableHead style={{color : "#000"}}>Terrain</TableHead>
                                                <TableHead style={{color : "#000"}}>Client</TableHead>
                                                <TableHead style={{color : "#000"}}>Durée</TableHead>
                                                <TableHead className="text-right" style={{color : "#000"}}>Montant</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {ecole.reservations.map((reservation) => (
                                                <TableRow key={reservation.reservation_id}>
                                                    <TableCell style={{color : "#000"}}>{reservation.jour}</TableCell>
                                                    <TableCell style={{color : "#000"}}>{reservation.creneau}</TableCell>
                                                    <TableCell style={{color : "#000"}}>{reservation.terrain}</TableCell>
                                                    <TableCell style={{color : "#000"}}>{reservation.client}</TableCell>
                                                    <TableCell style={{color : "#000"}}>{reservation.duree_heures} h</TableCell>
                                                    <TableCell className="text-right font-semibold" style={{color : "#000"}}>
                                                        {reservation.montant_du.toFixed(2)} dt
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        ))}
                    </TabsContent>
                )}
            </Tabs>

            {/* Modals */}
            {showPaymentModal && (
                <PaymentCoachModal1
                    coachId={coach_info.id}
                    onClose={() => setShowPaymentModal(false)}
                    onSuccess={fetchCoachPresence}
                />
            )}

            {showHistoryModal && (
                <PaymentHistoryModal1
                    coachId={coach_info.id}
                    totals={statistiques}
                    onRefresh={fetchCoachPresence}
                    onClose={() => setShowHistoryModal(false)}
                />
            )}
        </div>
    );
};

export default CoachProfile;