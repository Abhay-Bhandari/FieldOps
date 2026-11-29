
import { useEffect, useRef } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  Outlet,
  useNavigate
} from "react-router-dom";

import TechnicianDashboard from "./components/WorkOrderList";
import WorkOrderDetails from "./components/WorkOrderDetails";
import InspectionForm from "./components/InspectionForm";
import SupervisorDashboard from "./components/SupervisorDashboard";
import SupervisorInspectionDetails from "./components/SupervisorInspectionDetails";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { syncPendingOperations } from "./services/syncService";

import "./App.css";

// Automatically synchronize pending operations
function SyncManager() {
  const syncing = useRef(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    async function performSync() {
      if (!navigator.onLine || syncing.current) {
        return;
      }

      syncing.current = true;

      try {
        const result = await syncPendingOperations();
        console.log("Automatic sync:", result.message);
      } catch (error) {
        console.error("Automatic synchronization failed:", error);
      } finally {
        syncing.current = false;
      }
    }

    performSync();

    window.addEventListener("online", performSync);
    window.addEventListener("fieldops:sync-needed", performSync);

    return () => {
      window.removeEventListener("online", performSync);
      window.removeEventListener("fieldops:sync-needed", performSync);
    };
  }, [user]);

  return null;
}

// Common application header
function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="app-header">
      <div className="app-header-container">

        <NavLink
          to={user.role === "SUPERVISOR" ? "/supervisor" : "/"}
          className="brand"
        >
          <div className="brand-icon">F</div>

          <div className="brand-text">
            <span className="brand-name">FieldOps</span>
            <span className="brand-tagline">
              FIELD SERVICE MANAGEMENT
            </span>
          </div>
        </NavLink>

        <nav className="main-navigation">

          {user.role === "TECHNICIAN" && (
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">▦</span>
              Technician
            </NavLink>
          )}

          {user.role === "SUPERVISOR" && (
            <NavLink
              to="/supervisor"
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <span className="nav-icon">◈</span>
              Supervisor
            </NavLink>
          )}

          <span className="user-name">
            {user.name}
          </span>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </nav>

      </div>
    </header>
  );
}

// Layout for authenticated pages
function ProtectedLayout() {
  return (
    <>
      <SyncManager />
      <AppHeader />

      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>

          <Route path="/login" element={<Login />} />

          <Route element={
            <ProtectedRoute>
              <ProtectedLayout />
            </ProtectedRoute>
          }>

            {/* Technician routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute allowedRole="TECHNICIAN">
                  <TechnicianDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/work-orders/:id"
              element={
                <ProtectedRoute allowedRole="TECHNICIAN">
                  <WorkOrderDetails />
                </ProtectedRoute>
              }
            />

            <Route
              path="/work-orders/:id/inspection"
              element={
                <ProtectedRoute allowedRole="TECHNICIAN">
                  <InspectionForm />
                </ProtectedRoute>
              }
            />

            {/* Supervisor routes */}
            <Route
              path="/supervisor"
              element={
                <ProtectedRoute allowedRole="SUPERVISOR">
                  <SupervisorDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/supervisor/inspections/:id"
              element={
                <ProtectedRoute allowedRole="SUPERVISOR">
                  <SupervisorInspectionDetails />
                </ProtectedRoute>
              }
            />

          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
