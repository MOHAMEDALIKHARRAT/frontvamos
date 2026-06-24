import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge"; // Importer le composant Badge
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // Importer useNavigate

const RecentProspects = () => {
  const [prospects, setProspects] = useState([]);
  const navigate = useNavigate(); // Initialisation de useNavigate

  // Définir un tableau de couleurs basé sur le type d'action
  const typeColors = {
    'Appel': 'bg-red-500 text-white',
    'Email': 'bg-blue-500 text-white',
    'Réunion': 'bg-yellow-500 text-white', // Changer l'orange en jaune
    'Message': 'bg-green-500 text-white',
  };

  useEffect(() => {
    // Appel API pour récupérer les prospects avec leurs actions
    const fetchProspects = async () => {
      try {
        const response = await axios.get('/api/prospects/with-actions'); // Endpoint pour récupérer prospects avec actions
        setProspects(response.data); // Mise à jour des prospects avec les données de l'API
      } catch (error) {
        console.error('Error fetching prospects:', error);
      }
    };

    fetchProspects();
  }, []); // Le tableau vide [] signifie que cette fonction s'exécutera uniquement au montage du composant.

  const handleVoirTous = () => {
    // Redirige vers la page des prospects complets
    navigate('/prospects'); 
  };

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Prospects Récents</h3>
        <Button variant="outline" size="sm" onClick={handleVoirTous}> {/* Ajout de la redirection */}
          Voir tous
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Email</TableHead>
              <TableHead className="hidden md:table-cell">Téléphone</TableHead>
              <TableHead>Source</TableHead> {/* Colonne Source */}
              <TableHead>Action</TableHead> {/* Colonne Action */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {prospects.map((prospect) => (
              <TableRow key={prospect.id}> {/* Utilisation d'une clé unique */}
                <TableCell className="font-medium">{prospect.nom} {prospect.prenom}</TableCell>
                <TableCell>{prospect.email}</TableCell>
                <TableCell className="hidden md:table-cell">{prospect.telephone}</TableCell>
                <TableCell>{prospect.source}</TableCell> {/* Affichage de la source */}
                <TableCell>
                  <Badge variant="outline" className={typeColors[prospect.actionLabel] || 'pink'}>
                    {prospect.actionLabel} {/* Affichage de l'action avec badge coloré */}
                  </Badge>
                </TableCell> 
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default RecentProspects;
