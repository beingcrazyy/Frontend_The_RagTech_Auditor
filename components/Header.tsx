import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../auth/AuthProvider';
import { Bell, Search, Command, LogOut, Settings as SettingsIcon, User as UserIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Header: React.FC<{ title?: string }> = ({ title }) => {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const notifications = [
    { id: 1, title: 'Audit Completed', msg: 'Acme Corp audit finished successfully.', time: '2m ago', unread: true },
    { id: 2, title: 'New Upload', msg: 'John uploaded 5 docs to Globex.', time: '1h ago', unread: false },
    { id: 3, title: 'System Alert', msg: 'Maintenance scheduled for tonight.', time: '5h ago', unread: false },
  ];

  return (
    <header className="h-24 flex items-center justify-between px-10 sticky top-0 z-20 bg-[#F3F4F6]/80 backdrop-blur-sm">
      {/* Search Bar */}
      <div className="flex-1 max-w-xl">
        <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" size={20} />
            <input 
                type="text" 
                placeholder="Search anything..." 
                className="w-full bg-white border-none rounded-full py-3.5 pl-12 pr-16 shadow-sm text-sm focus:ring-2 focus:ring-blue-100 outline-none transition-all placeholder:text-gray-400 font-medium"
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center gap-1 text-xs text-gray-400 font-bold border border-gray-200 rounded px-1.5 py-0.5">
                <Command size={10} /> F
            </div>
        </div>
      </div>

      <div className="flex items-center gap-6 ml-8">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
            <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className={`w-12 h-12 bg-white rounded-full flex items-center justify-center transition-all relative shadow-sm ${showNotifications ? 'text-blue-600 ring-2 ring-blue-100' : 'text-gray-500 hover:text-black'}`}
            >
                <Bell size={20} />
                <span className="absolute top-3 right-3.5 w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-white"></span>
            </button>
            
            {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeIn">
                    <div className="px-5 py-4 border-b border-gray-50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-900">Notifications</h3>
                        <span className="text-xs font-bold text-blue-600 cursor-pointer">Mark all read</span>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                        {notifications.map(n => (
                            <div key={n.id} className={`px-5 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${n.unread ? 'bg-blue-50/50' : ''}`}>
                                <div className="flex justify-between items-start">
                                    <h4 className={`text-sm ${n.unread ? 'font-bold text-gray-900' : 'font-medium text-gray-600'}`}>{n.title}</h4>
                                    <span className="text-[10px] text-gray-400 font-medium">{n.time}</span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">{n.msg}</p>
                            </div>
                        ))}
                    </div>
                    <div className="p-3 text-center border-t border-gray-50">
                        <button className="text-xs font-bold text-gray-500 hover:text-blue-600">View History</button>
                    </div>
                </div>
            )}
        </div>

        {/* Profile */}
        <div className="relative" ref={profileRef}>
            <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-4 bg-white rounded-full p-1.5 pr-5 shadow-sm hover:shadow-md transition-all cursor-pointer"
            >
                <div className="w-10 h-10 rounded-full bg-blue-100 overflow-hidden border-2 border-white shadow-sm text-blue-600 flex items-center justify-center">
                    {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="font-bold">{user?.name.charAt(0)}</span>
                    )}
                </div>
                <div className="text-left hidden md:block">
                    <p className="text-sm font-bold text-gray-900 leading-none">{user?.name}</p>
                    <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-wide">{user?.role}</p>
                </div>
            </button>

            {showProfileMenu && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-fadeIn">
                    <div className="p-2 space-y-1">
                        <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                            <UserIcon size={16} /> Profile
                        </Link>
                        <Link to="/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors">
                            <SettingsIcon size={16} /> Settings
                        </Link>
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button 
                            onClick={logout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                            <LogOut size={16} /> Sign Out
                        </button>
                    </div>
                </div>
            )}
        </div>
      </div>
    </header>
  );
};