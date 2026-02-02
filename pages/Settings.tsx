import React from 'react';
import { useAuth } from '../auth/AuthProvider';
import { Save, Bell, Lock, Globe, Moon } from 'lucide-react';

export const Settings: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-12 gap-8">
      {/* Settings Sidebar */}
      <div className="col-span-12 md:col-span-4">
          <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 h-full">
            <h2 className="text-xl font-bold text-gray-900 mb-6 px-2">Settings</h2>
            <nav className="space-y-2">
                <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-xl font-bold transition-colors">
                    <Globe size={18} /> General
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-xl font-bold transition-colors">
                    <Bell size={18} /> Notifications
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-xl font-bold transition-colors">
                    <Lock size={18} /> Security
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-xl font-bold transition-colors">
                    <Moon size={18} /> Appearance
                </button>
            </nav>
          </div>
      </div>

      {/* Main Settings Content */}
      <div className="col-span-12 md:col-span-8 space-y-8">
        <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 p-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">General Profile</h2>
            
            <div className="flex items-center gap-8 mb-10">
                <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-3xl font-bold border-4 border-white shadow-lg">
                    {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt="Profile" className="w-full h-full object-cover rounded-full" />
                    ) : (
                        user?.name.charAt(0)
                    )}
                </div>
                <div>
                    <button className="px-6 py-2 bg-black text-white rounded-full font-bold text-sm shadow-md hover:bg-gray-800 transition-colors">
                        Change Avatar
                    </button>
                    <p className="text-xs text-gray-400 mt-2 font-medium">JPG, PNG or GIF. Max size 2MB</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 pl-1">Full Name</label>
                    <input type="text" defaultValue={user?.name} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-bold text-gray-900 focus:ring-2 focus:ring-blue-100 outline-none" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 pl-1">Role</label>
                    <input type="text" defaultValue={user?.role} disabled className="w-full bg-gray-50/50 border-none rounded-xl px-4 py-3 font-bold text-gray-400 cursor-not-allowed" />
                </div>
            </div>
            <div className="mb-8">
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wide mb-2 pl-1">Email Address</label>
                <input type="email" defaultValue={user?.email} className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 font-bold text-gray-900 focus:ring-2 focus:ring-blue-100 outline-none" />
            </div>

            <div className="flex justify-end pt-6 border-t border-gray-50">
                <button className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-full font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all transform hover:-translate-y-0.5">
                    <Save size={18} /> Save Changes
                </button>
            </div>
        </div>

        <div className="bg-gradient-to-r from-gray-900 to-black rounded-[32px] shadow-lg p-10 text-white relative overflow-hidden">
             <div className="relative z-10">
                <h2 className="text-xl font-bold mb-4">RagTech Auditor Pro</h2>
                <p className="text-gray-400 text-sm mb-6 max-w-md">
                    You are currently running <strong>Version 1.0.0 (Beta)</strong>. 
                    Enterprise features are enabled.
                </p>
                <div className="flex gap-3">
                    <span className="px-3 py-1 bg-white/10 rounded-lg text-xs font-bold text-blue-200 border border-white/5">Build 2023.10.25</span>
                    <span className="px-3 py-1 bg-white/10 rounded-lg text-xs font-bold text-green-200 border border-white/5">Core v2 Active</span>
                </div>
             </div>
             <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
                 <Globe size={180} />
             </div>
        </div>
      </div>
    </div>
  );
};