'use client';

import { useRef, useState } from 'react';

export interface UploadedImage {
  url: string;
  variants?: { width: number; url: string }[];
}

interface Props {
  onUploaded: (image: UploadedImage) => void;
  disabled?: boolean;
  className?: string;
}

export function ImageUploader({ onUploaded, disabled, className }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const upload = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (!data.ok) {
        if (data.error?.code === 'r2_not_configured') {
          setError(
            'R2 non configuré — utilisez l\'option "ajouter par URL" ci-dessous, ou renseignez R2_* dans .env.',
          );
        } else {
          setError(data.error?.message ?? 'Upload échoué.');
        }
        return;
      }
      onUploaded(data.data);
    } catch {
      setError('Erreur réseau.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void upload(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) void upload(file);
  };

  return (
    <div className={className}>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !uploading) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed p-6 text-center transition ${
          dragOver ? 'border-primary bg-stone-50' : 'border-stone-300'
        } ${disabled || uploading ? 'cursor-not-allowed opacity-50' : 'hover:border-stone-400'}`}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="hidden"
          disabled={disabled || uploading}
        />
        <p className="text-sm font-medium">
          {uploading ? 'Téléversement…' : 'Cliquez ou glissez une image'}
        </p>
        <p className="text-xs text-stone-500">
          JPEG / PNG / WebP — 10 MB max — converti en WebP 1600/800/400 px
        </p>
      </div>
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
