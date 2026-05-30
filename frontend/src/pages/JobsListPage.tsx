import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import JobCard from '../components/JobCard';
import apiClient from '../api/client';
import { Job } from '../types';

const JobsListPage: React.FC = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all');

  // Apply flow state
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, page_size: 12 };
      if (search) params.title = search;
      if (locationFilter) params.location = locationFilter;

      const res = await apiClient.get('/jobs', { params });
      const data = res.data;
      if (Array.isArray(data)) {
        setJobs(data);
        setTotalPages(Math.max(1, Math.ceil(data.length / 12)));
      } else {
        setJobs(data.jobs || data.items || []);
        setTotalPages(Math.max(1, Math.ceil((data.total || 0) / 12)));
      }
    } catch {
      setError('Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [page, search, locationFilter, scoreFilter]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleShortlist = async (jobId: string) => {
    try {
      await apiClient.post(`/jobs/${jobId}/shortlist`);
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, is_shortlisted: !j.is_shortlisted } : j))
      );
    } catch {
      setError('Failed to update shortlist.');
    }
  };

  const handleApply = async (jobId: string) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;

    try {
      const res = await apiClient.post('/applications', {
        job_id: jobId,
        status: 'prepared',
      });
      setApplicationId(res.data.id);
      setApplyingJob(job);

      if (job.apply_url) {
        window.open(job.apply_url, '_blank', 'noopener,noreferrer');
      }

      setApplyDialogOpen(true);
    } catch (err: any) {
      const detail = err.response?.data?.detail || '';
      if (detail.includes('already exists')) {
        if (job.apply_url) {
          window.open(job.apply_url, '_blank', 'noopener,noreferrer');
        }
        setApplyingJob(job);
        setApplyDialogOpen(true);
      } else {
        setError(detail || 'Failed to create application.');
      }
    }
  };

  const handleApplicationStatus = async (status: string) => {
    if (applicationId) {
      try {
        await apiClient.put(`/applications/${applicationId}/status`, { status });
      } catch {
        // Silently fail, user can update later
      }
    }
    setApplyDialogOpen(false);
    setApplyingJob(null);
    setApplicationId(null);

    if (status === 'applied') {
      setSuccess('Application marked as submitted! Tracking it on the Applications page.');
      setTimeout(() => {
        navigate('/applications');
      }, 2000);
    } else if (status === 'prepared') {
      setSuccess('Application saved. You can complete it later from the Applications page.');
    }
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);
    start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  return (
    <div>
      {/* Alerts */}
      {error && (
        <div className="mb-4 flex items-center justify-between bg-error-container/30 border border-error/30 text-on-error-container rounded-lg px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-error text-xl">error</span>
            <span className="text-body-md">{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 hover:bg-error/10 rounded-full transition-colors">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center justify-between bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-green-600 text-xl">check_circle</span>
            <span className="text-body-md">{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="p-1 hover:bg-green-100 rounded-full transition-colors">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        {/* Search */}
        <div className="relative min-w-[250px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">search</span>
          <input
            type="text"
            placeholder="Search jobs..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-outline-variant rounded-lg text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        {/* Location */}
        <div className="relative min-w-[200px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl">location_on</span>
          <input
            type="text"
            placeholder="Location"
            value={locationFilter}
            onChange={(e) => {
              setLocationFilter(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-outline-variant rounded-lg text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        {/* Match Score select */}
        <div className="relative min-w-[160px]">
          <select
            value={scoreFilter}
            onChange={(e) => {
              setScoreFilter(e.target.value);
              setPage(1);
            }}
            className="w-full appearance-none px-4 py-2.5 bg-white border border-outline-variant rounded-lg text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors pr-10 cursor-pointer"
          >
            <option value="all">All Scores</option>
            <option value="75">75+ (High)</option>
            <option value="50">50+ (Medium)</option>
            <option value="25">25+ (Low)</option>
          </select>
          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-xl pointer-events-none">expand_more</span>
        </div>

        {/* All Filters button */}
        <button className="flex items-center gap-2 px-4 py-2.5 border border-outline-variant rounded-lg text-body-md text-on-surface-variant hover:bg-surface-container transition-colors">
          <span className="material-symbols-outlined text-xl">filter_list</span>
          All Filters
        </button>

        {/* Spacer + count */}
        <div className="flex-1" />
        {!loading && jobs.length > 0 && (
          <span className="text-body-md text-on-surface-variant">
            Showing <span className="font-semibold text-on-surface">{jobs.length}</span> relevant opportunities
          </span>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-surface-container-high border-t-primary rounded-full animate-spin" />
            <span className="text-body-md text-on-surface-variant">Loading jobs...</span>
          </div>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16">
          <span className="material-symbols-outlined text-5xl text-outline-variant mb-3 block">work_off</span>
          <h3 className="text-headline-md text-on-surface mb-1">No jobs found</h3>
          <p className="text-body-md text-on-surface-variant">
            Try adjusting your filters or start a new search.
          </p>
        </div>
      ) : (
        <>
          {/* Jobs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onShortlist={handleShortlist}
                onApply={handleApply}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-body-md text-on-surface-variant hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <span className="material-symbols-outlined text-lg">chevron_left</span>
                Previous
              </button>

              {getPageNumbers().map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-lg text-body-md font-medium transition-colors ${
                    p === page
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:bg-surface-container'
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-body-md text-on-surface-variant hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <span className="material-symbols-outlined text-lg">chevron_right</span>
              </button>
            </div>
          )}
        </>
      )}

      {/* Apply Dialog (Modal) */}
      {applyDialogOpen && (
        <div
          className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => handleApplicationStatus('prepared')}
        >
          <div
            className="bg-surface rounded-2xl shadow-xl w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-2">
              <h2 className="text-headline-md text-on-surface">Application Status</h2>
              <button
                onClick={() => handleApplicationStatus('prepared')}
                className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-on-surface-variant">close</span>
              </button>
            </div>

            {/* Content */}
            <div className="px-6 py-4">
              {applyingJob && (
                <div className="mb-5">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-primary">work</span>
                    </div>
                    <div>
                      <h3 className="text-label-lg text-on-surface">{applyingJob.title}</h3>
                      <p className="text-label-md text-on-surface-variant">
                        {applyingJob.company} &bull; {applyingJob.location}
                      </p>
                    </div>
                  </div>
                  {applyingJob.apply_url && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-fixed/30 border border-primary/20 text-label-md text-primary">
                      <span className="material-symbols-outlined text-base">open_in_new</span>
                      Application page opened in new tab
                    </div>
                  )}
                </div>
              )}

              <p className="text-body-lg font-medium text-on-surface mb-4">
                Did you complete the application?
              </p>

              {/* Action buttons stacked */}
              <div className="flex flex-col gap-3">
                {/* Mark as Submitted */}
                <button
                  onClick={() => handleApplicationStatus('applied')}
                  className="flex items-start gap-3 w-full px-4 py-3.5 rounded-xl border-2 border-primary bg-primary/5 hover:bg-primary/10 transition-colors text-left"
                >
                  <span className="material-symbols-outlined text-primary mt-0.5">send</span>
                  <div>
                    <span className="text-label-lg text-on-surface block">Mark as Submitted</span>
                    <span className="text-label-md text-on-surface-variant">
                      Mark as applied and track on Applications page
                    </span>
                  </div>
                </button>

                {/* Apply Later */}
                <button
                  onClick={() => handleApplicationStatus('prepared')}
                  className="flex items-start gap-3 w-full px-4 py-3.5 rounded-xl border border-outline-variant hover:bg-surface-container transition-colors text-left"
                >
                  <span className="material-symbols-outlined text-on-surface-variant mt-0.5">schedule</span>
                  <div>
                    <span className="text-label-lg text-on-surface block">Apply Later</span>
                    <span className="text-label-md text-on-surface-variant">
                      Save as pending -- you can update status anytime
                    </span>
                  </div>
                </button>

                {/* Not Interested */}
                <button
                  onClick={() => handleApplicationStatus('discovered')}
                  className="flex items-start gap-3 w-full px-4 py-3.5 rounded-xl border border-outline-variant hover:bg-error-container/20 transition-colors text-left"
                >
                  <span className="material-symbols-outlined text-error mt-0.5">block</span>
                  <div>
                    <span className="text-label-lg text-error block">Not Interested</span>
                    <span className="text-label-md text-on-surface-variant">
                      Keep in records but don't track
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 pb-5 pt-2">
              <p className="text-label-md text-on-surface-variant text-center">
                Automated tracking enabled for this role.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobsListPage;
