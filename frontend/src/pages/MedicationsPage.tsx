import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { patientAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { Pill } from 'lucide-react';
import type { Bundle, MedicationRequest } from '../types/fhir.types';

const MedicationsPage: React.FC = () => {
    const [medications, setMedications] = useState<MedicationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchMedications = async () => {
        try {
            setLoading(true);
            setError(null);
            const data: Bundle<MedicationRequest> = await patientAPI.getMedications();
            setMedications(data.entry?.map(e => e.resource!).filter(Boolean) || []);
        } catch (err) {
            setError('Failed to load medications');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedications();
    }, []);

    if (loading) return <LoadingSpinner message="Loading medications..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchMedications} />;

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getMedicationName = (med: MedicationRequest) => {
        return med.medicationCodeableConcept?.text ||
            med.medicationCodeableConcept?.coding?.[0]?.display ||
            'Unknown Medication';
    };

    const getDosageInstructions = (med: MedicationRequest) => {
        return med.dosageInstruction?.[0]?.text || 'No dosage instructions available';
    };

    const getStatusColor = (status?: string) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return 'bg-green-100 text-green-800';
            case 'completed':
                return 'bg-blue-100 text-blue-800';
            case 'stopped':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <Pill className="w-8 h-8 mr-3 text-primary" />
                        Medications
                    </h1>
                    <p className="text-gray-600 mt-2">View your current medications and prescriptions</p>
                </div>

                {medications.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <Pill className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No medications found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {medications.map((med, index) => (
                            <div key={med.id || index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <Pill className="w-5 h-5 text-primary" />
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {getMedicationName(med)}
                                            </h3>
                                        </div>
                                        <p className="text-sm text-gray-600 mb-3">
                                            {getDosageInstructions(med)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <span className="text-sm text-gray-500">
                                        Prescribed: {formatDate(med.authoredOn)}
                                    </span>
                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(med.status)}`}>
                                        {med.status || 'Unknown'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default MedicationsPage;
