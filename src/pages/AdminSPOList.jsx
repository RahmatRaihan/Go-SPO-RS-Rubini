import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Search, Plus, Filter, Edit2, Trash2, Check, X, FileText, Download, Lock, Calendar, ToggleLeft, ToggleRight } from 'lucide-react';

export default function AdminSPOList() {
  const navigate = useNavigate();
  const [spos, setSpos] = useState([]);
  const [bidangs, setBidangs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBidang, setSelectedBidang] = useState('');
  const [selectedTahun, setSelectedTahun] = useState('');
  const [selectedTipe, setSelectedTipe] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const [tahunList, setTahunList] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch bidang
      const { data: bData } = await supabase.from('bidang').select('*').order('nama', { ascending: true });
      setBidangs(bData || []);

      // Fetch all SPO (admin can read all)
      const { data: sData, error } = await supabase.from('spo').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setSpos(sData || []);

      if (sData) {
        const tahunUnik = [...new Set(sData.map(item => item.tahun))];
        tahunUnik.sort((a, b) => b - a);
        setTahunList(tahunUnik);
      }
    } catch (err) {
      console.error("Gagal memuat data SPO:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Quick Action: Toggle Status
  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'aktif' ? 'tidak_aktif' : 'aktif';
    try {
      const { error } = await supabase
        .from('spo')
        .update({ status: nextStatus })
        .eq('id', id);

      if (error) throw error;

      // Update state locally
      setSpos(prev => prev.map(s => s.id === id ? { ...s, status: nextStatus } : s));
    } catch (err) {
      alert("Gagal merubah status: " + err.message);
    }
  };

  // Quick Action: Toggle Downloadable
  const handleToggleDownload = async (id, currentDownloadable) => {
    const nextDownloadable = !currentDownloadable;
    try {
      const { error } = await supabase
        .from('spo')
        .update({ is_downloadable: nextDownloadable })
        .eq('id', id);

      if (error) throw error;

      // Update state locally
      setSpos(prev => prev.map(s => s.id === id ? { ...s, is_downloadable: nextDownloadable } : s));
    } catch (err) {
      alert("Gagal merubah akses unduh: " + err.message);
    }
  };

  // Delete Action
  const handleDeleteSPO = async (id, number) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus data SPO dengan nomor '${number}' secara permanen? Tindakan ini tidak dapat dibatalkan.`)) {
      try {
        const { error } = await supabase
          .from('spo')
          .delete()
          .eq('id', id);

        if (error) throw error;

        // Update state locally
        setSpos(prev => prev.filter(s => s.id !== id));
      } catch (err) {
        alert("Gagal menghapus berkas: " + err.message);
      }
    }
  };

  // Client-side Filter Logic
  const filteredSpos = spos.filter(spo => {
    const matchSearch = 
      spo.nomor_spo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      spo.nama_spo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (spo.keterangan && spo.keterangan.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchBidang = selectedBidang === '' || String(spo.bidang_id) === String(selectedBidang);
    const matchTahun = selectedTahun === '' || String(spo.tahun) === String(selectedTahun);
    const matchTipe = selectedTipe === '' || spo.tipe === selectedTipe;
    const matchStatus = selectedStatus === '' || spo.status === selectedStatus;

    return matchSearch && matchBidang && matchTahun && matchTipe && matchStatus;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedBidang('');
    setSelectedTahun('');
    setSelectedTipe('');
    setSelectedStatus('');
  };

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Kelola Berkas SPO</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Tambah, edit, hapus, dan atur status aksesibilitas dokumen SPO
          </p>
        </div>
        <div>
          <button
            onClick={() => navigate('/admin/spo/tambah')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-md hover:shadow-lg shadow-teal-500/10 hover:shadow-teal-500/20 active:scale-95 transition-all"
          >
            <Plus className="h-4.5 w-4.5" />
            Tambah SPO Baru
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-50">
          <Filter className="h-4 w-4 text-teal-600" />
          <h2 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Penyaringan Data</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Search */}
          <div className="lg:col-span-1 relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Cari..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs font-semibold"
            />
          </div>

          {/* Bidang */}
          <div>
            <select
              value={selectedBidang}
              onChange={(e) => setSelectedBidang(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs font-semibold bg-white"
            >
              <option value="">Semua Bidang</option>
              {bidangs.map(b => (
                <option key={b.id} value={b.id}>{b.nama}</option>
              ))}
            </select>
          </div>

          {/* Tahun */}
          <div>
            <select
              value={selectedTahun}
              onChange={(e) => setSelectedTahun(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs font-semibold bg-white"
            >
              <option value="">Semua Tahun</option>
              {tahunList.map(th => (
                <option key={th} value={th}>{th}</option>
              ))}
            </select>
          </div>

          {/* Tipe */}
          <div>
            <select
              value={selectedTipe}
              onChange={(e) => setSelectedTipe(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs font-semibold bg-white"
            >
              <option value="">Semua Tipe</option>
              <option value="baru">Baru</option>
              <option value="revisi">Revisi</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs font-semibold bg-white"
            >
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="tidak_aktif">Nonaktif</option>
            </select>
          </div>
        </div>

        {(searchQuery || selectedBidang || selectedTahun || selectedTipe || selectedStatus) && (
          <div className="flex justify-end pt-1">
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* Table Data */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500">
            Menampilkan <span className="text-teal-700">{filteredSpos.length}</span> dari {spos.length} total dokumen
          </span>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-16 flex flex-col items-center justify-center space-y-4">
            <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 font-semibold">Memuat database SPO...</p>
          </div>
        ) : filteredSpos.length > 0 ? (
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl overflow-hidden">
            <div className="min-w-full overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-4.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Dokumen SPO
                    </th>
                    <th scope="col" className="px-6 py-4.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Tipe
                    </th>
                    <th scope="col" className="px-6 py-4.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Unduh Publik
                    </th>
                    <th scope="col" className="px-6 py-4.5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4.5 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Tindakan
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {filteredSpos.map((spo) => (
                    <tr key={spo.id} className="hover:bg-slate-50/40 transition-colors duration-150">
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-slate-50 rounded-xl text-slate-500 mt-0.5">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <span className="block font-bold text-slate-800 text-sm leading-snug">
                              {spo.nama_spo}
                            </span>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold text-slate-400">
                                {spo.nomor_spo}
                              </span>
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-300"></span>
                              <span className="text-[10px] font-bold text-slate-500 flex items-center gap-0.5">
                                <Calendar className="h-3 w-3" />
                                {spo.tanggal_terbit}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                          spo.tipe === 'revisi'
                            ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                            : 'bg-teal-50 text-teal-700 border-teal-200/50'
                        }`}>
                          {spo.tipe}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleDownload(spo.id, spo.is_downloadable)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                            spo.is_downloadable
                              ? 'bg-teal-50 text-teal-700 border-teal-200/50 hover:bg-teal-100/50'
                              : 'bg-slate-50 text-slate-400 border-slate-200/60 hover:bg-slate-100'
                          }`}
                          title="Klik untuk mengubah izin unduh publik"
                        >
                          {spo.is_downloadable ? (
                            <>
                              <Download className="h-3.5 w-3.5" />
                              Izinkan
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5" />
                              Kunci
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleStatus(spo.id, spo.status)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-[10px] font-extrabold uppercase border transition-colors ${
                            spo.status === 'aktif'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50 hover:bg-emerald-100/40'
                              : 'bg-rose-50 text-rose-700 border-rose-200/50 hover:bg-rose-100/40'
                          }`}
                          title="Klik untuk mengubah status aktif"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${spo.status === 'aktif' ? 'bg-emerald-600' : 'bg-rose-600'}`}></span>
                          {spo.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => navigate(`/admin/spo/${spo.id}/edit`)}
                            className="p-2 text-slate-500 hover:text-teal-600 bg-slate-50 hover:bg-teal-50 border border-transparent hover:border-teal-100 rounded-xl transition-all"
                            title="Edit Dokumen"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteSPO(spo.id, spo.nomor_spo)}
                            className="p-2 text-slate-500 hover:text-rose-600 bg-slate-50 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-xl transition-all"
                            title="Hapus SPO"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-16 flex flex-col items-center justify-center text-center space-y-4">
            <div className="p-4 bg-slate-50 rounded-full text-slate-400">
              <FileText className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-700">Database SPO Kosong</h3>
              <p className="text-sm text-slate-400 font-medium max-w-sm mt-1.5">
                Belum ada berkas data yang terdaftar atau filter Anda menyembunyikan semua hasil.
              </p>
            </div>
            <button
              onClick={clearFilters}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200/30 rounded-xl transition-all"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
