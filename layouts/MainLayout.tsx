import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';

export const MainLayout: React.FC = () => {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/companies')) return 'Companies';
    if (path.startsWith('/reports')) return 'Audit Reports';
    if (path.startsWith('/settings')) return 'Settings';
    if (path.startsWith('/start-audit')) return 'New Audit Workflow';
    return 'RagTech Auditor';
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6]">
      <Sidebar />
      <div className="ml-72 min-h-screen flex flex-col">
        <Header title={getPageTitle()} />
        <main className="flex-1 px-10 pb-10 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};