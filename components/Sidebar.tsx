import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, Briefcase, FileStack, Settings2, LogOut, Zap, Command } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';

export const Sidebar: React.FC = () => {
  const { logout } = useAuth();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutGrid },
    { to: '/companies', label: 'Companies', icon: Briefcase },
    { to: '/reports', label: 'Audit Reports', icon: FileStack },
    { to: '/settings', label: 'Settings', icon: Settings2 },
  ];

  return (
    <aside className="w-72 bg-[#111111] text-gray-400 h-screen flex flex-col fixed left-0 top-0 z-30 font-medium border-r border-gray-900">
      <div className="p-8">
        <div className="flex items-center gap-3 text-white font-bold text-2xl tracking-tight">
          <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
            <Command size={20} strokeWidth={3} />
          </div>
          <span>RagTech</span>
        </div>
      </div>

      <div className="px-6 flex-1 overflow-y-auto">
        <div className="mb-8">
            <NavLink
                to="/start-audit"
                className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3.5 rounded-2xl font-bold transition-all duration-200 group ${
                    isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                    : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white'
                }`
                }
            >
                <Zap size={20} className="group-hover:scale-110 transition-transform fill-blue-500/20" />
                Start Audit
            </NavLink>
        </div>

        <p className="px-5 text-xs font-bold text-gray-600 uppercase tracking-wider mb-4">Menu</p>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 rounded-2xl transition-all duration-200 ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? 'text-blue-500' : ''} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-6">
        <button
          onClick={logout}
          className="flex items-center gap-3 px-5 py-3 w-full text-gray-400 hover:text-red-400 hover:bg-red-900/10 rounded-2xl transition-all font-bold"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};