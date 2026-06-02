import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase, isMockMode } from '../lib/supabaseClient';
import { Stethoscope, LogIn, LogOut, User, Menu, X, Database } from 'lucide-react';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel shadow-sm border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="p-2.5 bg-gradient-to-tr from-teal-600 to-emerald-500 rounded-xl text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform duration-200">
                <Stethoscope className="h-6 w-6" />
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
                  Go-SPO
                </span>
                <span className="block text-[10px] text-slate-500 font-medium tracking-wider uppercase -mt-1">
                  RS Rubini Mempawah
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Right items */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Database Mode Status */}
            {isMockMode && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 animate-pulse">
                <Database className="h-3 w-3" />
                Mock Database
              </span>
            )}
            
            {!isAdminRoute && (
              <Link
                to="/"
                className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  location.pathname === '/' 
                    ? 'text-teal-700 bg-teal-50/50' 
                    : 'text-slate-600 hover:text-teal-600 hover:bg-slate-50'
                }`}
              >
                Beranda SPO
              </Link>
            )}

            {session ? (
              <>
                {!isAdminRoute && (
                  <Link
                    to="/admin/dashboard"
                    className="px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50/50 rounded-lg transition-colors"
                  >
                    Dashboard Admin
                  </Link>
                )}
                <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                  <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-semibold border border-teal-200">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">
                      {session.user.user_metadata?.nama_lengkap || session.user.email}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium uppercase -mt-0.5">Admin</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Keluar"
                    className="p-1.5 ml-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all duration-150"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-md hover:shadow-lg shadow-teal-600/10 hover:shadow-teal-600/20 active:scale-95 transition-all duration-150"
              >
                <LogIn className="h-4 w-4 mr-2" />
                Login Admin
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-500 hover:text-teal-600 hover:bg-slate-50 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-4 pt-2 pb-4 space-y-2 shadow-inner">
          {isMockMode && (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60 mb-2">
              <Database className="h-3.5 w-3.5" />
              Mode Demo (Mock Database)
            </div>
          )}
          
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-all"
          >
            Beranda SPO
          </Link>

          {session ? (
            <>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-all"
              >
                Dashboard Admin
              </Link>
              <Link
                to="/admin/spo"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-all"
              >
                Kelola SPO
              </Link>
              <Link
                to="/admin/rekapitulasi"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-base font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-700 transition-all"
              >
                Rekapitulasi
              </Link>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between px-3">
                <div className="flex items-center space-x-2">
                  <div className="h-9 w-9 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold border border-teal-200">
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-700 truncate max-w-[180px]">
                      {session.user.user_metadata?.nama_lengkap || session.user.email}
                    </span>
                    <span className="block text-[10px] text-slate-400 font-medium uppercase -mt-0.5">Admin</span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <LogOut className="h-4 w-4 mr-1.5" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center w-full px-4 py-2.5 text-base font-semibold text-white bg-gradient-to-r from-teal-600 to-emerald-600 rounded-xl shadow-sm"
            >
              <LogIn className="h-4 w-4 mr-2" />
              Login Admin
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
