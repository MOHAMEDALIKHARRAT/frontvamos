import { Navigate } from "react-router-dom";
import AdminDashboard from "./AdminDashboard";
import RecepcionisteDashboard from "./RecepcionisteDashboard";
import CoachDashboard from "./CoachDashboard";

const DashboardRouter = () => {
  const role = localStorage.getItem('userRole')?.toLowerCase();


  if (!role) {
    return <Navigate to="/" replace />;
  }

  switch (role) {
    case 'admin':
      return <AdminDashboard />;
    case 'recepcioniste':
      return <RecepcionisteDashboard />;
    case 'coach':
      return <CoachDashboard />;
    default:
      return <Navigate to="/" replace />;
  }
};

export default DashboardRouter;