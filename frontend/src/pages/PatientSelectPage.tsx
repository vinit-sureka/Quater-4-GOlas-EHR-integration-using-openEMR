import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Users, Search, ChevronRight, LogOut } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import type { Patient } from '../types/fhir.types';

const PatientSelectPage: React.FC = () => {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState<string | null>(null);
    const navigate = useNavigate();
    const { checkAuth, logout } = useAuth();

    // Function to fetch patients
    const fetchPatients = async (query?: string) => {
        try {
            setLoading(true);
            setError(null);
            const data = await patientAPI.searchPatients(query);
            setPatients(data.entry?.map(e => e.resource!).filter(Boolean) || []);
        } catch (err: any) {
            console.error(err);
            setError('Failed to list patients. Ensure you have provider permissions.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchPatients(searchQuery);
    };

    const handleSelectPatient = async (patientId: string) => {
        try {
            setLoading(true);
            await patientAPI.selectPatient(patientId);
            await checkAuth(); // Refresh auth context with new patientId
            navigate('/dashboard');
        } catch (err) {
            setError('Failed to select patient');
            setLoading(false);
        }
    };

    const getPatientName = (p: Patient) => {
        return p.name?.[0]
            ? `${p.name[0].given?.join(' ')} ${p.name[0].family}`
            : 'Unnamed Patient';
    };

    if (loading && patients.length === 0) return <LoadingSpinner message="Loading patients..." />;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Users className="w-8 h-8 text-primary" />
                        <h1 className="text-xl font-bold text-gray-900">Patient Selection</h1>
                    </div>
                    <button
                        onClick={() => logout().then(() => navigate('/'))}
                        className="text-gray-600 hover:text-red-600 font-medium text-sm flex items-center"
                    >
                        <LogOut className="w-4 h-4 mr-1" /> Logout
                    </button>
                </div>
            </div>

            <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
                {/* Search Bar */}
                <form onSubmit={handleSearch} className="mb-8">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search patients by name..."
                            className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all outline-none"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <button
                            type="submit"
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-primary text-white px-4 py-1.5 rounded-md text-sm font-medium hover:bg-primary-600 transition-colors"
                        >
                            Search
                        </button>
                    </div>
                </form>

                {error && <ErrorMessage message={error} />}

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                            Available Patients ({patients.length})
                        </h2>
                    </div>

                    {patients.length > 0 ? (
                        <div className="divide-y divide-gray-100">
                            {patients.map((patient) => (
                                <button
                                    key={patient.id}
                                    onClick={() => handleSelectPatient(patient.id!)}
                                    className="w-full text-left px-6 py-4 hover:bg-blue-50 transition-colors flex items-center justify-between group"
                                >
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900 group-hover:text-primary transition-colors">
                                            {getPatientName(patient)}
                                        </h3>
                                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                                            <span>ID: {patient.id?.slice(0, 8)}</span>
                                            <span>•</span>
                                            <span>DOB: {patient.birthDate || 'N/A'}</span>
                                            <span>•</span>
                                            <span className="capitalize">{patient.gender || 'Unknown'}</span>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            No patients found. Try searching for a different name.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PatientSelectPage;
