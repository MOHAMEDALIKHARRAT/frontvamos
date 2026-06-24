import { useEffect, useState } from "react";
import { Dumbbell, TrendingUp, Users, UserPlus } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import RecentProspects from "@/components/dashboard/RecentProspects";
import UpcomingEvents from "@/components/dashboard/UpcomingEvents";
import axios from "axios";

const Dashboard = () => {
  const [totalAdherents, setTotalAdherents] = useState(0);
  const [totalCours, setTotalCours] = useState(0);
  const [totalProspects, setTotalProspects] = useState(0); // Nouvel état pour les prospects

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const adherentsRes = await axios.get("/api/adherents/total");
        setTotalAdherents(adherentsRes.data.totalAdherents);

        const coursRes = await axios.get("/api/cours/count");
        setTotalCours(coursRes.data.total);

        const prospectsRes = await axios.get("/api/prospects/count"); // Appel API pour les prospects
        setTotalProspects(prospectsRes.data.total); // Mise à jour de l'état avec le nombre de prospects
      } catch (error) {
        console.error("Erreur lors de la récupération des statistiques :", error);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Bienvenue au Tableau de bord</h1>
        <p className="text-muted-foreground">
          Gérez votre complexe sportif en un coup d'œil
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Adhérents" 
          value={totalAdherents.toLocaleString()} 
          icon={Users} 
          trend={{ value: 12, isPositive: true }}
        />

        <StatCard 
          title="Nouveaux Prospects" 
          value={totalProspects.toLocaleString()} // Affichage dynamique des prospects
          icon={UserPlus} 
          trend={{ value: 8, isPositive: true }}
        />

        <StatCard 
          title="Cours Programmés" 
          value={totalCours.toLocaleString()} 
          icon={Dumbbell} 
          trend={{ value: 4, isPositive: true }}
        />

        <StatCard 
          title="Revenus Mensuels" 
          value="15 480 dt" 
          icon={TrendingUp} 
          trend={{ value: 5, isPositive: true }}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <RecentProspects />
        <UpcomingEvents />
      </div>
    </div>
  );
};

export default Dashboard;