import React, { useEffect, useState } from 'react';
import { apiClient } from '../api/client';
import { AuditReport } from '../types';
import { FileText, Download, Search, Filter } from 'lucide-react';

export const Reports: React.FC = () => {
  const [reports, setReports] = useState<AuditReport[]>([]);

  useEffect(() => {
    apiClient.getReports().then(setReports);
  }, []);

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex justify-between items-end">
        <div>
           <h2 className="text-3xl font-bold text-gray-900">Audit Reports</h2>
           <p className="text-gray-500 mt-2 font-medium">Access and export detailed compliance logs.</p>
        </div>
        <div className="flex gap-3">
             <button className="flex items-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                <Filter size={18} /> Filters
             </button>
             <button className="flex items-center gap-2 px-6 py-3 bg-black text-white rounded-2xl font-bold shadow-lg shadow-gray-200 hover:bg-gray-800 transition-all transform active:scale-95">
                <Download size={18} /> Export CSV
            </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-6 border-b border-gray-50 flex items-center gap-4">
             <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search reports..." 
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-100 outline-none font-medium text-gray-900"
                />
            </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
        <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-wide">Company Name</th>
                    <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-wide">Generated On</th>
                    <th className="px-6 py-5 text-center text-xs font-bold text-gray-400 uppercase tracking-wide">Total Docs</th>
                    <th className="px-6 py-5 text-center text-xs font-bold text-gray-400 uppercase tracking-wide">Status Breakdown</th>
                    <th className="px-8 py-5 text-right text-xs font-bold text-gray-400 uppercase tracking-wide">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
                {reports.map((report, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/30 transition-colors group">
                        <td className="px-8 py-5">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center font-bold text-sm">
                                    {report.companyName.charAt(0)}
                                </div>
                                <span className="font-bold text-gray-900 text-sm">{report.companyName}</span>
                            </div>
                        </td>
                        <td className="px-6 py-5 text-sm font-medium text-gray-500">
                            {new Date(report.generatedAt).toLocaleDateString()}
                            <span className="block text-xs text-gray-400 mt-0.5">{new Date(report.generatedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </td>
                        <td className="px-6 py-5 text-center">
                            <span className="inline-flex items-center px-3 py-1 rounded-lg bg-gray-50 text-gray-700 text-sm font-bold">
                                {report.totalDocuments}
                            </span>
                        </td>
                        <td className="px-6 py-5">
                            <div className="flex items-center justify-center gap-2">
                                {/* Verified */}
                                <div className="flex flex-col items-center px-3 py-1.5 rounded-xl bg-green-50 border border-green-100 min-w-[60px]">
                                    <span className="text-xs font-bold text-green-700">{report.verifiedCount}</span>
                                    <span className="text-[10px] font-bold text-green-400 uppercase">Pass</span>
                                </div>
                                {/* Flagged */}
                                {report.flaggedCount > 0 && (
                                    <div className="flex flex-col items-center px-3 py-1.5 rounded-xl bg-yellow-50 border border-yellow-100 min-w-[60px]">
                                        <span className="text-xs font-bold text-yellow-700">{report.flaggedCount}</span>
                                        <span className="text-[10px] font-bold text-yellow-400 uppercase">Flag</span>
                                    </div>
                                )}
                                {/* Failed */}
                                {report.failedCount > 0 && (
                                    <div className="flex flex-col items-center px-3 py-1.5 rounded-xl bg-red-50 border border-red-100 min-w-[60px]">
                                        <span className="text-xs font-bold text-red-700">{report.failedCount}</span>
                                        <span className="text-[10px] font-bold text-red-400 uppercase">Fail</span>
                                    </div>
                                )}
                            </div>
                        </td>
                        <td className="px-8 py-5 text-right">
                            <button className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors opacity-0 group-hover:opacity-100">
                                <Download size={14} /> PDF Report
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
        </div>
        
        {reports.length === 0 && (
             <div className="p-12 text-center text-gray-400">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText size={24} className="opacity-20" />
                </div>
                <p>No audit reports generated yet.</p>
             </div>
        )}
      </div>
    </div>
  );
};