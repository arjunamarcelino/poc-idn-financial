'use client';

import { useState } from 'react';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleUpload() {
    if (!file) return;
    setStatus('uploading');
    setMessage('');

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

      // Step 1: Get upload URL from API
      const res = await fetch(`${apiUrl}/documents/upload-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || 'application/pdf',
          sizeBytes: file.size,
        }),
      });

      if (!res.ok) throw new Error('Failed to get upload URL');
      const { documentId } = await res.json();

      // Step 2: Trigger processing
      const processRes = await fetch(`${apiUrl}/documents/${documentId}/process`, {
        method: 'POST',
      });

      if (!processRes.ok) throw new Error('Failed to start processing');

      setStatus('done');
      setMessage(`Document ${documentId} queued for processing.`);
      setFile(null);
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Upload failed');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Upload Document</h1>

      <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-8">
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setStatus('idle');
            setMessage('');
          }}
          className="block w-full text-sm text-gray-500 file:mr-4 file:rounded file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-blue-700 hover:file:bg-blue-100"
        />

        {file && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-700">
              <span className="font-medium">{file.name}</span> ({(file.size / 1024).toFixed(1)} KB)
            </p>
            <button
              onClick={handleUpload}
              disabled={status === 'uploading'}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {status === 'uploading' ? 'Uploading...' : 'Upload & Process'}
            </button>
          </div>
        )}

        {message && (
          <p
            className={`mt-4 text-sm ${status === 'error' ? 'text-red-600' : 'text-green-600'}`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
