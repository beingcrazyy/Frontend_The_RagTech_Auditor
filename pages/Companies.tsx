import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import { Company, Document, AuditStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Search, Eye, RefreshCw, FileText, Plus, Play, MoreVertical, Clock, Download } from 'lucide-react';

export const Companies: React.FC = () => {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState<Company[]>([]);
    const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loadingDocs, setLoadingDocs] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const pollingIntervalRef = useRef<number | null>(null);
    // Local state for immediate status updates during polling
    const [currentAuditStatus, setCurrentAuditStatus] = useState<AuditStatus | null>(null);

    const fetchCompanies = useCallback(async () => {
        try {
            const data = await apiClient.getCompanies();
            setCompanies(data);
        } catch (error) {
            console.error("Failed to fetch companies", error);
        }
    }, []);

    useEffect(() => {
        fetchCompanies();
    }, [fetchCompanies]);

    const fetchDocuments = useCallback(async (id: string) => {
        setLoadingDocs(true);
        try {
            const docs = await apiClient.getCompanyDocuments(id);
            setDocuments(docs);
        } catch (error) {
            console.error("Failed to fetch documents", error);
        } finally {
            setLoadingDocs(false);
        }
    }, []);

    useEffect(() => {
        if (selectedCompanyId) {
            fetchDocuments(selectedCompanyId);
        }
    }, [selectedCompanyId, fetchDocuments]);

    // Polling logic
    useEffect(() => {
        // Check if anything is running based on local state OR fetched data
        const isRunning = currentAuditStatus === AuditStatus.IN_PROGRESS ||
            documents.some(d => d.status === AuditStatus.IN_PROGRESS) ||
            companies.find(c => c.id === selectedCompanyId)?.overallStatus === AuditStatus.IN_PROGRESS;

        if (isRunning && selectedCompanyId) {
            if (!pollingIntervalRef.current) {
                // Set explicitly to ensure animation shows immediately
                setCurrentAuditStatus(AuditStatus.IN_PROGRESS);

                pollingIntervalRef.current = window.setInterval(async () => {
                    try {
                        const statusUpdate = await apiClient.getAuditStatus(selectedCompanyId);

                        // Update local status tracker
                        if (statusUpdate && statusUpdate.overall_status) {
                            setCurrentAuditStatus(statusUpdate.overall_status as AuditStatus);
                        }

                        // Update docs contextually
                        const updatedDocs = await apiClient.getCompanyDocuments(selectedCompanyId);
                        setDocuments(updatedDocs);

                        // Check if all done
                        const stillRunning = updatedDocs.some((d: any) => d.status === AuditStatus.IN_PROGRESS);
                        if (!stillRunning && statusUpdate.overall_status !== AuditStatus.IN_PROGRESS) {
                            if (pollingIntervalRef.current) {
                                clearInterval(pollingIntervalRef.current);
                                pollingIntervalRef.current = null;
                            }
                            setCurrentAuditStatus(null); // Clear override
                            fetchCompanies(); // Refresh company status globally
                        }
                    } catch (e) {
                        console.error("Polling error", e);
                    }
                }, 2000); // Faster polling for smoother animation
            }
        } else {
            // Cleanup if we switched companies or not running
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
                setCurrentAuditStatus(null);
            }
        }

        return () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
                pollingIntervalRef.current = null;
            }
        };
    }, [documents, selectedCompanyId, currentAuditStatus, companies, fetchCompanies]);

    const activeCompany = companies.find(c => c.id === selectedCompanyId);

    // Use local status if available (during polling), otherwise fall back to saved company status
    const effectiveStatus = currentAuditStatus || activeCompany?.overallStatus;

    /* ... */

    // History Logic: Group completed documents by date or just list them as "Recent Audits"
    // Since backend overwrites, we just show "Last Audit Results"
    const historyDocs = documents.filter(d => d.status !== AuditStatus.PENDING && d.status !== AuditStatus.IN_PROGRESS);


    const filteredCompanies = companies.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0 && selectedCompanyId) {
            const files = Array.from(e.target.files) as File[];
            setIsUploading(true);
            try {
                await apiClient.uploadDocuments(selectedCompanyId, files);
                await fetchDocuments(selectedCompanyId);
                fetchCompanies();
            } catch (error) {
                console.error("Upload failed", error);
                alert("Failed to upload documents.");
            } finally {
                setIsUploading(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        }
    };

    const handleStartAudit = async () => {
        if (!activeCompany) return;
        try {
            await apiClient.startAudit(activeCompany.id);
            fetchCompanies();
            fetchDocuments(activeCompany.id); // Triggers polling
        } catch (error) {
            console.error("Failed to start audit", error);
        }
    };

    const isAuditComplete = activeCompany &&
        (activeCompany.overallStatus === AuditStatus.VERIFIED ||
            activeCompany.overallStatus === AuditStatus.FLAGGED ||
            activeCompany.overallStatus === AuditStatus.FAILED);

    const [activeTab, setActiveTab] = useState<'documents' | 'history'>('documents');

    return (
        <div className="flex h-[calc(100vh-10rem)] gap-8">
            {/* Left Panel: List */}
            <div className="w-[380px] flex flex-col bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 pb-2">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Companies</h3>
                    <div className="relative mb-4">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-100 outline-none font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
                    {filteredCompanies.map(company => (
                        <div
                            key={company.id}
                            onClick={() => setSelectedCompanyId(company.id)}
                            className={`p-4 rounded-2xl cursor-pointer transition-all border ${selectedCompanyId === company.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 border-blue-600'
                                : 'bg-white hover:bg-gray-50 text-gray-900 border-transparent hover:border-gray-100'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-lg">{company.name}</h3>
                                {selectedCompanyId !== company.id && <StatusBadge status={company.overallStatus} className="scale-90" />}
                            </div>
                            <div className={`flex justify-between items-center text-xs font-medium ${selectedCompanyId === company.id ? 'text-blue-100' : 'text-gray-500'}`}>
                                <span className="flex items-center gap-1.5"><FileText size={14} /> {company.documentCount} docs</span>
                                <span>{new Date(company.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Panel: Details */}
            <div className="flex-1 bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden flex flex-col relative group">
                {/* Animation Overlay for Audit In Progress */}
                {effectiveStatus === AuditStatus.IN_PROGRESS && (
                    <div className="absolute inset-0 z-50 bg-white/90 backdrop-blur-md flex flex-col items-center justify-center transition-all duration-500">
                        <div className="relative mb-8">
                            <div className="w-32 h-32 border-4 border-blue-100 rounded-full animate-ping absolute top-0 left-0"></div>
                            <div className="w-32 h-32 border-4 border-blue-500 rounded-full animate-spin border-t-transparent shadow-2xl"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <RefreshCw className="text-blue-600 animate-pulse" size={40} />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">Running Audit AI...</h3>
                        <p className="text-gray-500 font-medium animate-pulse">Analyzing {documents.filter(d => d.status === AuditStatus.IN_PROGRESS).length} documents</p>
                    </div>
                )}

                {activeCompany ? (
                    <>
                        {/* Header */}
                        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-white relative z-10">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">{activeCompany.name}</h2>
                                <div className="flex items-center gap-3">
                                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold uppercase tracking-wide border border-blue-100">{activeCompany.category}</span>
                                    <span className="text-gray-400 text-sm font-medium flex items-center gap-1">
                                        <span className="w-1 h-1 bg-gray-400 rounded-full"></span> {activeCompany.country}
                                    </span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-black hover:bg-gray-50 transition-colors">
                                    <MoreVertical size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Audit Summary Card (Visible if Audit Done) */}
                        {isAuditComplete && (
                            <div className="mx-8 mt-6 p-6 bg-slate-900 rounded-2xl text-white shadow-lg relative overflow-hidden">
                                <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-blue-900/20 to-transparent pointer-events-none"></div>
                                <div className="flex justify-between items-center relative z-10">
                                    <div className="flex gap-8">
                                        <div>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-1">Overall Status</p>
                                            <StatusBadge status={activeCompany.overallStatus} />
                                        </div>
                                        <div>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-1">Processed</p>
                                            <p className="text-2xl font-bold flex items-center gap-2">
                                                {activeCompany.documentCount} <span className="text-sm text-slate-500 font-medium">docs</span>
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-wide mb-1">Results</p>
                                            <div className="flex gap-3 mt-1">
                                                <div className="text-green-400 text-xs font-bold">V: {activeCompany.verifiedCount || 0}</div>
                                                <div className="text-yellow-400 text-xs font-bold">FL: {activeCompany.flaggedCount || 0}</div>
                                                <div className="text-red-400 text-xs font-bold">FA: {activeCompany.failedCount || 0}</div>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-xl text-sm font-bold hover:bg-blue-50 transition-colors">
                                        <Download size={16} /> Audit Report
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Tabs */}
                        <div className="px-8 mt-6 border-b border-gray-100 flex gap-6">
                            <button
                                onClick={() => setActiveTab('documents')}
                                className={`pb-4 text-sm font-bold transition-colors relative ${activeTab === 'documents' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                Current Audit
                                {activeTab === 'documents' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></div>}
                            </button>
                            <button
                                onClick={() => setActiveTab('history')}
                                className={`pb-4 text-sm font-bold transition-colors relative ${activeTab === 'history' ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                History
                                {activeTab === 'history' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></div>}
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 flex flex-col min-h-0 bg-gray-50/50">
                            {activeTab === 'documents' ? (
                                <div className="flex-1 flex flex-col">
                                    <div className="px-8 py-6 flex justify-between items-center">
                                        <h3 className="text-lg font-bold text-gray-900">Documents ({documents.length})</h3>
                                        <div className="flex gap-3">
                                            <input type="file" ref={fileInputRef} hidden multiple accept="application/pdf" onChange={handleFileUpload} />
                                            <button
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isUploading}
                                                className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center gap-2 bg-white"
                                            >
                                                <Plus size={16} /> Add Files
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-y-auto px-8 pb-32">
                                        {loadingDocs && documents.length === 0 ? (
                                            <div className="flex h-full items-center justify-center text-gray-400">Loading...</div>
                                        ) : (
                                            <div className="space-y-3">
                                                {documents.map(doc => (
                                                    <div key={doc.id} className="group flex items-center justify-between p-4 bg-white rounded-2xl hover:bg-blue-50 transition-colors border border-gray-100 hover:border-blue-100 shadow-sm">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-blue-600 shadow-sm border border-gray-100 group-hover:bg-white transition-colors">
                                                                <FileText size={18} />
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2">
                                                                    <p className="font-bold text-gray-900 text-sm">{doc.name}</p>
                                                                    {doc.status === AuditStatus.IN_PROGRESS && (
                                                                        <span className="text-[10px] font-bold text-blue-600 animate-pulse">{doc.progress}%</span>
                                                                    )}
                                                                </div>
                                                                <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs font-medium">{doc.auditSummary}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-6">
                                                            <StatusBadge status={doc.status} tooltip={doc.failureReason} />
                                                            <button
                                                                onClick={() => navigate(`/view-document/${doc.id}`, { state: { companyId: selectedCompanyId } })}
                                                                className={`flex items-center gap-1 text-sm font-bold transition-all px-3 py-1.5 rounded-lg shadow-sm border border-gray-100 ${doc.status === AuditStatus.PENDING || doc.status === AuditStatus.IN_PROGRESS
                                                                    ? 'text-gray-300 cursor-not-allowed bg-gray-50'
                                                                    : 'text-blue-600 hover:text-blue-700 bg-white hover:bg-blue-50'
                                                                    }`}
                                                                disabled={doc.status === AuditStatus.PENDING || doc.status === AuditStatus.IN_PROGRESS}
                                                            >
                                                                <Eye size={16} /> View
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                                {documents.length === 0 && !loadingDocs && <div className="text-center py-10 text-gray-400">No documents found.</div>}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 overflow-y-auto px-8 py-6">
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between mb-2">
                                            <h3 className="text-lg font-bold text-gray-900">Last Audit Run</h3>
                                            <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                                                {historyDocs.length} records found
                                            </span>
                                        </div>

                                        {historyDocs.length > 0 ? (
                                            historyDocs.map(doc => (
                                                <div key={doc.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div className="flex gap-4 items-center">
                                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${doc.status === AuditStatus.FAILED ? 'bg-red-50 text-red-600' :
                                                                doc.status === AuditStatus.FLAGGED ? 'bg-yellow-50 text-yellow-600' : 'bg-green-50 text-green-600'
                                                                }`}>
                                                                {doc.status === AuditStatus.FAILED ? <RefreshCw size={18} /> :
                                                                    doc.status === AuditStatus.FLAGGED ? <FileText size={18} /> : <FileText size={18} />}
                                                            </div>
                                                            <div>
                                                                <h4 className="font-bold text-gray-900">{doc.name}</h4>
                                                                <p className="text-xs text-gray-500">Processed {new Date().toLocaleDateString()}</p>
                                                            </div>
                                                        </div>
                                                        <StatusBadge status={doc.status} />
                                                    </div>
                                                    <div className="pl-14">
                                                        <p className="text-sm text-gray-600 mb-2 leading-relaxed bg-gray-50 p-3 rounded-xl">
                                                            "{doc.auditSummary || "Audit completed successfully."}"
                                                        </p>
                                                        <button
                                                            onClick={() => navigate(`/view-document/${doc.id}`, { state: { companyId: selectedCompanyId } })}
                                                            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 mt-2"
                                                        >
                                                            View Full Details <Eye size={12} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-gray-200">
                                                <div className="w-16 h-16 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                                                    <Clock size={32} />
                                                </div>
                                                <p className="font-bold text-gray-400">No audit history available yet.</p>
                                                <p className="text-xs text-gray-400 mt-1">Run an audit to see results here.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-gray-100 bg-white/80 backdrop-blur-md absolute bottom-0 w-full z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
                            {activeCompany.overallStatus === AuditStatus.IN_PROGRESS ? (
                                <button disabled className="w-full py-4 bg-blue-50 text-blue-600 rounded-2xl font-bold flex items-center justify-center gap-3 cursor-wait border border-blue-100">
                                    <RefreshCw size={20} className="animate-spin" /> Audit in Progress...
                                </button>
                            ) : (
                                <button
                                    onClick={handleStartAudit}
                                    disabled={documents.length === 0}
                                    className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-3 transform active:scale-[0.99] ${documents.length === 0
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                                        : 'bg-black text-white shadow-gray-200 hover:bg-gray-800'
                                        }`}
                                >
                                    {activeCompany.lastAuditDate ? 'Re-Run Audit' : 'Start Audit'} <Play size={20} fill="currentColor" />
                                </button>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-300">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                            <FileText size={40} className="opacity-20 text-gray-400" />
                        </div>
                        <p className="font-bold text-lg text-gray-400">Select a company to view details</p>
                    </div>
                )}
            </div>
        </div>
    );
};