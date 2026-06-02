import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Search, Filter, Calendar, Folder, FileDown, Eye, FileText, X } from 'lucide-react';

export default function Home() {
  const [spos, setSpos] = useState([]);
  const [bidangs, setBidangs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // States Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBidang, setSelectedBidang] = useState('');
  const [selectedTahun, setSelectedTahun] = useState('');

  // Tahun list dynamic
  const [tahunList, setTahunList] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Load bidang
        const { data: bidangData } = await supabase.from('bidang').select('*').order('nama', { ascending: true });
        setBidangs(bidangData || []);

        // Load active SPOs
        const { data: spoData, error } = await supabase
          .from('spo')
          .select('*')
          .eq('status', 'aktif')
          .order('tanggal_terbit', { ascending: false });

        if (error) throw error;
        setSpos(spoData || []);

        // Ambil list tahun unik dari data SPO yang aktif
        if (spoData) {
          const tahunUnik = [...new Set(spoData.map(item => item.tahun))];
          tahunUnik.sort((a, b) => b - a); // Urutkan tahun terbaru di atas
          setTahunList(tahunUnik);
        }
      } catch (err) {
        console.error("Gagal mengambil data publik:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter Logic client-side untuk pencarian yang instan dan interaktif
  const filteredSpos = spos.filter(spo => {
    const matchSearch = 
      spo.nomor_spo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spo.nama_spo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (spo.keterangan && spo.keterangan.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchBidang = selectedBidang === '' || String(spo.bidang_id) === String(selectedBidang);
    const matchTahun = selectedTahun === '' || String(spo.tahun) === String(selectedTahun);

    return matchSearch && matchBidang && matchTahun;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedBidang('');
    setSelectedTahun('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center py-6 max-w-3xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-800">
          Direktori Dokumen SPO Digital
        </h1>
        <p className="mt-3 text-base text-slate-500 font-medium">
          Akses cepat, transparan, dan mudah untuk seluruh Standar Pelayanan Operasional (SPO) resmi Rumah Sakit Rubini Kabupaten Mempawah.
        </p>
      </div>

      {/* Filter and Search Panel */}
      <div className="glass-panel rounded-2xl shadow-sm border border-slate-100 p-5 md:p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <Filter className="h-5 w-5 text-teal-600" />
          <h2 className="text-base font-bold text-slate-800">Filter & Pencarian Dokumen</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Input Pencarian */}
          <div className="md:col-span-2 relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-5 w-5" />
            </span>
            <input
              type="text"
              placeholder="Cari berdasarkan nomor atau nama SPO..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium bg-white"
            />
          </div>

          {/* Filter Bidang */}
          <div>
            <select
              value={selectedBidang}
              onChange={(e) => setSelectedBidang(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-semibold bg-white"
            >
              <option value="">Semua Bidang</option>
              {bidangs.map(b => (
                <option key={b.id} value={b.id}>{b.nama}</option>
              ))}
            </select>
          </div>

          {/* Filter Tahun */}
          <div>
            <select
              value={selectedTahun}
              onChange={(e) => setSelectedTahun(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-semibold bg-white"
            >
              <option value="">Semua Tahun</option>
              {tahunList.map(th => (
                <option key={th} value={th}>{th}</option>
              ))}
            </select>
          </div>
        </div>

        {(searchQuery || selectedBidang || selectedTahun) && (
          <div className="flex justify-end">
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              Bersihkan Filter
            </button>
          </div>
        )}
      </div>

      {/* SPO List Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800 border border-teal-200/50">
              {filteredSpos.length}
            </span>
            <span className="text-sm font-bold text-slate-500">Dokumen Ditemukan</span>
          </div>
        </div>

        {loading ? (
          <div className="glass-panel border-0 shadow-sm rounded-2xl p-12 flex flex-col items-center justify-center space-y-3">
            <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 font-semibold">Memuat berkas direktori...</p>
          </div>
        ) : filteredSpos.length > 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="min-w-full overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Dokumen SPO
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">
                      Bidang
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:table-cell">
                      Tanggal Terbit
                    </th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Tipe
                    </th>
                    <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {filteredSpos.map((spo) => (
                    <tr key={spo.id} className="hover:bg-teal-50/10 transition-colors duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-slate-50 rounded-xl text-slate-500 group-hover:bg-white transition-colors mt-0.5">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <span className="block font-bold text-slate-800 text-sm leading-snug">
                              {spo.nama_spo}
                            </span>
                            <span className="block text-xs font-semibold text-slate-400 mt-1">
                              No: {spo.nomor_spo}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden md:table-cell">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
                          <Folder className="h-3.5 w-3.5 text-slate-400" />
                          {spo.bid?.nama || (spo.bidang ? spo.bidang.nama : 'Lain-lain')}
                        </div>
                      </td>
                      <td className="px-6 py-4 hidden sm:table-cell">
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {new Date(spo.tanggal_terbit).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                          spo.tipe === 'revisi'
                            ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                            : 'bg-teal-50 text-teal-700 border-teal-200/50'
                        }`}>
                          {spo.tipe}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/spo/${spo.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-teal-700 hover:bg-teal-50 transition-colors border border-transparent hover:border-teal-200/30"
                          >
                            <Eye className="h-4 w-4" />
                            Detail
                          </Link>
                          {spo.is_downloadable ? (
                            <a
                              href={spo.file_url}
                              download={spo.file_nama}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 shadow-sm transition-colors"
                              title="Unduh PDF"
                            >
                              <FileDown className="h-4 w-4" />
                              Unduh
                            </a>
                          ) : (
                            <span 
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-300 bg-slate-50 cursor-not-allowed border border-slate-100"
                              title="Unduh tidak diizinkan publik"
                            >
                              <FileDown className="h-4 w-4" />
                              Unduh
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="glass-panel border-0 shadow-sm rounded-2xl p-16 flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-4 bg-slate-50 rounded-full text-slate-400">
              <Search className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-700">Tidak ada SPO yang ditemukan</h3>
              <p className="text-sm text-slate-400 font-medium max-w-sm mt-1.5">
                Tidak ada dokumen SPO yang cocok dengan kata kunci pencarian atau filter yang Anda terapkan.
              </p>
            </div>
            <button
              onClick={clearFilters}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200/30 rounded-xl transition-all"
            >
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
