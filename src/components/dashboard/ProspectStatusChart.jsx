import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import axios from "axios";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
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

const ProspectStatusChart = () => {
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
              backgroundColor: "rgba(59, 130, 246, 0.8)",
              borderColor: "rgb(59, 130, 246)",
              borderWidth: 1,
              hoverBackgroundColor: "rgba(59, 130, 246, 1)",
              hoverBorderColor: "rgb(29, 78, 216)",
            },
          ],
        });
      } catch (err) {
        console.error("Erreur lors de la récupération des prospects (Bar):", err.message);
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
          font: { size: 14},
          color: "#1f2937",
        },
      },
      title: {
        display: true,
        text: "Fréquence des Prospects par Statut",
        font: { size: 18, weight: "bold" },
        color: "#1f2937",
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleFont: { size: 14 },
        bodyFont: { size: 12 },
        callbacks: {
          label: function(context) {
            return `${context.dataset.label}: ${context.parsed.y}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Nombre de Prospects",
          font: { size: 14 },
          color: "#1f2937",
        },
        grid: { color: "rgba(0, 0, 0, 0.1)" },
        ticks: {
          color: "#1f2937",
          stepSize: 1,
        },
      },
      x: {
        title: {
          display: true,
          text: "Statut",
          font: { size: 14 },
          color: "#1f2937",
        },
        grid: { display: false },
        ticks: { color: "#1f2937" },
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
          Statistiques des Prospects (Barre)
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
            <Bar data={chartData} options={chartOptions} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ProspectStatusChart;