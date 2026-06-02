import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, isMockMode } from '../lib/supabaseClient';
import { Lock, Mail, Stethoscope, AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Jika admin sudah login, langsung lempar ke dashboard
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate('/admin/dashboard');
      }
    });
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (data.session) {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      console.error("Login gagal:", err);
      setErrorMsg(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-300/20 rounded-full blur-3xl -z-10"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl -z-10"></div>

      {/* Login Card */}
      <div className="w-full max-w-md glass-panel rounded-3xl shadow-xl shadow-teal-900/5 p-8 border border-white/60 hover:shadow-teal-900/10 transition-all duration-300 animate-fade-in-up">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-gradient-to-tr from-teal-600 to-emerald-500 rounded-2xl text-white shadow-lg shadow-teal-500/25 mb-4">
            <Stethoscope className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight text-center">
            Masuk Portal Admin
          </h1>
          <p className="text-sm text-slate-500 font-medium text-center mt-1">
            Gunakan akun administrator Go-SPO RS Rubini
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-4 mb-6 bg-rose-50 border-l-4 border-rose-600 rounded-xl text-rose-800 text-sm">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <span className="font-semibold">{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Alamat Surel (Email)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail className="h-5 w-5" />
              </span>
              <input
                type="email"
                id="email"
                placeholder="admin@rubini.go.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium bg-white/70"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                Kata Sandi (Password)
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium bg-white/70"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center py-3.5 text-sm font-extrabold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none mt-2"
          >
            {isLoading ? (
              <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              'Masuk Aplikasi'
            )}
          </button>
        </form>

        {/* Note info */}
        {isMockMode && (
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col items-center">
            <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200/50">
              Akses Demo Aktif
            </span>
            <p className="text-[10px] text-slate-400 text-center font-medium mt-1.5 max-w-[280px]">
              Masuk instan menggunakan email: <code className="text-teal-700 font-bold bg-slate-100 px-1 rounded">admin@rubini.go.id</code> dan sandi: <code className="text-teal-700 font-bold bg-slate-100 px-1 rounded">admin123</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
