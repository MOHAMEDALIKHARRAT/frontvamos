import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Mail,
  Phone,
  UserCircle,
  CalendarDays
} from "lucide-react";

const AdherentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [adherent, setAdherent] = useState(null);
  const [seances, setSeances] = useState([]);
  const [abonnements, setAbonnements] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }) : 'N/A';
  const formatTime = (timeStr) => timeStr ? timeStr.slice(0, 5) : 'N/A';
  const formatValue = (value) => value !== null && value !== undefined ? value : 'N/A';

  const fetchAdherent = async () => {
    try {
      const response = await axios.get(`/api/adherents/${id}`);
      setAdherent(response.data);
    } catch (err) {
      console.error("Erreur lors de la récupération de l'adhérent :", err.response || err.message);
      setError("Erreur lors de la récupération de l'adhérent");
    }
  };

  const fetchSeances = async () => {
    try {
      const response = await axios.get(`/api/seances/adherent/${id}/details`);
      setSeances(response.data || []);
    } catch (err) {
      console.error("Erreur lors de la récupération des séances :", err.response || err.message);
      setSeances([]); // Set empty array instead of setting error
    }
  };

  const fetchAbonnements = async () => {
    try {
      const response = await axios.get(`/api/abonnements/adherent/${id}`);
      setAbonnements(response.data || []);
    } catch (err) {
      console.error("Erreur lors de la récupération des abonnements :", err.response || err.message);
      setAbonnements([]); // Set empty array instead of setting error
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get(`/api/reservations/details/${id}`);
      setReservations(response.data || []);
    } catch (err) {
      console.error("Erreur lors de la récupération des réservations :", err.response || err.message);
      setReservations([]); // Set empty array instead of setting error
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([
        fetchAdherent(),
        fetchSeances(),
        fetchAbonnements(),
        fetchReservations()
      ]);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-lg font-medium text-gray-600 animate-pulse">Chargement...</div>
      </div>
    );
  }

  if (error || !adherent) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-lg font-medium text-red-600">
          {error || "Aucun adhérent trouvé"}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div className="flex items-center gap-4">
          <UserCircle className="w-10 h-10 text-teal-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Détails de l'Adhérent</h1>
            <p className="text-sm text-gray-500 mt-1">Informations personnelles, séances, abonnements et réservations</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/utilisateurs/adherents')}
          className="mt-4 sm:mt-0 border-teal-500 text-teal-700 hover:bg-teal-50 transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour à la liste
        </Button>
      </div>

      <Card className="mb-8 shadow-lg border-none bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50">
          <CardTitle className="text-2xl font-semibold text-gray-800">
            {adherent.prenom} {adherent.nom}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
            <div className="space-y-4">
              <p className="flex items-center gap-3 text-sm">
                <Mail className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Email :</span> {adherent.email}
              </p>
              <p className="flex items-center gap-3 text-sm">
                <Phone className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Téléphone :</span> {adherent.phone}
              </p>
            </div>
            <div className="space-y-4">
              <p className="flex items-center gap-3 text-sm">
                <CalendarDays className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Inscrit le :</span> {formatDate(adherent.created_at)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-8 shadow-lg border-none bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50">
          <CardTitle className="text-xl font-semibold text-gray-800">Séances</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {seances.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune séance trouvée.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="bg-gray-100 text-gray-800"><TableHead>Date</TableHead><TableHead>Heure</TableHead><TableHead>Cours</TableHead><TableHead>Coach</TableHead><TableHead>Emplacement</TableHead><TableHead>Prix (TND)</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
                <TableBody>{seances.map((seance) => (<TableRow key={seance.id} className="hover:bg-teal-50 transition-colors duration-150"><TableCell className="text-gray-700">{formatDate(seance.dateSeance)}</TableCell><TableCell className="text-gray-700">{formatTime(seance.heureDebut)} - {formatTime(seance.heureFin)}</TableCell><TableCell className="text-gray-700">{formatValue(seance.cours_nom)}</TableCell><TableCell className="text-gray-700">{formatValue(seance.coach_nom)}</TableCell><TableCell className="text-gray-700">{formatValue(seance.emplacement_nom)}</TableCell><TableCell className="text-gray-700">{formatValue(seance.prix)}</TableCell><TableCell><span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${seance.statut === 'confirmé' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{formatValue(seance.statut)}</span></TableCell></TableRow>))}</TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-8 shadow-lg border-none bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50">
          <CardTitle className="text-xl font-semibold text-gray-800">Abonnements</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {abonnements.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucun abonnement trouvé.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="bg-gray-100 text-gray-800"><TableHead>Pack</TableHead><TableHead>Cours</TableHead><TableHead>Date Début</TableHead><TableHead>Date Fin</TableHead><TableHead>Statut</TableHead><TableHead>Montant Total (TND)</TableHead><TableHead>Montant Payé (TND)</TableHead><TableHead>Montant Restant (TND)</TableHead><TableHead>Statut Facture</TableHead></TableRow></TableHeader>
                <TableBody>{abonnements.map((abonnement) => (<TableRow key={abonnement.id} className="hover:bg-teal-50 transition-colors duration-150"><TableCell className="text-gray-700">{formatValue(abonnement.pack_nom)}</TableCell><TableCell className="text-gray-700">{formatValue(abonnement.cours_nom)}</TableCell><TableCell className="text-gray-700">{formatDate(abonnement.date_debut)}</TableCell><TableCell className="text-gray-700">{formatDate(abonnement.date_fin)}</TableCell><TableCell className="text-gray-700">{formatValue(abonnement.statut)}</TableCell><TableCell className="text-gray-700">{formatValue(abonnement.montant_total)}</TableCell><TableCell className="text-gray-700">{formatValue(abonnement.montant_paye)}</TableCell><TableCell className="text-gray-700">{formatValue(abonnement.montant_restant)}</TableCell><TableCell><span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${abonnement.statut_facture === 'payée' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{formatValue(abonnement.statut_facture)}</span></TableCell></TableRow>))}</TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-lg border-none bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50">
          <CardTitle className="text-xl font-semibold text-gray-800">Réservations</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {reservations.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune réservation trouvée.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader><TableRow className="bg-gray-100 text-gray-800"><TableHead>Date</TableHead><TableHead>Heure</TableHead><TableHead>Client</TableHead><TableHead>Emplacement</TableHead><TableHead>Montant  (TND)</TableHead><TableHead>Statut Facture</TableHead><TableHead>Date Séance</TableHead><TableHead>Prix (TND)</TableHead><TableHead>Statut Séance</TableHead></TableRow></TableHeader>
                <TableBody>{reservations.map((reservation) => (<TableRow key={reservation.id} className="hover:bg-teal-50 transition-colors duration-150"><TableCell className="text-gray-700">{formatDate(reservation.date)}</TableCell><TableCell className="text-gray-700">{formatTime(reservation.start_time)} - {formatTime(reservation.end_time)}</TableCell><TableCell className="text-gray-700">{formatValue(reservation.clientName)}</TableCell><TableCell className="text-gray-700">{formatValue(reservation.emplacement_nom)}</TableCell><TableCell className="text-gray-700">{formatValue(reservation.montant_total)}</TableCell><TableCell className="text-gray-700">{formatValue(reservation.facture_statut)}</TableCell><TableCell className="text-gray-700">{formatDate(reservation.dateSeance)}</TableCell><TableCell className="text-gray-700">{formatValue(reservation.prix)}</TableCell><TableCell className="text-gray-700">{formatValue(reservation.seance_statut)}</TableCell></TableRow>))}</TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdherentDetails;