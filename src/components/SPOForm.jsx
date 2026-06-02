import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { FileUp, Info, AlertCircle, CheckCircle, FileText } from 'lucide-react';

export default function SPOForm({ initialData, onSubmit, onCancel, isSubmitting }) {
  const [bidangs, setBidangs] = useState([]);
  const [allSpos, setAllSpos] = useState([]);
  const [formData, setFormData] = useState({
    nomor_spo: '',
    nama_spo: '',
    bidang_id: '',
    tanggal_terbit: '',
    tipe: 'baru',
    status: 'aktif',
    is_downloadable: false,
    keterangan: '',
    file_nama: '',
    file_url: '',
    parent_spo_id: ''
  });
  
  const [pdfFile, setPdfFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loadingBidang, setLoadingBidang] = useState(true);

  useEffect(() => {
    // Load data bidang & SPO lain untuk revisi
    const fetchData = async () => {
      try {
        const { data: bData, error: bError } = await supabase.from('bidang').select('*').order('nama', { ascending: true });
        if (bError) throw bError;
        setBidangs(bData || []);

        const { data: sData, error: sError } = await supabase.from('spo').select('id, nomor_spo, nama_spo').order('nomor_spo', { ascending: true });
        if (sError) throw sError;
        setAllSpos(sData || []);
      } catch (err) {
        console.error("Gagal memuat data:", err);
        setErrorMsg("Gagal memuat data master.");
      } finally {
        setLoadingBidang(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nomor_spo: initialData.nomor_spo || '',
        nama_spo: initialData.nama_spo || '',
        bidang_id: initialData.bidang_id || '',
        tanggal_terbit: initialData.tanggal_terbit || '',
        tipe: initialData.tipe || 'baru',
        status: initialData.status || 'aktif',
        is_downloadable: !!initialData.is_downloadable,
        keterangan: initialData.keterangan || '',
        file_nama: initialData.file_nama || '',
        file_url: initialData.file_url || '',
        parent_spo_id: initialData.parent_spo_id || ''
      });
    }
  }, [initialData]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validasi Tipe Berkas (PDF)
    if (file.type !== 'application/pdf') {
      setErrorMsg('Berkas harus berupa dokumen format PDF (.pdf).');
      setPdfFile(null);
      return;
    }

    // Validasi Ukuran (Maksimal 10MB)
    const maxSizeBytes = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSizeBytes) {
      setErrorMsg('Ukuran berkas terlalu besar. Maksimal ukuran berkas adalah 10 MB.');
      setPdfFile(null);
      return;
    }

    setErrorMsg('');
    setPdfFile(file);
    setFormData(prev => ({
      ...prev,
      file_nama: file.name
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Validasi Kebutuhan Data
    if (!formData.nomor_spo.trim()) return setErrorMsg('Nomor SPO wajib diisi.');
    if (!formData.nama_spo.trim()) return setErrorMsg('Nama SPO wajib diisi.');
    if (!formData.bidang_id) return setErrorMsg('Silakan pilih Bidang terkait.');
    if (!formData.tanggal_terbit) return setErrorMsg('Tanggal terbit wajib dipilih.');
    
    // Validasi jika revisi, parent_spo_id harus ada
    if (formData.tipe === 'revisi' && !formData.parent_spo_id) {
      return setErrorMsg('Silakan pilih dokumen SPO lama yang direvisi oleh dokumen ini.');
    }

    // File wajib jika data baru
    if (!initialData && !pdfFile) {
      return setErrorMsg('Silakan unggah dokumen PDF SPO.');
    }

    onSubmit(formData, pdfFile);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMsg && (
        <div className="flex items-center gap-2 p-4 bg-rose-50 border-l-4 border-rose-600 rounded-lg text-rose-800 text-sm animate-shake">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="font-medium">{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Kolom Kiri */}
        <div className="space-y-4">
          <div>
            <label htmlFor="nomor_spo" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Nomor SPO <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              id="nomor_spo"
              name="nomor_spo"
              placeholder="Contoh: SPO/YANMED/001/2024"
              value={formData.nomor_spo}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium"
              required
            />
          </div>

          <div>
            <label htmlFor="nama_spo" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Nama / Judul SPO <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              id="nama_spo"
              name="nama_spo"
              placeholder="Contoh: Prosedur Penggunaan Alat Defibrilator"
              value={formData.nama_spo}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium"
              required
            />
          </div>

          <div>
            <label htmlFor="bidang_id" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Bidang <span className="text-rose-500">*</span>
            </label>
            <select
              id="bidang_id"
              name="bidang_id"
              value={formData.bidang_id}
              onChange={handleInputChange}
              disabled={loadingBidang}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-semibold bg-white"
              required
            >
              <option value="">-- Pilih Bidang --</option>
              {bidangs.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama} ({b.kode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tanggal_terbit" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tanggal Terbit <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              id="tanggal_terbit"
              name="tanggal_terbit"
              value={formData.tanggal_terbit}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium bg-white"
              required
            />
          </div>
        </div>

        {/* Kolom Kanan */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {/* Tipe SPO */}
            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-2">Tipe SPO</span>
              <div className="flex gap-4 p-2 bg-slate-100/60 rounded-xl border border-slate-200/50">
                <label className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-all select-none
                  has-[:checked]:bg-teal-600 has-[:checked]:text-white text-slate-600">
                  <input
                    type="radio"
                    name="tipe"
                    value="baru"
                    checked={formData.tipe === 'baru'}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  Baru
                </label>
                <label className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-all select-none
                  has-[:checked]:bg-teal-600 has-[:checked]:text-white text-slate-600">
                  <input
                    type="radio"
                    name="tipe"
                    value="revisi"
                    checked={formData.tipe === 'revisi'}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  Revisi
                </label>
              </div>
            </div>

            {/* Status SPO */}
            <div>
              <span className="block text-sm font-semibold text-slate-700 mb-2">Status</span>
              <div className="flex gap-4 p-2 bg-slate-100/60 rounded-xl border border-slate-200/50">
                <label className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-all select-none
                  has-[:checked]:bg-emerald-600 has-[:checked]:text-white text-slate-600">
                  <input
                    type="radio"
                    name="status"
                    value="aktif"
                    checked={formData.status === 'aktif'}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  Aktif
                </label>
                <label className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-all select-none
                  has-[:checked]:bg-rose-600 has-[:checked]:text-white text-slate-600">
                  <input
                    type="radio"
                    name="status"
                    value="tidak_aktif"
                    checked={formData.status === 'tidak_aktif'}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  Nonaktif
                </label>
              </div>
            </div>
          </div>

          {formData.tipe === 'revisi' && (
            <div className="animate-fade-in">
              <label htmlFor="parent_spo_id" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Dokumen yang Direvisi <span className="text-rose-500">*</span>
              </label>
              <select
                id="parent_spo_id"
                name="parent_spo_id"
                value={formData.parent_spo_id}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-semibold bg-white"
                required
              >
                <option value="">-- Pilih Dokumen yang Direvisi --</option>
                {allSpos
                  .filter(s => !initialData || s.id !== initialData.id)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nomor_spo} - {s.nama_spo}
                    </option>
                  ))
                }
              </select>
            </div>
          )}

          <div>
            <label htmlFor="keterangan" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Keterangan Tambahan (Opsional)
            </label>
            <textarea
              id="keterangan"
              name="keterangan"
              rows="3"
              placeholder="Catatan tambahan mengenai status revisi, penempatan, dsb..."
              value={formData.keterangan}
              onChange={handleInputChange}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-sm font-medium resize-none"
            ></textarea>
          </div>

          {/* Upload File PDF */}
          <div>
            <span className="block text-sm font-semibold text-slate-700 mb-1.5">
              Lampiran Dokumen PDF <span className="text-rose-500">{!initialData && '*'}</span>
            </span>
            <div className="relative group border-2 border-dashed border-slate-200 hover:border-teal-500 hover:bg-teal-50/10 rounded-2xl p-4 transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer">
              <input
                type="file"
                accept="application/pdf"
                id="pdf_file"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <FileUp className="h-8 w-8 text-slate-400 group-hover:text-teal-600 group-hover:scale-110 transition-all mb-2" />
              
              {pdfFile ? (
                <div className="flex items-center space-x-1 text-teal-700 font-semibold text-sm">
                  <FileText className="h-4 w-4" />
                  <span className="truncate max-w-[200px]">{pdfFile.name}</span>
                  <span className="text-xs text-slate-400 font-medium">({(pdfFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                </div>
              ) : formData.file_nama ? (
                <div className="flex items-center space-x-1 text-teal-700 font-semibold text-sm">
                  <FileText className="h-4 w-4" />
                  <span className="truncate max-w-[200px]">{formData.file_nama}</span>
                  <span className="text-xs text-slate-400 font-medium">(File Tersimpan)</span>
                </div>
              ) : (
                <>
                  <span className="text-xs font-semibold text-slate-600">Klik atau seret berkas ke sini</span>
                  <span className="text-[10px] text-slate-400 mt-0.5">Format PDF (Maksimal 10 MB)</span>
                </>
              )}
            </div>
          </div>

          {/* Checkbox Downloadable */}
          <div className="pt-2">
            <label className="relative flex items-center p-3 rounded-xl hover:bg-slate-100/50 cursor-pointer border border-slate-100 hover:border-slate-200 transition-all">
              <input
                type="checkbox"
                name="is_downloadable"
                checked={formData.is_downloadable}
                onChange={handleInputChange}
                className="rounded text-teal-600 focus:ring-teal-500 h-4.5 w-4.5 border-slate-300"
              />
              <div className="ml-3">
                <span className="block text-sm font-bold text-slate-700 leading-tight">Dapat Diunduh oleh Publik</span>
                <span className="block text-[10px] text-slate-500 mt-0.5">Jika dicentang, berkas PDF dapat diunduh langsung tanpa login admin.</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 rounded-xl shadow-md hover:shadow-lg shadow-teal-600/10 hover:shadow-teal-600/20 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            'Simpan SPO'
          )}
        </button>
      </div>
    </form>
  );
}
