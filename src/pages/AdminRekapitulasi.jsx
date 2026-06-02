import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ClipboardList, Search, Filter, FileSpreadsheet, FileDown, Calendar, Folder, X, RefreshCw } from 'lucide-react';

export default function AdminRekapitulasi() {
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

      // Fetch all SPO
      const { data: sData, error } = await supabase.from('spo').select('*').order('nomor_spo', { ascending: true });
      if (error) throw error;
      setSpos(sData || []);

      if (sData) {
        const tahunUnik = [...new Set(sData.map(item => item.tahun))];
        tahunUnik.sort((a, b) => b - a);
        setTahunList(tahunUnik);
      }
    } catch (err) {
      console.error("Gagal memuat rekapitulasi:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Client-side filtering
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

  // -------------------------------------------------------------
  // EXPORT TO EXCEL (SheetJS)
  // -------------------------------------------------------------
  const exportToExcel = () => {
    if (filteredSpos.length === 0) {
      alert("Tidak ada data untuk diekspor.");
      return;
    }

    // Pemetaan data untuk struktur kolom Excel yang rapi
    const excelData = filteredSpos.map((spo, idx) => ({
      'No': idx + 1,
      'Nomor SPO': spo.nomor_spo,
      'Judul SPO': spo.nama_spo,
      'Bidang': spo.bidang?.nama || 'Lain-lain',
      'Tanggal Terbit': spo.tanggal_terbit,
      'Tahun': spo.tahun,
      'Tipe': spo.tipe.toUpperCase(),
      'Status': spo.status === 'aktif' ? 'AKTIF' : 'NONAKTIF',
      'Akses Unduh Publik': spo.is_downloadable ? 'YA' : 'TIDAK',
      'Keterangan': spo.keterangan || '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap SPO RS Rubini");

    // Atur lebar kolom otomatis agar tulisan tidak terpotong
    const maxLengths = {};
    excelData.forEach(row => {
      Object.keys(row).forEach(key => {
        const valStr = String(row[key] || '');
        maxLengths[key] = Math.max(maxLengths[key] || 10, valStr.length);
      });
    });
    const colWidths = Object.keys(maxLengths).map(key => ({ wch: maxLengths[key] + 3 }));
    worksheet['!cols'] = colWidths;

    // Trigger download berkas
    XLSX.writeFile(workbook, `rekapitulasi_spo_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // -------------------------------------------------------------
  // EXPORT TO PDF (jsPDF + jsPDF-AutoTable)
  // -------------------------------------------------------------
  const exportToPDF = () => {
    if (filteredSpos.length === 0) {
      alert("Tidak ada data untuk diekspor.");
      return;
    }

    const doc = new jsPDF('landscape', 'mm', 'a4');
    const currentDate = new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    // 1. Header Laporan (Branding RS Rubini)
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.text("LAPORAN REKAPITULASI DOKUMEN STANDAR PELAYANAN OPERASIONAL (SPO)", 14, 15);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`RS Rubini Kabupaten Mempawah | Tanggal Cetak: ${currentDate}`, 14, 21);
    
    // Pembatas garis teal
    doc.setDrawColor(13, 148, 136); // Teal color
    doc.setLineWidth(1);
    doc.line(14, 24, 283, 24);

    // 2. Statistik Singkat Laporan
    const activeCount = filteredSpos.filter(s => s.status === 'aktif').length;
    const inactiveCount = filteredSpos.length - activeCount;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.text(`Total Baris: ${filteredSpos.length}   |   Aktif: ${activeCount}   |   Nonaktif: ${inactiveCount}`, 14, 30);

    // 3. Format Data untuk Tabel PDF
    const tableBody = filteredSpos.map((spo, idx) => [
      idx + 1,
      spo.nomor_spo,
      spo.nama_spo,
      spo.bidang?.nama || 'Lain-lain',
      spo.tanggal_terbit,
      spo.tipe.toUpperCase(),
      spo.status === 'aktif' ? 'AKTIF' : 'NONAKTIF',
      spo.is_downloadable ? 'YA' : 'TIDAK'
    ]);

    // 4. Generate Tabel
    autoTable(doc, {
      startY: 34,
      head: [['No', 'Nomor SPO', 'Nama / Judul SPO', 'Bidang', 'Tgl Terbit', 'Tipe', 'Status', 'Unduh Publik']],
      body: tableBody,
      theme: 'grid',
      headStyles: {
        fillColor: [13, 148, 136], // Teal #0d9488
        textColor: 255,
        fontSize: 9,
        fontStyle: 'bold'
      },
      bodyStyles: {
        fontSize: 8.5
      },
      columnStyles: {
        0: { cellWidth: 10 },  // No
        1: { cellWidth: 50 },  // Nomor
        2: { cellWidth: 90 },  // Nama
        3: { cellWidth: 40 },  // Bidang
        4: { cellWidth: 25 },  // Tanggal
        5: { cellWidth: 15 },  // Tipe
        6: { cellWidth: 20 },  // Status
        7: { cellWidth: 20 }   // Unduh
      },
      styles: {
        valign: 'middle',
        overflow: 'linebreak'
      }
    });

    // Save File
    doc.save(`rekapitulasi_spo_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Rekapitulasi Laporan</h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Ekspor rekapitulasi data SPO rumah sakit ke berkas Excel dan dokumen PDF landscape
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportToExcel}
            disabled={loading || filteredSpos.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100/80 border border-teal-200/50 rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            <FileSpreadsheet className="h-4.5 w-4.5" />
            Ekspor Excel
          </button>
          <button
            onClick={exportToPDF}
            disabled={loading || filteredSpos.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl shadow-md shadow-teal-600/10 hover:shadow-teal-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
          >
            <FileDown className="h-4.5 w-4.5" />
            Cetak PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-50">
          <Filter className="h-4 w-4 text-teal-600" />
          <h2 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Parameter Laporan</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Cari kata kunci..."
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
              Hapus Parameter
            </button>
          </div>
        )}
      </div>

      {/* Preview Table */}
      <div className="space-y-3.5">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-slate-500">
            Tinjauan data: <span className="text-teal-700">{filteredSpos.length}</span> dari {spos.length} total baris
          </span>
          <button
            onClick={fetchData}
            title="Muat ulang tabel"
            className="p-1.5 text-slate-400 hover:text-teal-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-16 flex flex-col items-center justify-center space-y-4">
            <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-500 font-semibold">Mempersiapkan pratinjau rekapitulasi...</p>
          </div>
        ) : filteredSpos.length > 0 ? (
          <div className="bg-white border border-slate-100 shadow-sm rounded-2xl overflow-hidden">
            <div className="min-w-full overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">No</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Nomor SPO</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Nama / Judul SPO</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Bidang</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Terbit</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Tipe</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th scope="col" className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Unduh</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-100">
                  {filteredSpos.map((spo, idx) => (
                    <tr key={spo.id} className="hover:bg-slate-50/40 transition-colors duration-100">
                      <td className="px-6 py-3.5 text-xs text-slate-400 font-bold whitespace-nowrap">{idx + 1}</td>
                      <td className="px-6 py-3.5 text-xs text-slate-700 font-bold whitespace-nowrap">{spo.nomor_spo}</td>
                      <td className="px-6 py-3.5 text-xs text-slate-800 font-bold leading-normal">{spo.nama_spo}</td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 font-semibold whitespace-nowrap">{spo.bidang?.nama || 'Lain-lain'}</td>
                      <td className="px-6 py-3.5 text-xs text-slate-500 font-medium whitespace-nowrap">{spo.tanggal_terbit}</td>
                      <td className="px-6 py-3.5 text-xs whitespace-nowrap">
                        <span className={`inline-flex px-1.5 py-0.5 rounded font-extrabold uppercase text-[9px] border ${
                          spo.tipe === 'revisi'
                            ? 'bg-amber-50 text-amber-700 border-amber-200/40'
                            : 'bg-teal-50 text-teal-700 border-teal-200/40'
                        }`}>
                          {spo.tipe}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs whitespace-nowrap">
                        <span className={`inline-flex px-1.5 py-0.5 rounded font-extrabold uppercase text-[9px] border ${
                          spo.status === 'aktif'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/40'
                            : 'bg-rose-50 text-rose-700 border-rose-200/40'
                        }`}>
                          {spo.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs whitespace-nowrap font-bold text-slate-500">
                        {spo.is_downloadable ? 'YA' : 'TIDAK'}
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
              <ClipboardList className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-700">Tinjauan Data Laporan Kosong</h3>
              <p className="text-sm text-slate-400 font-medium max-w-sm mt-1.5">
                Tidak ada data yang sesuai dengan parameter penyaringan laporan Anda saat ini.
              </p>
            </div>
            <button
              onClick={clearFilters}
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200/30 rounded-xl transition-all"
            >
              Reset Parameter
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
