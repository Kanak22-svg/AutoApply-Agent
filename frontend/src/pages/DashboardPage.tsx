import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import apiClient from '../api/client';
import { DashboardStats, Job, Application, ApplicationStatus } from '../types';

const statusColors: Record<string, { bg: string; text: string; border: string }> = {
  offer: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-600' },
  interview: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-600' },
  shortlisted: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-600' },
  applied: { bg: 'bg-primary-fixed', text: 'text-primary', border: 'border-primary' },
  prepared: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-600' },
  discovered: { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-400' },
  rejected: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-600' },
};

function getStatusStyle(status: string) {
  return statusColors[status] || statusColors.discovered;
}

function getScoreColor(score: number) {
  if (score >= 75) return 'bg-green-100 text-green-700';
  if (score >= 50) return 'bg-orange-100 text-orange-700';
  return 'bg-red-100 text-red-700';
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    total_jobs: 0,
    shortlisted_jobs: 0,
    average_match_score: 0,
    applications_submitted: 0,
    pending_applications: 0,
    interviews_scheduled: 0,
  });
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [recentApps, setRecentApps] = useState<Application[]>([]);
  const [chartData, setChartData] = useState<{ name: string; count: number }[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, jobsRes, appsRes] = await Promise.all([
          apiClient.get('/dashboard/stats').catch(() => ({ data: stats })),
          apiClient.get('/jobs?limit=5').catch(() => ({ data: [] })),
          apiClient.get('/applications?limit=5').catch(() => ({ data: [] })),
        ]);
        setStats(statsRes.data);
        setRecentJobs(Array.isArray(jobsRes.data) ? jobsRes.data : jobsRes.data.items || []);
        const apps = Array.isArray(appsRes.data) ? appsRes.data : appsRes.data.items || [];
        setRecentApps(apps);

        const statusCounts: Record<string, number> = {};
        apps.forEach((app: Application) => {
          statusCounts[app.status] = (statusCounts[app.status] || 0) + 1;
        });
        setChartData(
          Object.entries(statusCounts).map(([name, count]) => ({ name, count }))
        );
      } catch {
        // Dashboard will show defaults
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statsCards = [
    {
      label: 'Total Jobs',
      value: stats.total_jobs,
      icon: 'analytics',
      iconBg: 'bg-primary-fixed',
      iconText: 'text-primary',
      trend: `+12% this week`,
      trendColor: 'text-green-600',
    },
    {
      label: 'Shortlisted',
      value: stats.shortlisted_jobs,
      icon: 'star',
      iconBg: 'bg-secondary-fixed',
      iconText: 'text-secondary',
    },
    {
      label: 'Avg Match Score',
      value: `${stats.average_match_score}%`,
      icon: 'speed',
      iconBg: 'bg-green-100',
      iconText: 'text-green-700',
      progress: stats.average_match_score,
    },
    {
      label: 'Applied',
      value: stats.applications_submitted,
      icon: 'send',
      iconBg: 'bg-blue-100',
      iconText: 'text-blue-700',
    },
    {
      label: 'Pending',
      value: stats.pending_applications,
      icon: 'hourglass_empty',
      iconBg: 'bg-orange-100',
      iconText: 'text-orange-700',
    },
    {
      label: 'Interviews',
      value: stats.interviews_scheduled,
      icon: 'event',
      iconBg: 'bg-tertiary-fixed',
      iconText: 'text-tertiary',
    },
  ];

  const funnelData = [
    { name: 'Discovered', count: stats.total_jobs },
    { name: 'Shortlisted', count: stats.shortlisted_jobs },
    { name: 'Applied', count: stats.applications_submitted },
    { name: 'Interview', count: stats.interviews_scheduled },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-headline-xl font-bold text-on-surface">Dashboard</h1>
        <p className="text-body-lg text-on-surface-variant mt-1">
          Welcome back. Your agent is currently analyzing{' '}
          <span className="font-semibold text-primary">{stats.total_jobs}</span> new job matches.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {statsCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl shadow-sm border border-outline-variant/30 p-5 flex items-center justify-between"
          >
            <div className="space-y-1">
              <p className="text-label-md text-on-surface-variant">{card.label}</p>
              <p className="text-headline-lg font-bold text-on-surface">{card.value}</p>
              {card.trend && (
                <p className={`text-label-sm ${card.trendColor || 'text-on-surface-variant'}`}>
                  {card.trend}
                </p>
              )}
              {card.progress !== undefined && (
                <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-green-600 h-1.5 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(card.progress, 100)}%` }}
                  />
                </div>
              )}
            </div>
            <div className={`${card.iconBg} ${card.iconText} rounded-lg p-3`}>
              <span className="material-symbols-outlined text-2xl">{card.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Middle Section */}
      <div className="grid grid-cols-12 gap-4">
        {/* Recent Job Matches */}
        <div className="col-span-12 lg:col-span-7">
          <div className="bg-white rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/20">
              <h2 className="text-title-lg font-semibold text-on-surface">Recent Job Matches</h2>
              <button className="text-label-md text-primary hover:text-primary/80 font-medium">
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-container-low">
                    <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                      Company
                    </th>
                    <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                      Position
                    </th>
                    <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                      Location
                    </th>
                    <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                      Score
                    </th>
                    <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20">
                  {recentJobs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10">
                        <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2 block">
                          work_off
                        </span>
                        <p className="text-body-md text-on-surface-variant">
                          No jobs discovered yet. Start a job search!
                        </p>
                      </td>
                    </tr>
                  ) : (
                    recentJobs.map((job) => {
                      const score = Math.floor(Math.random() * 40) + 60; // placeholder score
                      return (
                        <tr key={job.id} className="hover:bg-surface-container-low/50 transition-colors">
                          <td className="px-5 py-3 font-semibold text-on-surface">{job.company}</td>
                          <td className="px-5 py-3 text-on-surface-variant">{job.title}</td>
                          <td className="px-5 py-3 text-on-surface-variant">{job.location}</td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-label-sm font-medium ${getScoreColor(score)}`}
                            >
                              {score}%
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <a
                              href={job.apply_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-primary/80 font-medium text-label-sm"
                            >
                              Apply
                            </a>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Application Funnel */}
        <div className="col-span-12 lg:col-span-5">
          <div className="bg-white rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden h-full flex flex-col">
            <div className="px-5 py-4 border-b border-outline-variant/20">
              <h2 className="text-title-lg font-semibold text-on-surface">Application Funnel</h2>
            </div>
            <div className="flex-1 p-4 min-h-[280px]">
              {chartData.length > 0 || funnelData.some((d) => d.count > 0) ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData.length > 0 ? chartData : funnelData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '8px',
                        border: '1px solid #e0e0e0',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="count" name="Applications" fill="#6750A4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-[250px]">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
                    bar_chart
                  </span>
                  <p className="text-body-md text-on-surface-variant">No application data yet.</p>
                </div>
              )}
            </div>
            {/* Legend grid */}
            <div className="grid grid-cols-2 gap-2 px-5 pb-4">
              {(chartData.length > 0 ? chartData : funnelData).map((item) => (
                <div key={item.name} className="flex items-center gap-2 text-label-sm text-on-surface-variant">
                  <div className="w-3 h-3 rounded-sm bg-[#6750A4]" />
                  <span>
                    {item.name}: <span className="font-semibold text-on-surface">{item.count}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Active Applications */}
      <div className="bg-white rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/20">
          <h2 className="text-title-lg font-semibold text-on-surface">Recent Active Applications</h2>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant/40 text-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors">
              <span className="material-symbols-outlined text-lg">filter_list</span>
              Filter
            </button>
            <button className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant/40 text-label-md text-on-surface-variant hover:bg-surface-container-low transition-colors">
              <span className="material-symbols-outlined text-lg">download</span>
              Export
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Applicant Profile
                </th>
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Target Role
                </th>
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Applied Date
                </th>
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Source
                </th>
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Status
                </th>
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Next Step
                </th>
                <th className="text-left px-5 py-3 text-label-md text-on-surface-variant font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {recentApps.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10">
                    <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2 block">
                      description
                    </span>
                    <p className="text-body-md text-on-surface-variant">No applications yet.</p>
                  </td>
                </tr>
              ) : (
                recentApps.map((app) => {
                  const style = getStatusStyle(app.status);
                  const jobTitle = app.job?.title || `Job #${app.job_id}`;
                  const company = app.job?.company || '-';
                  const source = app.job?.source || 'Auto';
                  const appliedDate = app.applied_at
                    ? new Date(app.applied_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })
                    : '-';

                  return (
                    <tr key={app.id} className="group hover:bg-surface-container-low/50 transition-colors">
                      {/* Applicant Profile */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center text-label-md font-semibold">
                            {(app.job?.company || 'U')[0].toUpperCase()}
                          </div>
                          <span className="font-medium text-on-surface">
                            {app.job?.company || 'User'}
                          </span>
                        </div>
                      </td>
                      {/* Target Role */}
                      <td className="px-5 py-3">
                        <div>
                          <p className="font-medium text-on-surface">{jobTitle}</p>
                          <p className="text-label-sm text-on-surface-variant">{company}</p>
                        </div>
                      </td>
                      {/* Applied Date */}
                      <td className="px-5 py-3 text-on-surface-variant">{appliedDate}</td>
                      {/* Source */}
                      <td className="px-5 py-3">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface-container-low text-label-sm text-on-surface-variant font-medium">
                          {source}
                        </span>
                      </td>
                      {/* Status */}
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-label-sm font-medium border-l-[3px] ${style.bg} ${style.text} ${style.border}`}
                        >
                          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                        </span>
                      </td>
                      {/* Next Step */}
                      <td className="px-5 py-3 text-on-surface-variant text-label-sm">
                        {app.status === 'interview'
                          ? 'Prepare for interview'
                          : app.status === 'applied'
                            ? 'Awaiting response'
                            : app.status === 'offer'
                              ? 'Review offer'
                              : app.status === 'shortlisted'
                                ? 'Submit application'
                                : '-'}
                      </td>
                      {/* Actions */}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-1 rounded hover:bg-surface-container-low text-on-surface-variant">
                            <span className="material-symbols-outlined text-lg">visibility</span>
                          </button>
                          <button className="p-1 rounded hover:bg-surface-container-low text-on-surface-variant">
                            <span className="material-symbols-outlined text-lg">edit</span>
                          </button>
                          <button className="p-1 rounded hover:bg-surface-container-low text-on-surface-variant">
                            <span className="material-symbols-outlined text-lg">more_vert</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
