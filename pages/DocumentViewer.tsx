import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, FileText, Download, Share2, Printer, AlertTriangle, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { apiClient } from '../api/client';
import { AuditDetail, AuditStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const DocumentViewer: React.FC = () => {
    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [details, setDetails] = useState<AuditDetail | null>(null);

    const companyId = location.state?.companyId;

    useEffect(() => {
        if (id && companyId) {
            apiClient.getDocumentAuditDetails(companyId, id)
                .then(setDetails)
                .catch(err => console.error("Failed to fetch doc details", err))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [id, companyId]);

    if (loading) return (
        <div className="h-[calc(100vh-8rem)] flex items-center justify-center bg-white rounded-[32px]">
            <div className="text-center">
                <RefreshCw className="animate-spin text-blue-600 mb-4 mx-auto" size={32} />
                <p className="text-gray-400 font-bold">Loading audit findings...</p>
            </div>
        </div>
    );

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col bg-white rounded-[32px] shadow-sm overflow-hidden animate-fadeIn">
            {/* Viewer Header */}
            <div className="h-16 border-b border-gray-100 flex justify-between items-center px-6 bg-white">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-black"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div className="flex items-center gap-3">
                        <h2 className="font-bold text-gray-900 text-lg">{id}</h2>
                        {details && <StatusBadge status={details.status} />}
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-full hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
                        <Download size={16} /> Download Case
                    </button>
                </div>
            </div>

            {/* Viewer Content Area */}
            <div className="flex-1 bg-gray-50 p-8 overflow-y-auto flex gap-8">
                {/* Left: Document Context (Detail Summary) */}
                <div className="flex-1 bg-white shadow-xl rounded-2xl p-12 flex flex-col">
                    <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-xl flex items-center justify-center mb-6">
                        <FileText size={32} />
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Audit Report</h3>
                    <p className="text-gray-500 mb-8 font-medium">Document ID: {id}</p>

                    <div className="flex-1 border-t border-gray-100 pt-8">
                        <div className="bg-slate-50 p-6 rounded-2xl mb-8">
                            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Executive Summary</h4>
                            <p className="text-slate-700 leading-relaxed font-medium">
                                {details?.audit_summary || "Audit results pending or no summary available."}
                            </p>
                        </div>

                        {details?.status === AuditStatus.VERIFIED ? (
                            <div className="bg-green-50 border border-green-200 p-6 rounded-2xl flex items-center gap-4">
                                <CheckCircle className="text-green-500" size={32} />
                                <div>
                                    <p className="font-bold text-green-800">Compliant Document</p>
                                    <p className="text-sm text-green-600 font-medium">No violations found during the automated audit processing.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Detected Findings</p>
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                                        <p className="text-2xl font-bold text-red-600">{details?.hard_failures?.length || 0}</p>
                                        <p className="text-[10px] font-bold text-red-400 uppercase">Hard Failures</p>
                                    </div>
                                    <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                                        <p className="text-2xl font-bold text-yellow-600">{details?.soft_failures?.length || 0}</p>
                                        <p className="text-[10px] font-bold text-yellow-400 uppercase">Soft Failures</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Findings Panel */}
                <div className="w-[450px] space-y-6">
                    {/* Hard Failures */}
                    {details?.hard_failures && details.hard_failures.length > 0 && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-red-100">
                            <div className="flex items-center gap-2 mb-4 text-red-600 font-bold">
                                <AlertCircle size={20} />
                                <h4>Hard Failures</h4>
                            </div>
                            <div className="space-y-4">
                                {details.hard_failures.map((f, i) => (
                                    <div key={i} className="p-4 bg-red-50/50 rounded-xl border border-red-50">
                                        <p className="text-sm font-bold text-red-800">{f.title}</p>
                                        <p className="text-xs text-red-600 mt-1 font-medium leading-relaxed">{f.message}</p>
                                        <div className="mt-2 text-[10px] font-bold text-red-400 uppercase">Ref: {f.rule_id}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Soft Failures */}
                    {details?.soft_failures && details.soft_failures.length > 0 && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-yellow-100">
                            <div className="flex items-center gap-2 mb-4 text-yellow-600 font-bold">
                                <AlertTriangle size={20} />
                                <h4>Soft Failures</h4>
                            </div>
                            <div className="space-y-4">
                                {details.soft_failures.map((f, i) => (
                                    <div key={i} className="p-4 bg-yellow-50/50 rounded-xl border border-yellow-50">
                                        <p className="text-sm font-bold text-yellow-800">{f.title}</p>
                                        <p className="text-xs text-yellow-600 mt-1 font-medium leading-relaxed">{f.message}</p>
                                        <div className="mt-2 text-[10px] font-bold text-yellow-400 uppercase">Ref: {f.rule_id}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};