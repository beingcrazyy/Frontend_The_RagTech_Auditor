import React, { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid
} from 'recharts';
import { FileText, AlertTriangle, XCircle, CheckCircle, ArrowRight, ArrowUpRight, MoreHorizontal, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MOCK_TREND_DATA } from '../api/mockData';
import { apiClient } from '../api/client';
import { Company, AuditStatus } from '../types';
import { StatusBadge } from '../components/StatusBadge';

export const Dashboard: React.FC = () => {
    const [activeAudits, setActiveAudits] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState([
        { label: 'Total Companies', value: '...', icon: FileText, change: '+0%', isPositive: true },
        { label: 'Docs Audited', value: '...', icon: CheckCircle, change: '+0%', isPositive: true },
        { label: 'Issues Flagged', value: '...', icon: AlertTriangle, change: '-0%', isPositive: false },
        { label: 'Failed Docs', value: '...', icon: XCircle, change: '+0%', isPositive: false },
    ]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const companies = await apiClient.getCompanies();
                const active = companies.filter(c =>
                    c.overallStatus === AuditStatus.IN_PROGRESS ||
                    c.overallStatus === AuditStatus.PENDING
                );
                setActiveAudits(active);

                const reports = await apiClient.getReports();
                const totalDocs = reports.reduce((acc, r) => acc + r.totalDocuments, 0);
                const verified = reports.reduce((acc, r) => acc + r.verifiedCount, 0);
                const flagged = reports.reduce((acc, r) => acc + r.flaggedCount, 0);
                const failed = reports.reduce((acc, r) => acc + r.failedCount, 0);

                setStats([
                    { label: 'Total Companies', value: reports.length.toString(), icon: FileText, change: '+12%', isPositive: true },
                    { label: 'Docs Audited', value: totalDocs.toLocaleString(), icon: CheckCircle, change: '+8%', isPositive: true },
                    { label: 'Issues Flagged', value: flagged.toString(), icon: AlertTriangle, change: '-2%', isPositive: false },
                    { label: 'Failed Docs', value: failed.toString(), icon: XCircle, change: '+1%', isPositive: false },
                ]);
            } catch (e) {
                console.error("Dashboard data load error", e);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <div className="grid grid-cols-12 gap-8">
            {/* Left Column (8 cols) - Highlight, Stats, Chart */}
            <div className="col-span-12 lg:col-span-8 space-y-8">

                {/* Top Highlight Section with Infographic Animation */}
                <div className="bg-blue-600 rounded-[32px] p-6 text-white shadow-xl shadow-blue-200 relative overflow-hidden group">
                    {/* Animated Background Elements */}
                    <div className="absolute top-0 right-0 w-80 h-80 pointer-events-none opacity-20">
                        <div className="absolute top-1/2 right-10 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse-ring"></div>
                        <div className="absolute top-1/4 right-20 w-24 h-24 border-4 border-white rounded-full animate-float opacity-50"></div>
                        <div className="absolute bottom-1/4 right-40 w-16 h-16 bg-white rounded-xl rotate-45 animate-float" style={{ animationDelay: '1s' }}></div>
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold mb-4 border border-white/10">
                                <Activity size={14} /> AI Engine Active
                            </div>
                            <h2 className="text-3xl font-bold mb-2 tracking-tight leading-tight">
                                Audit Performance <br /> is <span className="text-blue-200">Optimal</span>
                            </h2>
                            <p className="text-blue-100 max-w-md text-base mb-0 leading-relaxed font-medium opacity-90">
                                You have <strong>{activeAudits.length} active audits</strong> running right now.
                                Processing speed has increased by 24%.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                to="/start-audit"
                                className="bg-white text-blue-600 px-6 py-3 rounded-full font-bold shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all flex items-center gap-2 transform group-hover:translate-x-1 text-sm whitespace-nowrap"
                            >
                                Start New Audit <ArrowRight size={16} />
                            </Link>
                            <button className="px-6 py-3 rounded-full font-bold text-white border-2 border-white/30 hover:bg-white/10 transition-colors text-sm whitespace-nowrap">
                                View Reports
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics Grid (Moved from Right) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {stats.map((stat, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4">
                                <stat.icon size={20} />
                            </div>
                            <p className="text-sm text-gray-500 font-bold">{stat.label}</p>
                            <div className="flex items-end gap-2 mt-1">
                                <h4 className="text-2xl font-bold text-gray-900">{stat.value}</h4>
                                <span className={`text-xs font-bold mb-1 ${stat.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                    {stat.change}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Audit Volume Chart (Below Statistics) */}
                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Audit Volume</h3>
                            <p className="text-gray-500 text-sm mt-1 font-medium">Documents processed last 7 Days</p>
                        </div>
                        <select className="bg-gray-50 border-none text-xs font-bold text-gray-500 rounded-lg px-3 py-2 outline-none">
                            <option>Last 7 Days</option>
                            <option>Last 30 Days</option>
                        </select>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={MOCK_TREND_DATA}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} dy={10} />
                                <Tooltip
                                    cursor={{ stroke: '#2563EB', strokeWidth: 2 }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', fontWeight: 'bold' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#2563EB" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Right Column (4 cols) - Recent Activity */}
            <div className="col-span-12 lg:col-span-4 space-y-8">
                <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 h-full">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
                            <p className="text-gray-500 text-sm mt-1 font-medium">Live status updates</p>
                        </div>
                        <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors">
                            <MoreHorizontal size={20} />
                        </button>
                    </div>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="text-center py-10 text-gray-400">Loading activity...</div>
                        ) : activeAudits.length > 0 ? (
                            activeAudits.map(company => (
                                <div key={company.id} className="group p-4 rounded-2xl bg-gray-50 hover:bg-blue-50 transition-colors cursor-pointer border border-transparent hover:border-blue-100">
                                    <div className="flex justify-between items-start mb-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${company.overallStatus === AuditStatus.IN_PROGRESS ? 'bg-blue-100 text-blue-600' : 'bg-gray-200 text-gray-600'}`}>
                                            {company.name.charAt(0)}
                                        </div>
                                        <StatusBadge status={company.overallStatus} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-lg">{company.name}</h4>
                                        <p className="text-xs text-gray-500 mt-1 font-medium flex items-center gap-2">
                                            <FileText size={12} /> {company.documentCount} documents
                                        </p>
                                    </div>
                                    {company.overallStatus === AuditStatus.IN_PROGRESS && (
                                        <div className="mt-4 w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                            <div className="bg-blue-600 h-full w-[60%] rounded-full animate-pulse"></div>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 text-gray-400 bg-gray-50/50 rounded-2xl border-dashed border-2 border-gray-100">
                                <p>No active audits running.</p>
                            </div>
                        )}
                    </div>
                    <button className="w-full mt-6 py-4 rounded-xl text-sm font-bold text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                        View all transactions
                    </button>
                </div>
            </div>
        </div>
    );
};