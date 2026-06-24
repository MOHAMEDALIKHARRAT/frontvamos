import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Pie } from "react-chartjs-2";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import axios from "axios";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

const statusList = [
  { id: 1, label: "Nouveau" },
  { id: 2, label: "Intéressé" },
  { id: 3, label: "Contacté" },
  { id: 4, label: "Inscrit" },
  { id: 5, label: "Abandonné" },
];

const ProspectStatusPieChart = () => {
  const [chartData, setChartData] = useState({
    labels: statusList.map(status => status.label),
    datasets: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProspectStats = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/prospects/with-actions`);

        const prospects = response.data.map(p => ({
          id: p.id.toString(),
          actionId: p.actionId,
        }));

        const statusCounts = statusList.map(status => {
          const count = prospects.filter(p => p.actionId === status.id).length;
          return count;
        });

        setChartData({
          labels: statusList.map(status => status.label),
          datasets: [
            {
              label: "Nombre de Prospects",
              data: statusCounts,
              backgroundColor: [
                "rgba(59, 130, 246, 0.8)", // Nouveau: Blue
                "rgba(34, 197, 94, 0.8)",  // Intéressé: Green
                "rgba(234, 179, 8, 0.8)",  // Contacté: Yellow
                "rgba(147, 51, 234, 0.8)", // Inscrit: Purple
                "rgba(239, 68, 68, 0.8)",  // Abandonné: Red
              ],
              borderColor: [
                "rgb(59, 130, 246)",
                "rgb(34, 197, 94)",
                "rgb(234, 179, 8)",
                "rgb(147, 51, 234)",
                "rgb(239, 68, 68)",
              ],
              borderWidth: 1,
              hoverBackgroundColor: [
                "rgba(59, 130, 246, 1)",
                "rgba(34, 197, 94, 1)",
                "rgba(234, 179, 8, 1)",
                "rgba(147, 51, 234, 1)",
                "rgba(239, 68, 68, 1)",
              ],
              hoverBorderColor: [
                "rgb(29, 78, 216)",
                "rgb(22, 163, 74)",
                "rgb(202, 138, 4)",
                "rgb(126, 34, 206)",
                "rgb(220, 38, 38)",
              ],
            },
          ],
        });
      } catch (err) {
        console.error("Erreur lors de la récupération des prospects (Pie):", err.message);
        setError("Impossible de charger les statistiques des prospects.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProspectStats();
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: { size: 9},
          color: "#1f2937",
        },
      },
      title: {
        display: true,
        text: "Répartition des Prospects par Statut",
        font: { size: 18, weight: "bold" },
        color: "#1f2937",
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleFont: { size: 14 },
        bodyFont: { size: 12 },
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((sum, val) => sum + val, 0);
            const value = context.parsed;
            const percentage = total ? ((value / total) * 100).toFixed(1) : 0;
            return `${context.label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
    animation: {
      duration: 800,
      easing: "easeOutCubic",
    },
  };

  return (
    <Card className="shadow-md border border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-gray-800">
          Statistiques des Prospects (Cercle)
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center text-muted-foreground">
            Chargement des statistiques...
          </div>
        ) : error ? (
          <div className="text-center text-red-600">
            {error}
          </div>
        ) : (
          <div className="h-72">
            <Pie data={chartData} options={chartOptions} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProspectStatusPieChart;