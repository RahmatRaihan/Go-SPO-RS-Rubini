import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { supabase } from './lib/supabaseClient';

// Layout & Navigation Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Public Pages
import Home from './pages/Home';
import SPODetail from './pages/SPODetail';
import Login from './pages/Login';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';
import AdminSPOList from './pages/AdminSPOList';
import AdminSPOCreate from './pages/AdminSPOCreate';
import AdminSPOEdit from './pages/AdminSPOEdit';
import AdminRekapitulasi from './pages/AdminRekapitulasi';

// Protected Route Wrapper
function ProtectedRoute({ session, loading }) {
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

// Admin Layout wrapper (combines Sidebar & Navbar)
function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex-1 flex flex-row">
        {/* Sidebar only visible on desktop (Navbar handles navigation on mobile) */}
        <div className="hidden md:block">
          <Sidebar />
        </div>
        <main className="flex-1 bg-slate-50/50 flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// Public Layout wrapper (Navbar + Main Content)
function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {/* Premium Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-400">
          <span>&copy; {new Date().getFullYear()} RS Rubini Kabupaten Mempawah. Hak Cipta Dilindungi.</span>
          <span className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-200/30">
            Go-SPO v1.0.0
          </span>
        </div>
      </footer>
    </div>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Cek session saat inisialisasi
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Dengarkan perubahan auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/spo/:id" element={<SPODetail />} />
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute session={session} loading={loading} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/spo" element={<AdminSPOList />} />
            <Route path="/admin/spo/tambah" element={<AdminSPOCreate />} />
            <Route path="/admin/spo/:id/edit" element={<AdminSPOEdit />} />
            <Route path="/admin/rekapitulasi" element={<AdminRekapitulasi />} />
          </Route>
        </Route>

        {/* Fallback Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
