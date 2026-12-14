import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AdminFileUploadProps {
  label: string;
  accept: string;
  onUploaded: (url: string, meta?: { sizeBytes: number; filename: string }) => void;
}

export const AdminFileUpload: React.FC<AdminFileUploadProps> = ({
  label,
  accept,
  onUploaded,
}) => {
  const { getBearerHeaders } = useApp();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });

      const headers = await getBearerHeaders();
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64Data,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        url?: string;
        sizeBytes?: number;
        filename?: string;
      };
      if (!res.ok || !json.url) {
        throw new Error(json.error || 'Upload failed.');
      }
      onUploaded(json.url, {
        sizeBytes: json.sizeBytes || file.size,
        filename: json.filename || file.name,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'File upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-1">
      <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0B2A4A] cursor-pointer transition-colors">
        <Upload className="w-3.5 h-3.5 text-[#15803D]" />
        <span>{uploading ? 'Uploading...' : label}</span>
        <input
          type="file"
          accept={accept}
          onChange={(e) => void handleFileChange(e)}
          disabled={uploading}
          className="sr-only"
        />
      </label>
      {error && <div className="text-xs text-red-600">{error}</div>}
    </div>
  );
};
