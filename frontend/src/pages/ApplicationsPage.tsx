import React, { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { Application, ApplicationStatus } from '../types';

const statusTabs: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Prepared', value: 'prepared' },
  { label: 'Applied', value: 'applied' },
  { label: 'Interviewing', value: 'interview' },
  { label: 'Offered', value: 'offer' },
  { label: 'Archived', value: 'rejected' },
];

const statusBorderColor: Record<string, string> = {
  offer: 'border-l-[#4CAF50]',
  applied: 'border-l-primary',
  prepared: 'border-l-tertiary',
  interview: 'border-l-[#FF9800]',
  rejected: 'border-l-error',
};

const statusPillStyles: Record<string, string> = {
  offer: 'bg-[#E8F5E9] text-[#2E7D32] border-l-[3px] border-l-[#4CAF50]',
  applied: 'bg-primary-fixed text-on-primary-fixed-variant border-l-[3px] border-l-primary',
  prepared: 'bg-surface-variant text-on-surface-variant border-l-[3px] border-l-tertiary',
  interview: 'bg-[#FFF3E0] text-[#E65100] border-l-[3px] border-l-[#FF9800]',
  rejected: 'bg-error-container text-error border-l-[3px] border-l-error',
};

const statusLabels: Record<string, string> = {
  offer: 'Offered',
  applied: 'Applied',
  prepared: 'Prepared',
  interview: 'Interviewing',
  rejected: 'Rejected',
  discovered: 'Discovered',
  shortlisted: 'Shortlisted',
};

const ApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tab, setTab] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = {};
      if (tab !== 'all') params.status = tab;
      const res = await apiClient.get('/applications', { params });
      const data = res.data;
      setApplications(
        Array.isArray(data)
          ? data
          : data.applications || data.items || []
      );
    } catch {
      setError('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleStatusChange = async (appId: string, newStatus: ApplicationStatus) => {
    try {
      await apiClient.put(`/applications/${appId}/status`, { status: newStatus });
      setApplications((prev) =>
        prev.map((app) => (app.id === appId ? { ...app, status: newStatus } : app))
      );
      const labels: Record<string, string> = {
        interview: 'Moved to Interview round!',
        offer: 'Congratulations on the offer!',
        rejected: 'Marked as rejected.',
        applied: 'Marked as applied.',
        prepared: 'Put on hold.',
      };
      setSuccess(labels[newStatus] || 'Status updated.');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to update status.');
    }
  };

  const activeCount = applications.filter(
    (a) => a.status !== 'rejected'
  ).length;

  const getNextActions = (app: Application) => {
    switch (app.status) {
      case 'prepared':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleStatusChange(app.id, 'applied')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg bg-primary-container text-on-primary-container hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              Applied
            </button>
            <button
              onClick={() => handleStatusChange(app.id, 'rejected')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg border border-error text-error hover:bg-error/5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">cancel</span>
              Drop
            </button>
          </div>
        );
      case 'applied':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleStatusChange(app.id, 'interview')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg bg-primary text-on-primary hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              Interview
            </button>
            <button
              onClick={() => handleStatusChange(app.id, 'rejected')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg border border-error text-error hover:bg-error/5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">cancel</span>
              Rejected
            </button>
            <button
              onClick={() => handleStatusChange(app.id, 'prepared')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg border border-[#FF9800] text-[#E65100] hover:bg-[#FFF3E0] transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">pause_circle</span>
              On Hold
            </button>
          </div>
        );
      case 'interview':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleStatusChange(app.id, 'offer')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg bg-primary text-on-primary hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]">emoji_events</span>
              Offer
            </button>
            <button
              onClick={() => handleStatusChange(app.id, 'rejected')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg border border-error text-error hover:bg-error/5 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">cancel</span>
              Rejected
            </button>
            <button
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg bg-secondary text-on-secondary hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]">school</span>
              Prep Kit
            </button>
          </div>
        );
      case 'offer':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg bg-primary text-on-primary hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[18px]">thumb_up</span>
              Accept Offer
            </button>
            <button
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg border border-outline text-on-surface hover:bg-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">info</span>
              Details
            </button>
          </div>
        );
      case 'rejected':
        return (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleStatusChange(app.id, 'prepared')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg border border-outline text-on-surface hover:bg-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              Reconsider
            </button>
          </div>
        );
      default:
        return (
          <button
            onClick={() => handleStatusChange(app.id, 'applied')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-label-md rounded-lg bg-primary text-on-primary hover:opacity-90 transition-opacity"
          >
            Mark Applied
          </button>
        );
    }
  };

  const getStatusTimeline = (app: Application) => {
    const steps = ['prepared', 'applied', 'interview', 'offer'];
    const currentIdx = steps.indexOf(app.status);
    const isRejected = app.status === 'rejected';

    return (
      <div className="flex flex-col gap-0">
        {steps.map((step, idx) => {
          const isCompleted = !isRejected && idx <= currentIdx;
          const isCurrent = !isRejected && idx === currentIdx;
          return (
            <div key={step} className="flex items-start gap-3">
              {/* Dot + connector line */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    isCompleted && !isCurrent
                      ? 'bg-[#4CAF50] text-white'
                      : isCurrent
                      ? 'bg-primary text-on-primary animate-pulse'
                      : 'bg-surface-variant text-on-surface-variant'
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  ) : (
                    <span className="text-label-sm font-semibold">{idx + 1}</span>
                  )}
                </div>
                {idx < steps.length - 1 && (
                  <div
                    className={`w-0.5 h-6 ${
                      isCompleted && idx < currentIdx ? 'bg-[#4CAF50]' : 'bg-outline-variant/40'
                    }`}
                  />
                )}
              </div>
              {/* Label */}
              <span
                className={`text-label-md pt-1 ${
                  isCompleted ? 'text-on-surface font-semibold' : 'text-on-surface-variant'
                }`}
              >
                {step.charAt(0).toUpperCase() + step.slice(1)}
              </span>
            </div>
          );
        })}
        {isRejected && (
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <div className="w-0.5 h-4 bg-error" />
              <div className="w-7 h-7 rounded-full flex items-center justify-center bg-error text-on-error shrink-0">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </div>
            </div>
            <span className="text-label-md pt-5 text-error font-semibold">Rejected</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-headline-xl font-bold text-on-surface">My Applications</h1>
          <p className="text-body-md text-on-surface-variant mt-1">
            Tracking {activeCount} active career opportunities.
          </p>
        </div>

        {/* Status filter tabs */}
        <div className="bg-surface-container-low p-1 rounded-xl flex flex-wrap gap-0.5">
          {statusTabs.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`px-4 py-2 rounded-lg text-label-md font-medium transition-all ${
                tab === t.value
                  ? 'bg-surface-bright shadow-sm text-primary'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-4 flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-error-container text-error">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span className="text-body-md">{error}</span>
          </div>
          <button onClick={() => setError('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#E8F5E9] text-[#2E7D32]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
            <span className="text-body-md">{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}

      {/* Table Card */}
      <div className="bg-surface rounded-xl border border-outline-variant/30 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : applications.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-20 h-20 rounded-full bg-surface-variant flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-[40px] text-on-surface-variant">
                work_off
              </span>
            </div>
            <h3 className="text-title-lg font-semibold text-on-surface mb-1">
              No applications found
            </h3>
            <p className="text-body-md text-on-surface-variant mb-6 max-w-sm">
              Apply to jobs from the Jobs page to start tracking your career opportunities.
            </p>
            <a
              href="/jobs"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary text-label-lg font-medium hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[20px]">search</span>
              Start Searching
            </a>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-surface-container-low">
                  <th className="w-12 px-3 py-3" />
                  <th className="text-left px-4 py-3 text-label-lg text-on-surface-variant font-semibold">
                    Job Title
                  </th>
                  <th className="text-left px-4 py-3 text-label-lg text-on-surface-variant font-semibold">
                    Company
                  </th>
                  <th className="text-left px-4 py-3 text-label-lg text-on-surface-variant font-semibold">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 text-label-lg text-on-surface-variant font-semibold">
                    Updated
                  </th>
                  <th className="text-left px-4 py-3 text-label-lg text-on-surface-variant font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => {
                  const isExpanded = expandedId === app.id;
                  const borderClass = statusBorderColor[app.status] || 'border-l-outline-variant';
                  const pillClass = statusPillStyles[app.status] || 'bg-surface-variant text-on-surface-variant';
                  const companyInitial = (app.job?.company || '?').charAt(0).toUpperCase();

                  return (
                    <React.Fragment key={app.id}>
                      {/* Main Row */}
                      <tr
                        className={`border-l-[4px] ${borderClass} border-b border-b-outline-variant/20 hover:bg-surface-container-lowest transition-colors`}
                      >
                        {/* Expand */}
                        <td className="px-3 py-3">
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : app.id)}
                            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-variant transition-colors"
                          >
                            <span className="material-symbols-outlined text-[20px] text-on-surface-variant">
                              {isExpanded ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                            </span>
                          </button>
                        </td>

                        {/* Job Title */}
                        <td className="px-4 py-3">
                          <div>
                            <span className="text-label-lg font-semibold text-on-surface block">
                              {app.job?.title || 'Unknown Job'}
                            </span>
                            {(app.job?.location || app.job?.job_type) && (
                              <span className="text-body-sm text-on-surface-variant">
                                {[app.job?.location, app.job?.job_type].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Company */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center text-label-md font-bold shrink-0">
                              {companyInitial}
                            </div>
                            <span className="text-body-md text-on-surface">
                              {app.job?.company || '-'}
                            </span>
                          </div>
                        </td>

                        {/* Status Pill */}
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block px-3 py-1 rounded-lg text-label-md font-semibold ${pillClass}`}
                          >
                            {statusLabels[app.status] || app.status}
                          </span>
                        </td>

                        {/* Updated Date */}
                        <td className="px-4 py-3">
                          <span className="text-body-md text-on-surface-variant">
                            {app.applied_at
                              ? new Date(app.applied_at).toLocaleDateString()
                              : new Date(app.created_at).toLocaleDateString()}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3">
                          {getNextActions(app)}
                        </td>
                      </tr>

                      {/* Expanded Row */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="p-0 border-b border-b-outline-variant/20">
                            <div className="bg-surface-container-lowest px-16 py-6">
                              <div className="grid grid-cols-12 gap-6">
                                {/* Progress Timeline */}
                                <div className="col-span-7">
                                  <h4 className="text-title-sm font-semibold text-on-surface mb-4">
                                    Progress Timeline
                                  </h4>
                                  {getStatusTimeline(app)}

                                  {/* Job link */}
                                  {app.job?.apply_url && (
                                    <div className="mt-4">
                                      <a
                                        href={app.job.apply_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-primary hover:underline text-body-md"
                                      >
                                        <span className="material-symbols-outlined text-[18px]">open_in_new</span>
                                        Open job listing
                                      </a>
                                    </div>
                                  )}
                                </div>

                                {/* Agent Notes */}
                                <div className="col-span-5">
                                  <h4 className="text-title-sm font-semibold text-on-surface mb-4">
                                    Agent Notes
                                  </h4>
                                  <div className="bg-surface p-4 rounded-xl border border-outline-variant/30">
                                    {app.cover_letter && (
                                      <div className="mb-3">
                                        <span className="text-label-md font-semibold text-on-surface block mb-1">
                                          Cover Letter
                                        </span>
                                        <p className="text-body-sm text-on-surface-variant whitespace-pre-wrap">
                                          {app.cover_letter}
                                        </p>
                                      </div>
                                    )}
                                    {app.notes && (
                                      <div className="mb-3">
                                        <span className="text-label-md font-semibold text-on-surface block mb-1">
                                          Notes
                                        </span>
                                        <p className="text-body-sm text-on-surface-variant whitespace-pre-wrap">
                                          {app.notes}
                                        </p>
                                      </div>
                                    )}
                                    {!app.cover_letter && !app.notes && (
                                      <p className="text-body-sm text-on-surface-variant">
                                        No additional details available.
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationsPage;
