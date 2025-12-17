import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { patientAPI } from '../../services/api';
import type { Patient } from '../../types/fhir.types';

import {
    Home,
    Activity,
    FileText,
    Pill,
    Calendar,
    LogOut,
    Menu,
    X,
    AlertTriangle
} from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [patient, setPatient] = useState<Patient | null>(null);

    const fetchPatient = async () => {
        try {
            const data = await patientAPI.getPatient();
            setPatient(data);
        } catch (error) {
            console.error('Failed to fetch patient:', error);
        }
    };

    useEffect(() => {
        fetchPatient();
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const navItems = [
        { path: '/dashboard', icon: Home, label: 'Dashboard' },
        { path: '/observations', icon: Activity, label: 'Observations' },
        { path: '/conditions', icon: FileText, label: 'Conditions' },
        { path: '/medications', icon: Pill, label: 'Medications' },
        { path: '/allergies', icon: AlertTriangle, label: 'Allergies' },
        { path: '/appointments', icon: Calendar, label: 'Appointments' },
    ];


    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-10 border-b border-gray-200">
                <div className="px-4 sm:px-6 lg:px-8 py-3">
                    <div className="flex items-center justify-between">
                        {/* Left side - Logo and Menu */}
                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden p-2 rounded-md hover:bg-gray-100 transition-colors"
                            >
                                {sidebarOpen ? <X className="w-6 h-6 text-gray-600" /> : <Menu className="w-6 h-6 text-gray-600" />}
                            </button>
                            <div className="flex items-center space-x-2">
                                {/* <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center shadow-md">
                                    <Heart className="w-6 h-6 text-white" />
                                </div> */}
                                <h1 className="text-xl font-bold text-gray-900">OpenEMR Patient Portal</h1>
                            </div>
                        </div>

                        {/* Right side - Logout */}
                        <button
                            onClick={handleLogout}
                            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors border border-transparent hover:border-red-200"
                        >
                            <LogOut className="w-4 h-4" />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside
                    className={`
            fixed lg:static inset-y-0 left-0 z-20 w-64 bg-white border-r border-gray-200 
            transform transition-transform duration-200 ease-in-out lg:translate-x-0
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            mt-16 lg:mt-0
          `}
                >
                    {/* Patient Info */}
                    <div className="w-full p-4 border-b border-gray-200 bg-gradient-to-br from-primary-50 to-blue-50 flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
                            <span className="text-white font-bold text-lg">
                                {patient?.name?.[0]?.given?.[0]?.[0] || 'P'}
                            </span>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">
                                {patient?.name?.[0]
                                    ? `${patient.name[0].given?.join(' ')} ${patient.name[0].family}`
                                    : 'Loading...'}
                            </p>
                            <p className="text-xs text-gray-500 font-medium">Patient Portal</p>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="p-4 space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`
                    flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                    ${isActive
                                            ? 'bg-primary-600 text-black'
                                            : 'text-gray-700 hover:bg-gray-100'
                                        }
                  `}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>

            {/* Overlay for mobile */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-10 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}
        </div>
    );
};

export default Layout;
