import React, { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ObservationsPage from './pages/ObservationsPage';
import ConditionsPage from './pages/ConditionsPage';
import MedicationsPage from './pages/MedicationsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import AllergiesPage from './pages/AllergiesPage';
import PatientSelectPage from './pages/PatientSelectPage';

const AppRoutes: React.FC = () => {
  const { isAuthenticated, checkAuth, patientId } = useAuth();
  const [searchParams] = useSearchParams();

  // Guard so the toast can only fire once per mount (handles StrictMode + rerenders)
  const loginToastShownRef = useRef(false);

  useEffect(() => {
    const loginStatus = searchParams.get('login');

    if (loginStatus === 'success' && !loginToastShownRef.current) {
      loginToastShownRef.current = true;
      // Give the toast a stable ID to prevent duplicates, just in case
      toast.success('Successfully logged in!', { id: 'login-success' });

      // Re-validate auth (may trigger a rerender, but the ref prevents a second toast)
      checkAuth();

      // Clean up URL and go to patient selection
      window.history.replaceState({}, '', '/patients');
    }
  }, [searchParams, checkAuth]);

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? (
            patientId ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/patients" replace />
            )
          ) : (
            <LoginPage />
          )
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/observations"
        element={
          <ProtectedRoute>
            <ObservationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/conditions"
        element={
          <ProtectedRoute>
            <ConditionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/medications"
        element={
          <ProtectedRoute>
            <MedicationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/appointments"
        element={
          <ProtectedRoute>
            <AppointmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/allergies"
        element={
          <ProtectedRoute>
            <AllergiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients"
        element={
          <ProtectedRoute requirePatient={false}>
            <PatientSelectPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
