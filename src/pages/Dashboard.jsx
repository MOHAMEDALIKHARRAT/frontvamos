import { useEffect, useState } from "react";
import { Dumbbell, TrendingUp, Users, UserPlus } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import RecentProspects from "@/components/dashboard/RecentProspects";
import UpcomingEvents from "@/components/dashboard/UpcomingEvents";
import axios from "axios";

const Dashboard = () => {
  const [totalAdherents, setTotalAdherents] = useState(0);
  const [totalCours, setTotalCours] = useState(0);
  const [totalProspects, setTotalProspects] = useState(0);
  const [monthlyRevenue, setMonthlyRevenue] = useState(0); // New state for monthly revenue

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Get current year and month
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1; // getMonth() is 0-based, so add 1

        // Fetch total adherents
        const adherentsRes = await axios.get("/api/adherents/total");
        setTotalAdherents(adherentsRes.data.totalAdherents);

        // Fetch total courses
        const coursRes = await axios.get("/api/cours/count");
        setTotalCours(coursRes.data.total);

        // Fetch total prospects
        const prospectsRes = await axios.get("/api/prospects/count");
        setTotalProspects(prospectsRes.data.total);

        // Fetch monthly subscription total
        const subscriptionRes = await axios.get(`/api/abonnements/total/${currentYear}/${currentMonth}`);
        const subscriptionTotal = subscriptionRes.data.total_price || 0;

        // Fetch monthly reservation total
        const reservationRes = await axios.get(`/api/reservations/total/${currentYear}/${currentMonth}`);
        const reservationTotal = reservationRes.data.total_price || 0;

        // Calculate total monthly revenue
        const totalRevenue = subscriptionTotal + reservationTotal;
        setMonthlyRevenue(totalRevenue);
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
          
        />

        <StatCard 
          title="Nouveaux Prospects" 
          value={totalProspects.toLocaleString()}
          icon={UserPlus} 
         
        />

        <StatCard 
          title="Cours Programmés" 
          value={totalCours.toLocaleString()} 
          icon={Dumbbell} 
          
        />

        <StatCard 
          title="Revenus Mensuels" 
          value={`${monthlyRevenue.toLocaleString('fr-FR', { style: 'currency', currency: 'TND' })}`} 
          icon={TrendingUp} 
         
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