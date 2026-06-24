import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Reservation from "./pages/Reservation";
import AppLayout from "./components/layout/AppLayout";
import DashboardRouter from "./pages/DashboardRouter";
import PrincipalContainer from "./pages/principal";
import DepensesPage from "./pages/principal/DepensesPage";
import CalendrierRouter from "./pages/calendrier/calendrier.jsx";
import CalendarPage from "./pages/Calendar";
import EcoleRouter from "./pages/ecole/EcoleRouter";
import GroupeRouter from "./pages/groupe";
// ✅ Imports Prospects - CORRECTION DES CHEMINS
import Prospects from "./pages/users/Prospect/Prospects";
import AddProspect from "./pages/users/Prospect/AddProspect";
import EditProspect from "./pages/users/Prospect/EditProspect";
import AdherentsList from "./pages/users/Adherent/AdherentsList";
import AddAdherent from "./pages/users/Adherent/AddAdherent";
import EditAdherent from "./pages/users/Adherent/EditAdherent";
import AdherentDetails from "./pages/users/Adherent/AdherentDetails";
import CoachList from "./pages/users/Coach/CoachList";
import AddCoach from "./pages/users/Coach/AddCoach";
import EditCoach from "./pages/users/Coach/EditCoach";
import CoachDetails from "./pages/users/Coach/CoachDetails";
import CoachProfile from "./pages/users/Coach/CoachProfile";
import AddEmployee from "./pages/users/Employee/AddEmployee";
import EditEmployee from "./pages/users/Employee/EditEmployee";
import EmployeeList from "./pages/users/Employee/EmployeeList";
import UserList from "./pages/users/user/UserList";
import NotFound from "./pages/NotFound";
import Login from "./pages/authentification/login";
import Register from "./pages/authentification/register";
import Abonnement from "./pages/Abonnement";
import PackRouter from "./pages/Pack";
import AbonnementsRouter from "./pages/Abonnements";
import Welcome from "./pages/Welcome";
import FormPage from "./pages/FormPage";
import ProfileContainer from "./pages/profile";
import InvoiceDetails from "./components/facture/InvoiceDetails.jsx";
import JournalierContainer from "./pages/journalier/JournalierContainer.jsx";
import AdherentsPage from "./pages/ecole/BoxCard/AdherentsPage.jsx";
import PresenceCoach from "./pages/users/Coach/PresenceCoach.jsx";
import RecettePage from "./pages/recette/RecettePage.jsx";
import SmsLogsPage from "./pages/sms/SmsLogsPage.jsx";
import SmsGroupePage from "./pages/sms/SmsGroupePage.jsx";
import NotificationsPage from "./pages/Notifications";
import Home from "./pages/partie-publique/Home";
import PublicLayout from "./pages/partie-publique/PublicLayout";
import FootballAcademie from "./pages/partie-publique/academie/FootballAcademie";
import BasketballAcademie from "./pages/partie-publique/academie/BasketballAcademie";
import PadelAcademie from "./pages/partie-publique/academie/PadelAcademie";
import TennisAcademie from "./pages/partie-publique/academie/TennisAcademie";
import { SnackbarProvider } from "./contexts/SnackbarContext";

const queryClient = new QueryClient();

// Fonction utilitaire pour vérifier le rôle
const getUserRole = () => localStorage.getItem('userRole');
const getAdherentId = () => localStorage.getItem("Adherent");
const isAuthenticated = () => !!localStorage.getItem("authToken");

// ProtectedRoute component qui gère tous les rôles
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const location = useLocation();
  const userRole = getUserRole();
  const adherentId = getAdherentId();
  const auth = isAuthenticated();

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  if (userRole === 'client') {
    const isOnOwnProfile = location.pathname === `/profileAderent/${adherentId}`;
    if (!isOnOwnProfile) {
      return <Navigate to={`/profileAderent/${adherentId}`} replace />;
    }
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    switch (userRole) {
      case 'client':
        return <Navigate to={`/profileAderent/${adherentId}`} replace />;
      default:
        return <Navigate to="/principal" replace />;
    }
  }

  return children;
};

// Routes spécifiques
const AdminRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin', 'recepcioniste']}>
    {children}
  </ProtectedRoute>
);

const CoachRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['coach', 'admin', 'recepcioniste']}>
    {children}
  </ProtectedRoute>
);

const AdminReceptionistRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin', 'recepcioniste']}>
    {children}
  </ProtectedRoute>
);

const AdminCoachRoute = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin', 'coach']}>
    {children}
  </ProtectedRoute>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <SnackbarProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/academie/football" element={<FootballAcademie />} />
              <Route path="/academie/basketball" element={<BasketballAcademie />} />
              <Route path="/academie/padel" element={<PadelAcademie />} />
              <Route path="/academie/tennis" element={<TennisAcademie />} />
            </Route>
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/form" element={<FormPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/utilisateurs/register" element={<Register />} />

            {/* Routes du profil */}
            <Route
              path="/profile/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProfileContainer />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profileAderent/:id"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ProfileContainer />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* ✅ Routes Prospects - CORRIGÉES */}
            <Route
              path="/prospects"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <Prospects />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />
            <Route
              path="/prospects/add"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <AddProspect />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />
            <Route
              path="/prospects/edit/:id"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <EditProspect />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />

            {/* Routes Admin */}
            <Route
              path="/utilisateurs/adherents"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AdherentsList />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/adherents/add"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AddAdherent />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/adherents/edit/:id"
              element={
                <AdminRoute>
                  <AppLayout>
                    <EditAdherent />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/adherents/details/:id"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AdherentDetails />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/users"
              element={
                <AdminRoute>
                  <AppLayout>
                    <UserList />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/employees"
              element={
                <AdminRoute>
                  <AppLayout>
                    <EmployeeList />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/employees/add"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AddEmployee />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/utilisateurs/employees/edit/:id"
              element={
                <AdminRoute>
                  <AppLayout>
                    <EditEmployee />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/pack"
              element={
                <AdminRoute>
                  <AppLayout>
                    <PackRouter />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/abonnements"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AbonnementsRouter />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/depenses"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <DepensesPage />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />
            <Route
              path="/Journalier"
              element={
                <AdminRoute>
                  <AppLayout>
                    <JournalierContainer />
                  </AppLayout>
                </AdminRoute>
              }
            />
            <Route
              path="/ecole/:idEcole"
              element={
                <CoachRoute>
                  <AppLayout>
                    <EcoleRouter />
                  </AppLayout>
                </CoachRoute>
              }
            />
            <Route
              path="/groupe/:idGroupe/ecole/:idEcole"
              element={
                <CoachRoute>
                  <AppLayout>
                    <GroupeRouter />
                  </AppLayout>
                </CoachRoute>
              }
            />
            <Route
              path="/ecole/:ecole_id/groupe/:id/adherents"
              element={
                <AdminRoute>
                  <AppLayout>
                    <AdherentsPage />
                  </AppLayout>
                </AdminRoute>
              }
            />

            {/* Routes Admin & Coach */}
            <Route
              path="/utilisateurs/coachs"
              element={
                <AdminCoachRoute>
                  <AppLayout>
                    <CoachList />
                  </AppLayout>
                </AdminCoachRoute>
              }
            />
            <Route
              path="/utilisateurs/coachs/add"
              element={
                <AdminCoachRoute>
                  <AppLayout>
                    <AddCoach />
                  </AppLayout>
                </AdminCoachRoute>
              }
            />
            <Route
              path="/utilisateurs/coachs/edit/:id"
              element={
                <AdminCoachRoute>
                  <AppLayout>
                    <EditCoach />
                  </AppLayout>
                </AdminCoachRoute>
              }
            />
            <Route
              path="/utilisateurs/coachs/details/:id"
              element={
                <AdminCoachRoute>
                  <CoachDetails />
                </AdminCoachRoute>
              }
            />
            <Route
              path="/utilisateurs/coachs/profile/:id"
              element={
                <AdminCoachRoute>
                  <AppLayout>
                    <CoachProfile />
                  </AppLayout>
                </AdminCoachRoute>
              }
            />
            <Route
              path="/utilisateurs/coachs/presence"
              element={
                <CoachRoute>
                  <AppLayout>
                    <PresenceCoach />
                  </AppLayout>
                </CoachRoute>
              }
            />

            {/* Routes Admin, Coach & Receptionist */}
            <Route
              path="/principal"
              element={
                <ProtectedRoute allowedRoles={['admin', 'coach', 'recepcioniste']}>
                  <AppLayout>
                    <PrincipalContainer />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin', 'coach', 'recepcioniste']}>
                  <AppLayout>
                    <DashboardRouter />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendrier"
              element={
                <ProtectedRoute allowedRoles={['admin', 'coach', 'recepcioniste']}>
                  <AppLayout>
                    <CalendarPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendrier/:id/:nombreTerrains/:duree_seance/:nombre_seances/:date_ouverture/:date_fermeture/:prix"
              element={
                <ProtectedRoute allowedRoles={['admin', 'coach', 'recepcioniste']}>
                  <AppLayout>
                    <CalendrierRouter />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/calendrier/:id/:nombreTerrains/:duree_seance/:nombre_seances/:date_ouverture/:prix"
              element={
                <ProtectedRoute allowedRoles={['admin', 'coach', 'recepcioniste']}>
                  <AppLayout>
                    <CalendrierRouter />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/abonnement"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <Abonnement />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />
            <Route
              path="/reservation"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <Reservation />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />
            <Route
              path="/RecettesParEcole"
              element={
                <AdminReceptionistRoute>
                  <AppLayout>
                    <RecettePage />
                  </AppLayout>
                </AdminReceptionistRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute allowedRoles={['admin', 'recepcioniste']}>
                  <AppLayout>
                    <NotificationsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Routes Admin seulement */}
            <Route
              path="/sms-logs"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <SmsLogsPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/sms-groupe"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AppLayout>
                    <SmsGroupePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/vente"
              element={
                <AdminRoute>
                  <AppLayout>
                    <div>Vente</div>
                  </AppLayout>
                </AdminRoute>
              }
            />

            {/* Factures */}
            <Route
              path="/factures/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'recepcioniste', 'client']}>
                  <AppLayout>
                    <InvoiceDetails />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* 404 - Not Found */}
            <Route
              path="*"
              element={
                <ProtectedRoute>
                  <NotFound />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </SnackbarProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;