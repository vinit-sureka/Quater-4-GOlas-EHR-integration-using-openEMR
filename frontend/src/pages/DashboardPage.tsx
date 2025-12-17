import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { patientAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Activity, Pill, FileText, Calendar } from 'lucide-react';
import type { Patient } from '../types/fhir.types';

const DashboardPage: React.FC = () => {
    const [patient, setPatient] = useState<Patient | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPatientData = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await patientAPI.getPatient();
            setPatient(data);
        } catch (err) {
            setError('Failed to load patient data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatientData();
    }, []);

    if (loading) return <LoadingSpinner message="Loading dashboard..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchPatientData} />;


    return (
        <Layout>
            <div className="max-w-7xl mx-auto animate-fadeIn">


                {/* Patient Info Card with Enhanced Design */}
                <div className="bg-white rounded-xl shadow-soft p-8 mb-8 border border-gray-100 hover:shadow-lg transition-shadow">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mr-3">
                            <FileText className="w-5 h-5 text-primary-600" />
                        </div>
                        Patient Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-lg p-5 border border-blue-200">
                            <p className="text-sm font-medium text-blue-700 mb-1">Date of Birth</p>
                            <p className="text-xl font-bold text-blue-900">{patient?.birthDate || 'N/A'}</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-lg p-5 border border-purple-200">
                            <p className="text-sm font-medium text-purple-700 mb-1">Gender</p>
                            <p className="text-xl font-bold text-purple-900 capitalize">{patient?.gender || 'N/A'}</p>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100/50 rounded-lg p-5 border border-green-200">
                            <p className="text-sm font-medium text-green-700 mb-1">Patient ID</p>
                            <p className="text-xl font-bold text-green-900">{patient?.id?.slice(0, 8) || 'N/A'}</p>
                        </div>
                    </div>
                </div>

                {/* Quick Access Cards with Enhanced Hover Effects */}
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Access</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <Link
                            to="/observations"
                            className="group bg-white rounded-xl shadow-soft p-6 card-hover border border-gray-100 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                        <Activity className="w-7 h-7 text-white" />
                                    </div>
                                    <div className="text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Observations</h3>
                                <p className="text-sm text-gray-600">View vital signs and lab results</p>
                            </div>
                        </Link>

                        <Link
                            to="/conditions"
                            className="group bg-white rounded-xl shadow-soft p-6 card-hover border border-gray-100 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                        <FileText className="w-7 h-7 text-white" />
                                    </div>
                                    <div className="text-red-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Conditions</h3>
                                <p className="text-sm text-gray-600">View diagnoses and health conditions</p>
                            </div>
                        </Link>

                        <Link
                            to="/medications"
                            className="group bg-white rounded-xl shadow-soft p-6 card-hover border border-gray-100 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                        <Pill className="w-7 h-7 text-white" />
                                    </div>
                                    <div className="text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Medications</h3>
                                <p className="text-sm text-gray-600">View current medications</p>
                            </div>
                        </Link>

                        <Link
                            to="/appointments"
                            className="group bg-white rounded-xl shadow-soft p-6 card-hover border border-gray-100 relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
                            <div className="relative">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                        <Calendar className="w-7 h-7 text-white" />
                                    </div>
                                    <div className="text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">Appointments</h3>
                                <p className="text-sm text-gray-600">Manage your appointments</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default DashboardPage;
