import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { appointmentAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Calendar, Clock, User } from 'lucide-react';
import type { Bundle, Appointment } from '../types/fhir.types';

const AppointmentsPage: React.FC = () => {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAppointments = async () => {
        try {
            setLoading(true);
            setError(null);
            const data: Bundle<Appointment> = await appointmentAPI.getAppointments();
            console.log(data);
            setAppointments(data.entry?.map(e => e.resource!).filter(Boolean) || []);
        } catch (err) {
            setError('Failed to load appointments');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    if (loading) return <LoadingSpinner message="Loading appointments..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchAppointments} />;

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const formatTime = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getProvider = (appointment: Appointment) => {
        return appointment.participant?.[0]?.actor?.display || 'Unknown Provider';
    };

    const getStatusColor = (status?: string) => {
        switch (status?.toLowerCase()) {
            case 'booked':
                return 'bg-blue-100 text-blue-800';
            case 'fulfilled':
                return 'bg-green-100 text-green-800';
            case 'cancelled':
                return 'bg-red-100 text-red-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const isPastAppointment = (dateString?: string) => {
        if (!dateString) return false;
        return new Date(dateString) < new Date();
    };

    const upcomingAppointments = appointments.filter(apt => !isPastAppointment(apt.start));
    const pastAppointments = appointments.filter(apt => isPastAppointment(apt.start));

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <Calendar className="w-8 h-8 mr-3 text-primary" />
                        Appointments
                    </h1>
                    <p className="text-gray-600 mt-2">View and manage your appointments</p>
                </div>

                {appointments.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No appointments found</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Upcoming Appointments */}
                        {upcomingAppointments.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Appointments</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {upcomingAppointments.map((apt, index) => (
                                        <div key={apt.id || index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <Calendar className="w-5 h-5 text-primary" />
                                                        <h3 className="text-lg font-semibold text-gray-900">
                                                            {formatDate(apt.start)}
                                                        </h3>
                                                    </div>
                                                    <div className="space-y-2 text-sm text-gray-600">
                                                        <div className="flex items-center space-x-2">
                                                            <Clock className="w-4 h-4" />
                                                            <span>{formatTime(apt.start)} - {formatTime(apt.end)}</span>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <User className="w-4 h-4" />
                                                            <span>{getProvider(apt)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                                <span className="text-sm text-gray-500">
                                                    Status:
                                                </span>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                                                    {apt.status || 'Unknown'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Past Appointments */}
                        {pastAppointments.length > 0 && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">Past Appointments</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {pastAppointments.map((apt, index) => (
                                        <div key={apt.id || index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow opacity-75">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <Calendar className="w-5 h-5 text-gray-400" />
                                                        <h3 className="text-lg font-semibold text-gray-700">
                                                            {formatDate(apt.start)}
                                                        </h3>
                                                    </div>
                                                    <div className="space-y-2 text-sm text-gray-600">
                                                        <div className="flex items-center space-x-2">
                                                            <Clock className="w-4 h-4" />
                                                            <span>{formatTime(apt.start)} - {formatTime(apt.end)}</span>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <User className="w-4 h-4" />
                                                            <span>{getProvider(apt)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                                <span className="text-sm text-gray-500">
                                                    Status:
                                                </span>
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                                                    {apt.status || 'Unknown'}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default AppointmentsPage;
