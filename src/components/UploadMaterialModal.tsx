import React, { useRef, useState } from 'react';
import { Upload, FileText, X, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { StudyModule } from '../types/matdis';

interface UploadMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onModuleCreated: (module: StudyModule) => void;
}

export const UploadMaterialModal: React.FC<UploadMaterialModalProps> = ({
  isOpen,
  onClose,
  onModuleCreated,
}) => {
  const [customTitle, setCustomTitle] = useState('');
  const [textContent, setTextContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setStatus('error');
      setErrorMessage('Ukuran file melebihi batas maksimal 20 MB.');
      return;
    }
    setSelectedFile(file);
    setStatus('idle');
    setErrorMessage('');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !textContent.trim()) {
      setStatus('error');
      setErrorMessage('Unggah file materi (PDF/Gambar/Teks) atau tempelkan catatan materi terlebih dahulu.');
      return;
    }

    setStatus('uploading');
    setErrorMessage('');

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      if (customTitle.trim()) {
        formData.append('customTitle', customTitle.trim());
      }
      if (textContent.trim()) {
        formData.append('textContent', textContent.trim());
      }

      const response = await fetch('/api/analyze-material', {
        method: 'POST',
        body: formData,
      });

      const rawBody = await response.text();
      let data: any = null;
      try {
        data = rawBody ? JSON.parse(rawBody) : null;
      } catch {
        data = null;
      }

      if (!response.ok) {
        const msg =
          data?.error ||
          (response.status === 503
            ? 'Server AI sedang mengalami kepadatan permintaan sementara. Silakan coba klik ulang beberapa detik lagi.'
            : 'Gagal memproses materi. Silakan coba lagi.');
        throw new Error(msg);
      }

      if (!data?.module) {
        throw new Error('Respons server tidak memuat struktur modul.');
      }

      onModuleCreated(data.module as StudyModule);
      setCustomTitle('');
      setTextContent('');
      setSelectedFile(null);
      setStatus('idle');
      onClose();
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err?.message || 'Terjadi kesalahan saat menganalisis materi.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <h2 id="upload-modal-title" className="text-lg font-semibold text-[#0F172A]">
              Unggah Materi Matematika Diskrit
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Materi akan dipetakan otomatis menjadi Mind Map konsep dan paket kuis campuran.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={status === 'uploading'}
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors disabled:opacity-50"
            aria-label="Tutup modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-1.5">
            <label htmlFor="module-title" className="block text-sm font-medium text-[#0F172A]">
              Judul Modul (opsional)
            </label>
            <input
              id="module-title"
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              disabled={status === 'uploading'}
              placeholder="Contoh: Logika Proposisi, Relasi & Fungsi, atau Induksi Matematika"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-[#0F172A]">
              File Materi Kuliah (PDF, Gambar Slide, atau TXT/MD)
            </span>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => status !== 'uploading' && fileInputRef.current?.click()}
              className={`rounded-xl border border-dashed p-5 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-[#0284C7] bg-[#F0F9FF]'
                  : selectedFile
                    ? 'border-[#059669] bg-[#ECFDF5]/50'
                    : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0284C7]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.md"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
                className="hidden"
              />
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                  <div className="text-left">
                    <div className="text-sm font-medium text-[#0F172A] truncate max-w-xs">
                      {selectedFile.name}
                    </div>
                    <div className="text-xs text-[#64748B] tabular-nums">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Klik untuk ganti file
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Upload className="w-6 h-6 text-[#0284C7] mx-auto" />
                  <div className="text-sm font-medium text-[#0F172A]">
                    Seret file ke sini atau klik untuk memilih
                  </div>
                  <div className="text-xs text-[#64748B]">
                    Mendukung PDF slide kuliah, foto catatan (PNG/JPG), atau teks (maks. 20 MB)
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="material-text" className="block text-sm font-medium text-[#0F172A]">
              Atau Tempel Catatan / Ringkasan Materi
            </label>
            <textarea
              id="material-text"
              rows={4}
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              disabled={status === 'uploading'}
              placeholder="Tempel definisi, teorema, atau teks materi Matematika Diskrit di sini..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0284C7]"
            />
          </div>

          {status === 'error' && errorMessage && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-sm text-[#B91C1C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {status === 'uploading' && (
            <div className="flex items-center gap-3 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] p-3.5 text-sm text-[#0369A1]">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>
                Sedang menganalisis materi, memetakan konsep Mind Map, dan menyusun soal kuis...
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              disabled={status === 'uploading'}
              className="px-4 py-2 rounded-lg text-sm font-medium text-[#475569] hover:bg-[#F1F5F9] transition-colors disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={status === 'uploading'}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-[#0284C7] text-white hover:bg-[#0369A1] transition-colors disabled:opacity-60"
            >
              {status === 'uploading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Buat Mind Map & Kuis</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
