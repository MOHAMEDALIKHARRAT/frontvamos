import { useEffect, useState } from "react";
import { Dumbbell, TrendingUp, Users, UserPlus } from "lucide-react";
import StatCard from "@/components/dashboard/StatCard";
import RecentProspects from "@/components/dashboard/RecentProspects";
import UpcomingEvents from "@/components/dashboard/UpcomingEvents";
import axios from "axios";
import ProspectStatusChart from "@/components/dashboard/ProspectStatusChart";
import ProspectStatusPieChart from "@/components/dashboard/ProspectStatusPieChart";
const CoachDashboard = () => {
  const [totalAdherents, setTotalAdherents] = useState(0);
  const [totalCours, setTotalCours] = useState(0);
  const [totalProspects, setTotalProspects] = useState(0);
  

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;

        const adherentsRes = await axios.get("/api/adherents/total");
        setTotalAdherents(adherentsRes.data.totalAdherents || 0);

        const coursRes = await axios.get("/api/cours/count");
        setTotalCours(coursRes.data.total || 0);

        const prospectsRes = await axios.get("/api/prospects/count");
        setTotalProspects(prospectsRes.data.total || 0);

        
      } catch (error) {
        console.error("Erreur lors de la récupération des statistiques :", error);
      }
    };

    fetchStats();
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Coach Dashboard</h1>
        <p className="text-muted-foreground">
          View all courses and events
        </p>
      </div>
             <div className="grid gap- md:grid-cols-2 lg:grid-cols-4.5">
              <StatCard 
                title="Total Adherents" 
                value={totalAdherents.toLocaleString()} 
                icon={Users} 
               
              />
              <StatCard 
                title="New Prospects" 
                value={totalProspects.toLocaleString()} 
                icon={UserPlus} 
                
              />
              
               
            </div>
             <div className="grid gap-6 md:grid-cols-2">
                    <ProspectStatusChart />
                    <ProspectStatusPieChart />
                  </div>
            <div className="grid gap-6 md:grid-cols-2">
              <RecentProspects />
              <UpcomingEvents />
            </div>
          </div>
        );
      };

export default CoachDashboard;