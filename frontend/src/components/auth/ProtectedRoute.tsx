import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requirePatient?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requirePatient = true }) => {
    const { isAuthenticated, loading, patientId } = useAuth();

    if (loading) {
        return <LoadingSpinner message="Checking authentication..." />;
    }

    if (!isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    if (requirePatient && !patientId) {
        return <Navigate to="/patients" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
