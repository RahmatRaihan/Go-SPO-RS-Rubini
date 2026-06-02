import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileText, Folder, CheckCircle, AlertTriangle, ArrowRight, Eye, Calendar } from 'lucide-react';

export default function AdminDashboard() {
  const [spos, setSpos] = useState([]);
  const [bidangs, setBidangs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Load data bidang
        const { data: bidangData } = await supabase.from('bidang').select('*').order('id', { ascending: true });
        setBidangs(bidangData || []);

        // Load data SPO
        const { data: spoData } = await supabase.from('spo').select('*').order('created_at', { ascending: false });
        setSpos(spoData || []);
      } catch (err) {
        console.error("Gagal memuat data dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  // -------------------------------------------------------------
  // DATA PROCESSING FOR STATS & CHARTS
  // -------------------------------------------------------------
  const totalSpos = spos.length;
  const activeSpos = spos.filter(s => s.status === 'aktif').length;
  const inactiveSpos = totalSpos - activeSpos;

  // 1. Data Chart: SPO per Bidang
  const chartBidangData = bidangs.map(b => {
    const count = spos.filter(s => Number(s.bidang_id) === Number(b.id)).length;
    return {
      name: b.kode,
      fullNama: b.nama,
      Jumlah: count
    };
  });

  // 2. Data Chart: Tren per Tahun
  const tahunCounts = spos.reduce((acc, s) => {
    acc[s.tahun] = (acc[s.tahun] || 0) + 1;
    return acc;
  }, {});
  const chartTahunData = Object.keys(tahunCounts)
    .map(th => ({ Tahun: th, Jumlah: tahunCounts[th] }))
    .sort((a, b) => Number(a.Tahun) - Number(b.Tahun));

  // 3. Data Chart: Baru vs Revisi
  const baruCount = spos.filter(s => s.tipe === 'baru').length;
  const revisiCount = totalSpos - baruCount;
  const chartTipeData = [
    { name: 'Baru', value: baruCount },
    { name: 'Revisi', value: revisiCount }
  ];

  const COLORS = ['#0d9488', '#f59e0b', '#6366f1', '#ec4899'];

  // 5 SPO Terbaru
  const recentSpos = spos.slice(0, 5);

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] space-y-4">
        <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 font-semibold">Memuat dashboard statistik...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-4rem)]">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Dashboard Ringkasan</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          Statistik rekapitulasi data Standar Pelayanan Operasional RS Rubini
        </p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total */}
        <div className="glass-panel border-l-4 border-l-teal-600 rounded-2xl shadow-sm p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total SPO</span>
            <span className="block text-2xl font-black text-slate-800">{totalSpos}</span>
          </div>
          <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: Aktif */}
        <div className="glass-panel border-l-4 border-l-emerald-600 rounded-2xl shadow-sm p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">SPO Aktif</span>
            <span className="block text-2xl font-black text-slate-800">{activeSpos}</span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: Nonaktif */}
        <div className="glass-panel border-l-4 border-l-rose-500 rounded-2xl shadow-sm p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">SPO Nonaktif</span>
            <span className="block text-2xl font-black text-slate-800">{inactiveSpos}</span>
          </div>
          <div className="p-3 bg-rose-50 rounded-xl text-rose-500">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Bidang */}
        <div className="glass-panel border-l-4 border-l-indigo-600 rounded-2xl shadow-sm p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Total Bidang</span>
            <span className="block text-2xl font-black text-slate-800">{bidangs.length}</span>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Folder className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart: SPO per Bidang */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800">Jumlah SPO per Bidang</h2>
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartBidangData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                <YAxis stroke="#94a3b8" fontSize={11} fontWeight={600} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} 
                  labelFormatter={(value, items) => {
                    const item = chartBidangData.find(d => d.name === value);
                    return item ? item.fullNama : value;
                  }}
                />
                <Bar dataKey="Jumlah" fill="#0d9488" radius={[8, 8, 0, 0]} maxBarSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart: Baru vs Revisi */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <h2 className="text-sm font-bold text-slate-800">Tipe SPO (Baru vs Revisi)</h2>
          <div className="h-56 w-full flex items-center justify-center">
            {totalSpos > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartTipeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartTipeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <span className="text-xs text-slate-400 font-semibold">Tidak ada data</span>
            )}
          </div>
          <div className="flex justify-center space-x-6 pb-2 text-xs font-bold text-slate-600">
            {chartTipeData.map((d, i) => (
              <div key={d.name} className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i] }}></span>
                <span>{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart: Tren per Tahun */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800">Tren Pembuatan SPO per Tahun</h2>
          <div className="h-72 w-full text-xs">
            {chartTahunData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartTahunData}>
                  <XAxis dataKey="Tahun" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                  <YAxis stroke="#94a3b8" fontSize={11} fontWeight={600} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="Jumlah" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
                Belum ada data tren tahunan
              </div>
            )}
          </div>
        </div>

        {/* Recent SPO list */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-50">
            <h2 className="text-sm font-bold text-slate-800">SPO Terbaru Masuk</h2>
            <Link
              to="/admin/spo"
              className="text-[11px] font-bold text-teal-600 hover:text-teal-700 inline-flex items-center gap-0.5"
            >
              Lihat Semua
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          
          <div className="flex-1 space-y-3.5">
            {recentSpos.length > 0 ? (
              recentSpos.map((spo) => (
                <div key={spo.id} className="flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <span className="block font-bold text-slate-800 line-clamp-1 leading-snug">
                      {spo.nama_spo}
                    </span>
                    <span className="block text-[10px] text-slate-400 font-semibold">
                      No: {spo.nomor_spo}
                    </span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                      spo.status === 'aktif'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/30'
                        : 'bg-rose-50 text-rose-700 border border-rose-200/30'
                    }`}>
                      {spo.status}
                    </span>
                    <Link
                      to={`/spo/${spo.id}`}
                      className="p-1 text-slate-400 hover:text-teal-600 bg-slate-50 hover:bg-teal-50 rounded-lg transition-colors border border-transparent hover:border-teal-200/30"
                      title="Lihat Detail"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold py-12">
                Belum ada berkas SPO.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
