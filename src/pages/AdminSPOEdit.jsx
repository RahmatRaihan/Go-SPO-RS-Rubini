import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import SPOForm from '../components/SPOForm';
import { FileText, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminSPOEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [spoData, setSpoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchSPO = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('spo')
          .select('*')
          .eq('id', id)
          .single();

        if (error) throw error;
        setSpoData(data);
      } catch (err) {
        console.error("Gagal mengambil rincian SPO:", err);
        setErrorMsg("Gagal memuat rincian dokumen SPO dari database.");
      } finally {
        setLoading(false);
      }
    };
    fetchSPO();
  }, [id]);

  const handleSubmit = async (formData, pdfFile) => {
    setIsSubmitting(true);
    setErrorMsg('');

    try {
      let fileUrl = formData.file_url;
      let fileNama = formData.file_nama;

      // 1. Jika ada PDF baru yang diunggah, ganti berkas lama
      if (pdfFile) {
        const fileExt = pdfFile.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
        const filePath = `spos/${fileName}`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('spo_files')
          .upload(filePath, pdfFile);

        if (uploadError) throw uploadError;

        if (uploadData) {
          const { data: urlData } = await supabase.storage
            .from('spo_files')
            .createSignedUrl(filePath, 60 * 60 * 24 * 365 * 10);
          
          fileUrl = urlData?.signedUrl || uploadData.url || filePath;
          fileNama = pdfFile.name;
        }
      }

      // Dapatkan tahun terbit
      const tahunTerbit = new Date(formData.tanggal_terbit).getFullYear();

      // 2. Simpan entri terupdate ke database
      const updatedSPO = {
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
        parent_spo_id: formData.tipe === 'revisi' ? formData.parent_spo_id || null : null
      };

      const { error: updateError } = await supabase
        .from('spo')
        .update(updatedSPO)
        .eq('id', id);

      if (updateError) throw updateError;

      // 3. Jika diubah menjadi tipe revisi, otomatis nonaktifkan berkas induk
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
      console.error("Gagal memperbarui data SPO:", err);
      setErrorMsg(err.message || "Gagal memperbarui berkas di database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] space-y-4">
        <div className="h-10 w-10 border-4 border-slate-200 border-t-teal-600 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-500 font-semibold">Memuat rincian dokumen...</p>
      </div>
    );
  }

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
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Edit Dokumen SPO</h1>
        <p className="text-sm text-slate-500 font-medium mt-1">
          Ubah detail data Standar Pelayanan Operasional yang terdaftar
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
        {spoData && (
          <SPOForm
            initialData={spoData}
            onSubmit={handleSubmit}
            onCancel={() => navigate('/admin/spo')}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </div>
  );
}
