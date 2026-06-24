import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom"; // ✅ Import de useNavigate
import { CalendarRange, Clock, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import axios from "axios";

const typeColors = {
  cours: "bg-blue-100 text-blue-800",
  événement: "bg-purple-100 text-purple-800",
};

const UpcomingEvents = () => {
  const [seances, setSeances] = useState([]);
  const navigate = useNavigate(); // ✅ Hook de navigation

  useEffect(() => {
    axios.get("/api/seances/details")
      .then((res) => {
        const today = new Date().toISOString().split("T")[0];
        const filtered = res.data.filter(seance => seance.dateSeance >= today);
        setSeances(filtered);
      })
      .catch((err) => console.error("Erreur lors du chargement des séances :", err));
  }, []);

  return (
    <div className="dashboard-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Événements à venir</h3>
        <Button variant="outline" size="sm" onClick={() => navigate("/calendrier")}>
          Calendrier
        </Button>
      </div>
      <div className="space-y-3">
        {seances.map((seance) => (
          <Card key={seance.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{seance.cours_nom}</h4>
                  <Badge variant="outline" className={typeColors[seance.statut || "cours"]}>
                    {seance.statut || "cours"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <CalendarRange className="h-4 w-4 mr-2" />
                    <span>{new Date(seance.dateSeance).toLocaleDateString('fr-FR')}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>{seance.heureDebut} - {seance.heureFin}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{seance.emplacement_nom}</span>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <span><strong>Coach :</strong> {seance.coach_nom}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default UpcomingEvents;
