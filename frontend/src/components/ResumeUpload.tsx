import React, { useState, useCallback } from 'react';
import apiClient from '../api/client';

interface ResumeUploadProps {
  onUploadSuccess: () => void;
}

const ResumeUpload: React.FC<ResumeUploadProps> = ({ onUploadSuccess }) => {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!allowedTypes.includes(file.type)) {
      setError('Only PDF and DOCX files are accepted.');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);
    setProgress(0);

    const formData = new FormData();
    formData.append('file', file);

    try {
      await apiClient.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            setProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
          }
        },
      });
      setSuccess(`"${file.name}" uploaded successfully!`);
      onUploadSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleUpload(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
    e.target.value = '';
  };

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => document.getElementById('resume-file-input')?.click()}
        className={`
          border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer
          transition-all duration-200
          ${dragging
            ? 'border-primary bg-primary/5'
            : 'border-outline-variant hover:border-primary hover:bg-primary/5'
          }
        `}
      >
        <input
          id="resume-file-input"
          type="file"
          accept=".pdf,.docx"
          hidden
          onChange={handleFileInput}
        />
        <div className="flex justify-center mb-4">
          <div className="h-16 w-16 bg-primary-fixed rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-3xl">cloud_upload</span>
          </div>
        </div>
        <h3 className="text-headline-md text-on-surface mb-1">Upload New Resume</h3>
        <p className="text-body-md text-outline">
          Drag and drop your PDF or DOCX file here, or click to browse
        </p>
      </div>

      {uploading && (
        <div className="mt-4">
          <div className="w-full bg-surface-container-highest rounded-full h-2 overflow-hidden">
            <div
              className="bg-primary h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-label-md text-outline mt-1">Uploading... {progress}%</p>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-center gap-2 bg-error-container text-on-error-container rounded-xl px-4 py-3">
          <span className="material-symbols-outlined text-lg">error</span>
          <span className="text-body-md flex-1">{error}</span>
          <button onClick={() => setError(null)} className="hover:opacity-70">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {success && (
        <div className="mt-4 flex items-center gap-2 bg-green-50 text-green-800 rounded-xl px-4 py-3">
          <span className="material-symbols-outlined text-lg">check_circle</span>
          <span className="text-body-md flex-1">{success}</span>
          <button onClick={() => setSuccess(null)} className="hover:opacity-70">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
