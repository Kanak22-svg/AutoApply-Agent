import React, { useEffect, useState } from 'react';
import ResumeUpload from '../components/ResumeUpload';
import apiClient from '../api/client';
import { Resume } from '../types';
import { useNavigate } from 'react-router-dom';

const ResumesPage: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchResumes = async () => {
    try {
      const res = await apiClient.get('/resumes');
      setResumes(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Failed to load resumes.');
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleSetDefault = async (id: string) => {
    try {
      await apiClient.put(`/resumes/${id}/default`);
      fetchResumes();
    } catch {
      setError('Failed to set default resume.');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiClient.delete(`/resumes/${deleteId}`);
      setDeleteId(null);
      fetchResumes();
    } catch {
      setError('Failed to delete resume.');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-headline-xl text-on-surface">Resume Management</h1>
        <p className="text-body-lg text-outline mt-1">
          Upload, organize, and manage your resumes for job applications.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-4 flex items-center gap-2 bg-error-container text-on-error-container rounded-xl px-4 py-3">
          <span className="material-symbols-outlined text-lg">error</span>
          <span className="text-body-md flex-1">{error}</span>
          <button onClick={() => setError('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {/* Upload Section - Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Drop Zone */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <ResumeUpload onUploadSuccess={fetchResumes} />
        </div>

        {/* AI Insights Card */}
        <div className="lg:col-span-1 glass-card rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-10 w-10 bg-primary-fixed rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">auto_awesome</span>
              </div>
              <h3 className="text-headline-md text-on-surface">AI Insights</h3>
            </div>
            <p className="text-body-md text-outline mb-2">
              Your resumes are analyzed for ATS compatibility and keyword optimization.
            </p>
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">trending_up</span>
                <span className="text-body-md text-on-surface">
                  {resumes.length} resume{resumes.length !== 1 ? 's' : ''} uploaded
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                <span className="text-body-md text-on-surface">
                  {resumes.filter((r) => r.is_default).length ? 'Default resume set' : 'No default set'}
                </span>
              </div>
            </div>
          </div>
          {resumes.length > 0 ? (
            <button
              onClick={() => {
                const defaultResume = resumes.find((r) => r.is_default) || resumes[0];
                if (defaultResume) navigate(`/resumes/${defaultResume.id}`);
              }}
              className="w-full py-2.5 px-4 bg-primary/10 text-primary rounded-full text-label-lg hover:bg-primary/20 transition-colors"
            >
              View Best Resume
            </button>
          ) : (
            <button
              onClick={() => document.getElementById('resume-file-input')?.click()}
              className="w-full py-2.5 px-4 bg-primary text-on-primary rounded-full text-label-lg hover:opacity-90 transition-opacity"
            >
              Upload First Resume
            </button>
          )}
        </div>
      </div>

      {/* Resume Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resumes.map((resume) => (
          <div
            key={resume.id}
            className={`bg-surface rounded-2xl p-6 shadow-sm transition-all hover:shadow-md ${
              resume.is_default
                ? 'border-2 border-primary'
                : 'border border-outline-variant/30'
            }`}
          >
            {/* Card Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                    resume.is_default
                      ? 'bg-primary-fixed'
                      : 'bg-surface-container-highest'
                  }`}
                >
                  <span className="material-symbols-outlined text-primary text-xl">description</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-headline-md text-on-surface truncate">
                    {resume.file_url?.split('/').pop() || 'Resume'}
                  </h3>
                  <p className="text-label-md text-outline">
                    Uploaded {new Date(resume.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {resume.is_default && (
                <span className="bg-primary text-on-primary text-label-md px-3 py-1 rounded-full whitespace-nowrap">
                  Default
                </span>
              )}
            </div>

            {/* Info Items */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-lg">check_circle</span>
                <span className="text-body-md text-on-surface-variant">ATS Optimized</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-outline text-lg">info</span>
                <span className="text-body-md text-on-surface-variant">Targeted Resume</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-outline-variant/30">
              <button
                onClick={() => navigate(`/resumes/${resume.id}`)}
                className="flex items-center gap-1.5 text-primary text-label-lg hover:bg-primary/10 px-3 py-1.5 rounded-full transition-colors"
              >
                <span className="material-symbols-outlined text-lg">visibility</span>
                View
              </button>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleSetDefault(resume.id)}
                  className={`p-2 rounded-full transition-colors ${
                    resume.is_default
                      ? 'text-primary bg-primary/10'
                      : 'text-outline hover:text-primary hover:bg-primary/10'
                  }`}
                  title="Set as default"
                >
                  <span className="material-symbols-outlined text-xl">
                    {resume.is_default ? 'star' : 'star_border'}
                  </span>
                </button>
                <button
                  onClick={() => setDeleteId(resume.id)}
                  className="p-2 rounded-full text-outline hover:text-error hover:bg-error-container transition-colors"
                  title="Delete"
                >
                  <span className="material-symbols-outlined text-xl">delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}

        {resumes.length === 0 && (
          <div className="col-span-full text-center py-16">
            <div className="flex justify-center mb-4">
              <div className="h-20 w-20 bg-surface-container-highest rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-outline text-4xl">description</span>
              </div>
            </div>
            <h3 className="text-headline-md text-on-surface mb-1">No resumes uploaded yet</h3>
            <p className="text-body-md text-outline">Upload your first resume to get started.</p>
          </div>
        )}
      </div>

      {/* Recent Activity Table */}
      {resumes.length > 0 && (
        <div className="mt-10">
          <h2 className="text-headline-md text-on-surface mb-4">Recent Activity</h2>
          <div className="bg-surface rounded-2xl shadow-sm border border-outline-variant/30 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className="text-left text-label-lg text-outline px-6 py-3">Resume</th>
                  <th className="text-left text-label-lg text-outline px-6 py-3">Date</th>
                  <th className="text-left text-label-lg text-outline px-6 py-3">Status</th>
                  <th className="text-left text-label-lg text-outline px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {resumes.slice(0, 5).map((resume) => (
                  <tr key={resume.id} className="border-t border-outline-variant/20 hover:bg-surface-container-low/50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-lg">description</span>
                        <span className="text-body-md text-on-surface truncate max-w-[200px]">
                          {resume.file_url?.split('/').pop() || 'Resume'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-body-md text-outline">
                      {new Date(resume.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`text-label-md px-2.5 py-1 rounded-full ${
                          resume.is_default
                            ? 'bg-primary/10 text-primary'
                            : 'bg-surface-container-highest text-outline'
                        }`}
                      >
                        {resume.is_default ? 'Default' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => navigate(`/resumes/${resume.id}`)}
                        className="text-primary text-label-lg hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDeleteId(null)}
          />
          <div className="relative bg-surface rounded-2xl shadow-xl max-w-md w-full mx-4 p-6">
            <h3 className="text-headline-md text-on-surface mb-2">Delete Resume</h3>
            <p className="text-body-md text-outline mb-6">
              Are you sure you want to delete this resume? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-5 py-2.5 text-label-lg text-on-surface hover:bg-surface-container-highest rounded-full transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-5 py-2.5 text-label-lg bg-error text-on-error rounded-full hover:bg-error/90 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumesPage;
