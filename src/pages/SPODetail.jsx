import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { FileText, Calendar, Folder, FileDown, Lock, ShieldAlert, ArrowLeft, Eye, History } from 'lucide-react';

export default function SPODetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [spo, setSpo] = useState(null);
  const [allSpos, setAllSpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    // Ambil status session admin
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    // Ambil data SPO detail & semua SPO untuk riwayat
    const fetchSPODetail = async () => {
      try {
        setLoading(true);
        // Load data SPO detail
        const { data, error } = await supabase
          .from('spo')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setSpo(data);

        // Load semua SPO untuk visualisasi timeline riwayat revisi
        const { data: allData } = await supabase
          .from('spo')
          .select('id, nomor_spo, nama_spo, tanggal_terbit, tahun, status, tipe, parent_spo_id');
        setAllSpos(allData || []);

      } catch (err) {
        console.error("Gagal memuat detail SPO:", err);
        setSpo(null);
      } finally {
        setLoading(false);
      }
    };

    fetchSPODetail();
    return () => subscription.unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 flex flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 font-semibold">Memuat rincian dokumen...</p>
      </div>
    );
  }

  if (!spo) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="p-4 bg-rose-50 rounded-full text-rose-600 inline-block">
          <ShieldAlert className="h-12 w-12" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Dokumen tidak ditemukan</h2>
          <p className="text-sm text-slate-400 font-medium mt-1">
            Dokumen SPO yang Anda cari mungkin telah dinonaktifkan atau tautan tidak valid.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-xl transition-all"
        >
          Kembali ke Direktori
        </Link>
      </div>
    );
  }

  const isAdmin = !!session;
  const canAccessFile = isAdmin || spo.is_downloadable;

  // Trace silsilah riwayat revisi (ke atas / orang tua, ke bawah / anak-anak)
  const getRevisionLineage = (current, list) => {
    if (!current || !list || list.length === 0) return [];
    
    const parents = [];
    let currParentId = current.parent_spo_id;
    let guard = 0;
    while (currParentId && guard < 50) {
      const parent = list.find(s => s.id === currParentId);
      if (!parent) break;
      parents.push(parent);
      currParentId = parent.parent_spo_id;
      guard++;
    }
    parents.reverse();
    
    const children = [];
    let currId = current.id;
    guard = 0;
    while (guard < 50) {
      const child = list.find(s => s.parent_spo_id === currId);
      if (!child) break;
      children.push(child);
      currId = child.id;
      guard++;
    }
    
    return [...parents, current, ...children];
  };

  const lineage = getRevisionLineage(spo, allSpos);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-in">
      {/* Back Button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          Kembali
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Detail Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6">
            <div className="pb-4 border-b border-slate-100">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border mb-3 ${
                spo.tipe === 'revisi'
                  ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                  : 'bg-teal-50 text-teal-700 border-teal-200/50'
              }`}>
                {spo.tipe}
              </span>
              <h1 className="text-xl font-extrabold text-slate-800 leading-tight">
                {spo.nama_spo}
              </h1>
              <span className="block text-xs font-bold text-slate-400 mt-2">
                Nomor Dokumen:
              </span>
              <span className="block text-sm font-bold text-teal-700 mt-0.5">
                {spo.nomor_spo}
              </span>
            </div>

            {/* Metadata list */}
            <div className="space-y-4 text-sm font-semibold">
              <div className="flex items-start gap-3">
                <Folder className="h-5 w-5 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="block text-xs font-bold text-slate-400">Bidang Kerja</span>
                  <span className="text-slate-700 block mt-0.5">
                    {spo.bidang?.nama || 'Lain-lain'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="block text-xs font-bold text-slate-400">Tanggal Terbit</span>
                  <span className="text-slate-700 block mt-0.5">
                    {new Date(spo.tanggal_terbit).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Eye className="h-5 w-5 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="block text-xs font-bold text-slate-400">Akses Publik</span>
                  <span className="text-slate-700 block mt-0.5">
                    {spo.is_downloadable ? 'Dapat Diunduh' : 'Hanya Lihat Metadata'}
                  </span>
                </div>
              </div>
            </div>

            {/* Keterangan */}
            {spo.keterangan && (
              <div className="p-4 bg-slate-50 rounded-xl space-y-1.5 border border-slate-100">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Keterangan / Catatan
                </span>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  {spo.keterangan}
                </p>
              </div>
            )}

            {/* Download Button */}
            <div className="pt-2">
              {canAccessFile ? (
                <a
                  href={spo.file_url}
                  download={spo.file_nama}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-md hover:shadow-lg shadow-teal-600/10 transition-all active:scale-98"
                >
                  <FileDown className="h-5 w-5" />
                  Unduh Dokumen PDF
                </a>
              ) : (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5 text-rose-800">
                  <Lock className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold">Unduhan Dibatasi</span>
                    <span className="block text-[10px] text-rose-700/80 font-medium mt-0.5 leading-normal">
                      Dokumen ini bersifat internal rumah sakit. Untuk mengunduh, silakan hubungi unit kearsipan / Admin Go-SPO RS Rubini Kabupaten Mempawah.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card Riwayat Revisi */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <History className="h-4.5 w-4.5 text-teal-600" />
                  Riwayat Revisi
                </h2>
                <span className="text-[10px] text-slate-400 font-semibold mt-1 block">
                  {lineage.length > 1 
                    ? `Dokumen telah direvisi sebanyak ${lineage.length - 1} kali` 
                    : 'Dokumen ini belum pernah direvisi'}
                </span>
              </div>
            </div>

            {lineage.length > 1 ? (
              <div className="relative pl-6 border-l-2 border-slate-100 space-y-5">
                {lineage.map((item, idx) => {
                  const isCurrent = item.id === spo.id;
                  return (
                    <div key={item.id} className="relative">
                      {/* Circle Dot */}
                      <span className={`absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2 bg-white transition-all ${
                        isCurrent
                          ? 'border-teal-600 scale-125 ring-4 ring-teal-50'
                          : 'border-slate-300 hover:border-teal-500'
                      }`} />

                      <div className="space-y-0.5">
                        {isCurrent ? (
                          <div>
                            <span className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200/30 px-2 py-0.5 rounded-md inline-block mb-1">
                              Versi {idx + 1} (Sedang Dilihat)
                            </span>
                            <span className="block font-bold text-xs text-slate-800 leading-snug">
                              {item.nama_spo}
                            </span>
                          </div>
                        ) : (
                          <Link to={`/spo/${item.id}`} className="block group">
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200/50 px-2 py-0.5 rounded-md inline-block mb-1 group-hover:bg-teal-50 group-hover:text-teal-700 transition-colors">
                              Versi {idx + 1}
                            </span>
                            <span className="block font-bold text-xs text-slate-500 group-hover:text-teal-600 transition-colors leading-snug">
                              {item.nama_spo}
                            </span>
                          </Link>
                        )}
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-semibold mt-0.5">
                          <span>No: {item.nomor_spo}</span>
                          <span>&bull;</span>
                          <span>Tahun: {item.tahun}</span>
                          {item.status === 'tidak_aktif' && (
                            <>
                              <span>&bull;</span>
                              <span className="text-rose-500 font-bold uppercase">(Arsip/Lama)</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                Dokumen ini adalah versi pertama dan belum pernah mengalami pembaruan atau revisi.
              </p>
            )}
          </div>
        </div>

        {/* PDF Preview Iframe Panel */}
        <div className="lg:col-span-2">
          {canAccessFile ? (
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 h-[650px] flex flex-col space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2 text-slate-700">
                  <FileText className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-bold truncate max-w-sm md:max-w-lg">{spo.file_nama}</span>
                </div>
                {isAdmin && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200/50">
                    Akses Admin
                  </span>
                )}
              </div>
              
              {/* PDF Viewer */}
              {spo.file_url.startsWith('mock-pdf-url') ? (
                // Simulasi PDF viewer jika mode mock menggunakan URL dummy
                <div className="flex-1 rounded-xl bg-slate-100 flex flex-col items-center justify-center p-8 text-center border border-slate-200 border-dashed">
                  <div className="p-4 bg-white rounded-full shadow-sm text-teal-600 mb-3 animate-pulse">
                    <FileText className="h-12 w-12" />
                  </div>
                  <h3 className="text-base font-bold text-slate-700">Pratinjau Dokumen PDF Simulasi</h3>
                  <p className="text-xs text-slate-400 font-medium max-w-sm mt-1">
                    (Dalam mode demonstrasi, dokumen diwakili berkas PDF simulasi. Klik unduh untuk mendapatkan lampiran berkas asli).
                  </p>
                  <a
                    href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 px-4 py-2 text-xs font-bold text-teal-700 bg-white border border-teal-200 hover:bg-teal-50 rounded-xl shadow-sm transition-all"
                  >
                    Buka File PDF Contoh
                  </a>
                </div>
              ) : (
                <iframe
                  src={`${spo.file_url}#toolbar=0`}
                  title={spo.nama_spo}
                  className="w-full flex-1 rounded-xl border border-slate-100"
                />
              )}
            </div>
          ) : (
            <div className="bg-slate-100/50 rounded-2xl border border-slate-200 border-dashed p-12 h-[500px] flex flex-col items-center justify-center text-center space-y-4">
              <div className="p-4 bg-white rounded-full shadow-sm text-slate-400">
                <Lock className="h-10 w-10" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-700">Pratinjau Terkunci</h3>
                <p className="text-sm text-slate-400 font-medium max-w-md mt-1.5 leading-relaxed">
                  Dokumen PDF ini dilindungi oleh kebijakan keamanan RS Rubini Kabupaten Mempawah. Anda hanya dapat melihat rincian metadata dokumen publik di panel sebelah kiri.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
