'use client';

import { useState, useRef } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, X, CheckCircle2, AlertCircle } from 'lucide-react';

interface FileDropzoneProps {
  onFileSelected: (file: File | null, fileUrl: string) => void;
}

export function FileDropzone({ onFileSelected }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const processFile = (file: File) => {
    setError(null);
    // Validate Size < 10MB
    if (file.size > 10 * 1024 * 1024) {
      setError('El archivo supera el límite de 10 MB');
      return;
    }

    // Validate type (image or pdf)
    const isValidType = file.type.startsWith('image/') || file.type === 'application/pdf';
    if (!isValidType) {
      setError('Tipo de archivo no permitido. Solo se aceptan PDF o Imágenes (PNG, JPG, WEBP)');
      return;
    }

    setSelectedFile(file);

    // Generate local preview URL
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onFileSelected(file, url);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      processFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setError(null);
    onFileSelected(null, '');
    if (inputRef.current) inputRef.current.value = '';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-300">
        Comprobante de Pago (Arrastra el archivo aquí)
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && (
        <div className="flex items-center gap-1.5 p-2.5 rounded-lg bg-rose-950/40 border border-rose-800 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-sky-400 bg-sky-950/40'
              : 'border-slate-800 bg-slate-950 hover:border-slate-700'
          }`}
        >
          <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-2 text-sky-400">
            <UploadCloud className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-slate-200">
            Arrastra tu comprobante aquí o <span className="text-sky-400 hover:underline">haz clic para examinar</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Formatos soportados: PDF, PNG, JPG o WEBP (Máx. 10 MB)
          </p>
        </div>
      ) : (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            {selectedFile.type.startsWith('image/') && previewUrl ? (
              <img
                src={previewUrl}
                alt="Comprobante"
                className="w-10 h-10 object-cover rounded-lg border border-slate-800 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-sky-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
            )}

            <div className="truncate">
              <div className="text-xs font-bold text-white truncate">{selectedFile.name}</div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>{formatFileSize(selectedFile.size)}</span>
                <span>•</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
                  <CheckCircle2 className="w-3 h-3" /> Archivo Seleccionado
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={clearFile}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900"
            title="Quitar archivo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
