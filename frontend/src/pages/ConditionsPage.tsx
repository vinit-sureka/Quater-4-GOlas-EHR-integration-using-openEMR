import React, { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { patientAPI } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { FileText, AlertCircle, CheckCircle } from 'lucide-react';
import type { Bundle, Condition } from '../types/fhir.types';

const ConditionsPage: React.FC = () => {
    const [conditions, setConditions] = useState<Condition[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchConditions = async () => {
        try {
            setLoading(true);
            setError(null);
            const data: Bundle<Condition> = await patientAPI.getConditions();
            setConditions(data.entry?.map(e => e.resource!).filter(Boolean) || []);
        } catch (err) {
            setError('Failed to load conditions');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchConditions();
    }, []);

    if (loading) return <LoadingSpinner message="Loading conditions..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchConditions} />;

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const getConditionName = (condition: Condition) => {
        const codeText = condition.code?.text || condition.code?.coding?.[0]?.display;

        // Use code text if valid and not "unknown"
        if (codeText && codeText.toLowerCase() !== 'unknown') {
            return codeText;
        }

        // Fallback: Extract text from narrative div (e.g. <div>diabetes</div>)
        if (condition.text?.div) {
            // Strip HTML tags
            const text = condition.text.div.replace(/<[^>]*>?/gm, '').trim();
            if (text) return text;
        }

        return 'Unknown Condition';
    };

    const getClinicalStatus = (condition: Condition) => {
        return condition.clinicalStatus?.coding?.[0]?.code || 'unknown';
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active':
                return 'bg-red-100 text-red-800';
            case 'resolved':
                return 'bg-green-100 text-green-800';
            case 'inactive':
                return 'bg-gray-100 text-gray-800';
            default:
                return 'bg-yellow-100 text-yellow-800';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status.toLowerCase()) {
            case 'active':
                return <AlertCircle className="w-5 h-5 text-red-500" />;
            case 'resolved':
                return <CheckCircle className="w-5 h-5 text-green-500" />;
            default:
                return <FileText className="w-5 h-5 text-gray-500" />;
        }
    };

    return (
        <Layout>
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                        <FileText className="w-8 h-8 mr-3 text-primary" />
                        Conditions
                    </h1>
                    <p className="text-gray-600 mt-2">View your diagnoses and health conditions</p>
                </div>

                {conditions.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No conditions found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {conditions.map((condition, index) => {
                            const status = getClinicalStatus(condition);
                            return (
                                <div key={condition.id || index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-2">
                                                {getStatusIcon(status)}
                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    {getConditionName(condition)}
                                                </h3>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3">
                                                No notes available
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                        <span className="text-sm text-gray-500">
                                            Onset: {formatDate(condition.onsetDateTime)}
                                        </span>
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                                            {status}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default ConditionsPage;
