import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft, Mail, Phone, CalendarDays, Euro, Percent, UserCircle
} from "lucide-react";
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const CoachDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [coach, setCoach] = useState(null);
  const [seancesByMonth, setSeancesByMonth] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const formatTime = (timeStr) => (timeStr ? timeStr.slice(0, 5) : '');

  useEffect(() => {
    const fetchCoachDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/coaches/${id}`);
        setCoach(response.data);
      } catch {
        setError("Erreur lors de la récupération des détails du coach");
      } finally {
        setLoading(false);
      }
    };
    fetchCoachDetails();
  }, [id]);

  useEffect(() => {
    const fetchSeancesByMonth = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/coaches/${id}/seances/${year}`);
        setSeancesByMonth(response.data.seancesByMonth);
      } catch {
        setError("Erreur lors de la récupération des séances");
      } finally {
        setLoading(false);
      }
    };
    fetchSeancesByMonth();
  }, [id, year]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-lg font-medium text-gray-600 animate-pulse">Chargement...</div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-lg font-medium text-red-600">{error}</div>
      </div>
    );
  }
  if (!coach) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-lg font-medium text-gray-600">Aucun coach trouvé</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div className="flex items-center gap-4">
          <UserCircle className="w-10 h-10 text-teal-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Détails du Coach</h1>
            <p className="text-sm text-gray-500 mt-1">Informations personnelles et séances du coach</p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => navigate('/utilisateurs/coachs')}
          className="mt-4 sm:mt-0 border-teal-500 text-teal-700 hover:bg-teal-50 transition-colors duration-200"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Retour à la liste
        </Button>
      </div>

      {/* Informations coach */}
      <Card className="mb-8 shadow-lg border-none bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50">
          <CardTitle className="text-2xl font-semibold text-gray-800">
            {coach.prenom} {coach.nom}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-700">
            <div className="space-y-4">
              <p className="flex items-center gap-3 text-sm">
                <Mail className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Email :</span> {coach.email}
              </p>
              <p className="flex items-center gap-3 text-sm">
                <Phone className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Téléphone :</span> {coach.phone}
              </p>
              <p className="flex items-center gap-3 text-sm">
                <Euro className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Type de salaire :</span>
                {coach.salary_type === 'hourly' ? 'Horaire' : 'Commission'}
              </p>
            </div>
            <div className="space-y-4">
              <p className="flex items-center gap-3 text-sm">
                <Euro className="w-5 h-5 text-green-600" />
                <span className="font-medium">Taux horaire :</span>
                {coach.hourly_rate ? `${coach.hourly_rate} TND/h` : 'N/A'}
              </p>
              <p className="flex items-center gap-3 text-sm">
                <Percent className="w-5 h-5 text-yellow-600" />
                <span className="font-medium">Commission :</span>
                {coach.commission_rate ? `${coach.commission_rate}%` : 'N/A'}
              </p>
              <p className="flex items-center gap-3 text-sm">
                <CalendarDays className="w-5 h-5 text-teal-600" />
                <span className="font-medium">Créé le :</span> {formatDate(coach.created_at)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filtre année */}
      <div className="flex items-center gap-4 mb-6">
        <label className="text-sm font-medium text-gray-700">Année :</label>
        <Select onValueChange={setYear} value={year}>
          <SelectTrigger className="w-48 border-teal-500 text-gray-800 focus:ring-teal-500">
            <SelectValue placeholder="Choisir une année" />
          </SelectTrigger>
          <SelectContent className="bg-white shadow-lg rounded-md">
            {[...Array(5)].map((_, i) => {
              const y = new Date().getFullYear() - 2 + i;
              return (
                <SelectItem key={y} value={y.toString()} className="hover:bg-teal-50">
                  {y}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {/* Séances */}
      <Card className="shadow-lg border-none bg-white rounded-xl overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50">
          <CardTitle className="text-xl font-semibold text-gray-800">
            Séances et Salaires - {year}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-8">
          {seancesByMonth.length === 0 ? (
            <p className="text-gray-500 text-sm">Aucune séance trouvée pour cette année.</p>
          ) : (
            seancesByMonth.map((monthData) => (
              <div key={monthData.mois} className="border-b border-gray-200 pb-6 last:border-b-0">
                <h3 className="text-lg font-bold text-gray-900 capitalize mb-3">
                  {new Date(0, monthData.mois - 1).toLocaleString('fr-FR', { month: 'long' })}
                </h3>
                <p className="text-sm font-medium text-gray-700 mb-4">
                  <strong>Salaire :</strong>{' '}
                  <span className="text-green-600">{monthData.salaire.toFixed(2)} TND</span>
                </p>
                {monthData.seances.length === 0 ? (
                  <p className="text-gray-500 text-sm">Aucune séance ce mois-ci.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-100 text-gray-800">
                          <TableHead>Nom</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Début</TableHead>
                          <TableHead>Fin</TableHead>
                          <TableHead>Cours</TableHead>
                          <TableHead>Emplacement</TableHead>
                          <TableHead>Prix</TableHead>
                          <TableHead>Statut</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {monthData.seances.map((seance) => (
                          <TableRow
                            key={seance.id}
                            className="hover:bg-teal-50 transition-colors duration-150"
                          >
                            <TableCell className="text-gray-700">{seance.nom}</TableCell>
                            <TableCell className="text-gray-700">{formatDate(seance.dateSeance)}</TableCell>
                            <TableCell className="text-gray-700">{formatTime(seance.heureDebut)}</TableCell>
                            <TableCell className="text-gray-700">{formatTime(seance.heureFin)}</TableCell>
                            <TableCell className="text-gray-700">{seance.cours_nom}</TableCell>
                            <TableCell className="text-gray-700">{seance.emplacement_nom}</TableCell>
                            <TableCell className="text-gray-700">{seance.prix} TND</TableCell>
                            <TableCell>
                              <span
                                className={`inline-block px-3 py-1 text-xs font-semibold rounded-full ${
                                  seance.statut === 'confirmed'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {seance.statut}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CoachDetails;