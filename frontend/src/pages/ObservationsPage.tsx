import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { patientAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Activity } from 'lucide-react';
import type { Bundle, Observation } from '../types/fhir.types';

const ObservationsPage: React.FC = () => {
    const [observations, setObservations] = useState<Observation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchObservations = async () => {
        try {
            setLoading(true);
            setError(null);
            const data: Bundle<Observation> = await patientAPI.getObservations();
            setObservations(data.entry?.map(e => e.resource!).filter(Boolean) || []);
        } catch (err) {
            setError('Failed to load observations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchObservations();
    }, []);

    if (loading) return <LoadingSpinner message="Loading observations..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchObservations} />;

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getObservationName = (obs: Observation) => {
        return obs.code?.text || obs.code?.coding?.[0]?.display || 'Unknown';
    };

    const getObservationValue = (obs: Observation) => {
        if (obs.valueQuantity) {
            return `${obs.valueQuantity.value} ${obs.valueQuantity.unit || ''}`;
        }
        return 'N/A';
    };

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <Activity className="w-8 h-8 mr-3 text-primary" />
                        Observations
                    </h1>
                    <p className="text-gray-600 mt-2">View your vital signs and lab results</p>
                </div>

                {observations.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No observations found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {observations.map((obs, index) => (
                            <div key={obs.id || index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900 mb-1">
                                            {getObservationName(obs)}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            {formatDate(obs.effectiveDateTime)}
                                        </p>
                                    </div>
                                    <Activity className="w-5 h-5 text-blue-500" />
                                </div>

                                <div className="mt-4">
                                    <div className="text-2xl font-bold text-primary">
                                        {getObservationValue(obs)}
                                    </div>
                                    <div className="mt-2">
                                        <span className={`
                      inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${obs.status === 'final' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                    `}>
                                            {obs.status || 'Unknown'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default ObservationsPage;
