import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { LayoutDashboard, FileText, ClipboardList, LogOut, ArrowLeft } from 'lucide-react';

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const navItems = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/spo', icon: FileText, label: 'Kelola SPO' },
    { to: '/admin/rekapitulasi', icon: ClipboardList, label: 'Rekapitulasi' }
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-100 flex flex-col h-[calc(100vh-4rem)] sticky top-16">
      {/* Navigation Links */}
      <div className="flex-1 py-6 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md shadow-teal-600/10'
                  : 'text-slate-600 hover:text-teal-600 hover:bg-teal-50/50'
              }`
            }
          >
            <item.icon className="h-5 w-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      {/* Footer / Utilities inside Sidebar */}
      <div className="p-4 border-t border-slate-100 space-y-1">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-slate-600 hover:text-teal-600 hover:bg-teal-50/50 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 flex-shrink-0" />
          <span>Kembali ke Beranda</span>
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="h-5 w-5 flex-shrink-0" />
          <span>Keluar Sesi</span>
        </button>
      </div>
    </aside>
  );
}
