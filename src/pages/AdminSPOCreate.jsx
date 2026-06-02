import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import SPOForm from '../components/SPOForm';
import { FileText, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminSPOCreate() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (formData, pdfFile) => {
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      let fileUrl = '';
      let fileNama = formData.file_nama;

      // 1. Unggah PDF ke Supabase Storage
      const fileExt = pdfFile.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `spos/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('spo_files')
        .upload(filePath, pdfFile);

      if (uploadError) throw uploadError;

      // Ambil url file dari storage
      if (uploadData) {
        // Jika mode real Supabase, dapatkan signedUrl atau url public.
        // Di sini kita buat fallback: Jika mode mock, data.url berisi mock url.
        // Jika mode real, dapatkan public URL atau signed URL.
        const { data: urlData } = await supabase.storage
          .from('spo_files')
          .createSignedUrl(filePath, 60 * 60 * 24 * 365 * 10); // Expire 10 tahun untuk kemudahan
        
        fileUrl = urlData?.signedUrl || uploadData.url || filePath;
      }

      // Dapatkan data session admin
      const { data: { session } } = await supabase.auth.getSession();
      const adminId = session?.user?.id || null;

      // Dapatkan tahun terbit
      const tahunTerbit = new Date(formData.tanggal_terbit).getFullYear();

      // 2. Simpan entri SPO ke database
      const spoEntry = {
        nomor_spo: formData.nomor_spo.trim(),
        nama_spo: formData.nama_spo.trim(),
        bidang_id: Number(formData.bidang_id),
        tanggal_terbit: formData.tanggal_terbit,
        tahun: tahunTerbit,
        tipe: formData.tipe,
        status: formData.status,
        file_url: fileUrl,
        file_nama: fileNama,
        is_downloadable: formData.is_downloadable,
        keterangan: formData.keterangan.trim() || null,
        created_by: adminId,
        parent_spo_id: formData.tipe === 'revisi' ? formData.parent_spo_id || null : null
      };

      const { error: insertError } = await supabase
        .from('spo')
        .insert(spoEntry);

      if (insertError) throw insertError;

      // 3. Jika ini revisi, nonaktifkan berkas induk secara otomatis
      if (formData.tipe === 'revisi' && formData.parent_spo_id) {
        const { error: updateParentError } = await supabase
          .from('spo')
          .update({ status: 'tidak_aktif' })
          .eq('id', formData.parent_spo_id);

        if (updateParentError) {
          console.warn("Gagal merubah status SPO induk:", updateParentError);
        }
      }

      // Kembali ke list
      navigate('/admin/spo');
    } catch (err) {
      console.error("Gagal menambahkan SPO:", err);
      setErrorMsg(err.message || "Gagal menyimpan berkas ke database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto max-h-[calc(100vh-4rem)]">
      {/* Back to List */}
      <div>
        <button
          onClick={() => navigate('/admin/spo')}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          Batal & Kembali
        </button>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Tambah Dokumen SPO</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          Daftarkan berkas Standar Pelayanan Operasional baru ke sistem
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 p-4 bg-rose-50 border-l-4 border-rose-600 rounded-xl text-rose-800 text-sm">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <span className="font-semibold">{errorMsg}</span>
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white border border-slate-100 shadow-sm rounded-2xl p-6 md:p-8">
        <SPOForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/spo')}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
