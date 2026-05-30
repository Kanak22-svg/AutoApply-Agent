import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Job, JobMatch } from '../types';

const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [match, setMatch] = useState<JobMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const [jobRes, matchRes] = await Promise.all([
          apiClient.get(`/jobs/${id}`),
          apiClient.get(`/jobs/${id}/match`).catch(() => ({ data: null })),
        ]);
        setJob(jobRes.data);
        setMatch(matchRes.data);
      } catch {
        setError('Failed to load job details.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleAction = async (action: string) => {
    setActionLoading(action);
    setError('');
    setSuccess('');
    try {
      switch (action) {
        case 'match':
          const matchRes = await apiClient.post(`/jobs/${id}/match`);
          setMatch(matchRes.data);
          setSuccess('Resume matched successfully!');
          break;
        case 'tailor':
          await apiClient.post(`/jobs/${id}/tailor-resume`);
          setSuccess('Tailored resume generated!');
          break;
        case 'cover-letter':
          await apiClient.post(`/jobs/${id}/cover-letter`);
          setSuccess('Cover letter generated!');
          break;
        case 'apply':
          await apiClient.post('/applications', { job_id: Number(id) });
          setSuccess('Application created!');
          break;
        case 'auto-apply':
          await apiClient.post(`/jobs/${id}/auto-apply`);
          setSuccess('Automated application started!');
          break;
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || `Failed to ${action}.`);
    } finally {
      setActionLoading(null);
    }
  };

  const scoreCircle = (score: number) => {
    const radius = 48;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    return (
      <svg className="w-28 h-28" viewBox="0 0 112 112">
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="8"
        />
        <circle
          cx="56"
          cy="56"
          r={radius}
          fill="none"
          stroke="white"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 56 56)"
          className="transition-all duration-700"
        />
        <text
          x="56"
          y="56"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-white text-3xl font-black"
          style={{ fontSize: '28px', fontWeight: 900 }}
        >
          {score}%
        </text>
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center p-10">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-16">
        <p className="text-headline-md text-on-surface-variant">Job not found.</p>
      </div>
    );
  }

  const allSkills = [
    ...(match?.matching_skills || []).map((s) => ({ name: s, matched: true })),
    ...(match?.missing_skills || []).map((s) => ({ name: s, matched: false })),
  ];

  const skillAlignmentPct = match
    ? Math.round(
        (match.matching_skills.length /
          Math.max(match.matching_skills.length + match.missing_skills.length, 1)) *
          100
      )
    : 0;

  const experienceFitPct = match ? Math.min(match.match_score + 5, 100) : 0;

  return (
    <div className="space-y-6">
      {/* Breadcrumb / Back */}
      <button
        onClick={() => navigate('/jobs')}
        className="inline-flex items-center gap-2 text-body-lg text-on-surface-variant hover:text-on-surface transition-colors"
      >
        <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        Back to Search Results
      </button>

      {/* Alerts */}
      {error && (
        <div className="flex items-center justify-between bg-error-container text-on-error-container px-4 py-3 rounded-xl">
          <span className="text-body-lg">{error}</span>
          <button onClick={() => setError('')} className="ml-4 hover:opacity-70">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}
      {success && (
        <div className="flex items-center justify-between bg-primary-fixed text-on-primary-fixed px-4 py-3 rounded-xl">
          <span className="text-body-lg">{success}</span>
          <button onClick={() => setSuccess('')} className="ml-4 hover:opacity-70">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>
      )}

      {/* Job Header Card */}
      <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
        <div className="flex items-start gap-5">
          {/* Company Logo Placeholder */}
          <div className="w-16 h-16 rounded-xl bg-surface-container-high flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-[32px] text-on-surface-variant">
              apartment
            </span>
          </div>

          {/* Job Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-headline-xl text-on-surface">{job.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-2">
              <span className="inline-flex items-center gap-1.5 text-body-lg text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">business</span>
                {job.company}
              </span>
              <span className="inline-flex items-center gap-1.5 text-body-lg text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">location_on</span>
                {job.location}
              </span>
              {job.job_type && (
                <span className="inline-flex items-center gap-1.5 text-body-lg text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">schedule</span>
                  {job.job_type}
                </span>
              )}
              {job.posted_date && (
                <span className="inline-flex items-center gap-1.5 text-body-lg text-on-surface-variant">
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                  {new Date(job.posted_date).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          {/* Bookmark / Share */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined text-[22px] text-on-surface-variant">
                bookmark
              </span>
            </button>
            <button className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
              <span className="material-symbols-outlined text-[22px] text-on-surface-variant">
                share
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Two-Column Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column */}
        <div className={match ? 'col-span-12 lg:col-span-7 space-y-6' : 'col-span-12 space-y-6'}>
          {/* Job Description Card */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-1 h-6 bg-primary rounded-full" />
              <h2 className="text-headline-md text-on-surface">Job Description</h2>
            </div>
            <p className="text-body-lg leading-relaxed text-on-surface-variant whitespace-pre-wrap">
              {job.description}
            </p>
          </div>

          {/* Key Requirements Card */}
          {allSkills.length > 0 && (
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-headline-md text-on-surface">Key Requirements</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {allSkills.map((skill) => (
                  <span
                    key={skill.name}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container-highest rounded-full text-body-md text-on-surface"
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        skill.matched ? 'text-green-600' : 'text-red-500'
                      }`}
                    >
                      {skill.matched ? 'check_circle' : 'cancel'}
                    </span>
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Skills required (when no match data) */}
          {!match && job.skills_required && job.skills_required.length > 0 && (
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-1 h-6 bg-primary rounded-full" />
                <h2 className="text-headline-md text-on-surface">Skills Required</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {job.skills_required.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-4 py-2 bg-surface-container-highest rounded-full text-body-md text-on-surface"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        {match && (
          <div className="col-span-12 lg:col-span-5 space-y-6">
            {/* AI Match Analysis Card */}
            <div className="relative bg-primary text-on-primary p-6 rounded-xl shadow-lg overflow-hidden">
              {/* Decorative blurred circle */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-headline-md text-on-primary">AI Match Analysis</h2>
                  <span className="px-3 py-1 text-label-md bg-white/20 rounded-full">
                    Real-time
                  </span>
                </div>

                {/* Score Circle */}
                <div className="flex justify-center mb-5">{scoreCircle(match.match_score)}</div>

                {/* AI Quote */}
                {match.ai_summary && (
                  <p className="text-body-md italic text-white/90 text-center mb-5">
                    "{match.ai_summary}"
                  </p>
                )}

                {/* Skill Alignment Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-label-md mb-1">
                    <span>Skill Alignment</span>
                    <span>{skillAlignmentPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-500"
                      style={{ width: `${skillAlignmentPct}%` }}
                    />
                  </div>
                </div>

                {/* Experience Fit Bar */}
                <div>
                  <div className="flex justify-between text-label-md mb-1">
                    <span>Experience Fit</span>
                    <span>{experienceFitPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-500"
                      style={{ width: `${experienceFitPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* AI Tailoring Recommendations Card */}
            {match.recommendation && (
              <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-[22px] text-primary">
                    lightbulb
                  </span>
                  <h2 className="text-headline-md text-on-surface">AI Tailoring Recommendations</h2>
                </div>
                <div className="space-y-3">
                  {match.recommendation.split('\n').filter(Boolean).map((line, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 border border-dashed border-outline-variant rounded-lg"
                    >
                      <span className="material-symbols-outlined text-[20px] text-primary mt-0.5">
                        {idx % 2 === 0 ? 'auto_fix_high' : 'add_circle'}
                      </span>
                      <span className="text-body-md text-on-surface-variant">{line}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleAction('tailor')}
                disabled={actionLoading !== null}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-surface-container-highest text-on-surface rounded-xl text-label-lg hover:bg-surface-container-high transition-colors disabled:opacity-50"
              >
                {actionLoading === 'tailor' ? (
                  <div className="w-5 h-5 border-2 border-on-surface border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[20px]">tune</span>
                )}
                Tailor CV
              </button>
              <button
                onClick={() => handleAction('cover-letter')}
                disabled={actionLoading !== null}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-surface-container-highest text-on-surface rounded-xl text-label-lg hover:bg-surface-container-high transition-colors disabled:opacity-50"
              >
                {actionLoading === 'cover-letter' ? (
                  <div className="w-5 h-5 border-2 border-on-surface border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[20px]">history_edu</span>
                )}
                Draft Letter
              </button>
              <button
                onClick={() => handleAction('auto-apply')}
                disabled={actionLoading !== null}
                className="col-span-2 flex items-center justify-center gap-2 px-4 py-4 bg-primary text-on-primary rounded-xl text-label-lg hover:bg-primary-container transition-colors disabled:opacity-50 shadow-md"
              >
                {actionLoading === 'auto-apply' ? (
                  <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                )}
                Autonomous Apply
              </button>
              <p className="col-span-2 text-center text-label-md text-on-surface-variant">
                AutoApply will handle forms and follow-ups.
              </p>
            </div>
          </div>
        )}

        {/* Action buttons when no match data */}
        {!match && (
          <div className="col-span-12">
            <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant shadow-sm">
              <h2 className="text-headline-md text-on-surface mb-4">Actions</h2>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleAction('match')}
                  disabled={actionLoading !== null}
                  className="flex items-center gap-2 px-5 py-2.5 border border-outline-variant rounded-xl text-label-lg text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-50"
                >
                  {actionLoading === 'match' ? (
                    <div className="w-5 h-5 border-2 border-on-surface border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-[20px]">compare_arrows</span>
                  )}
                  Match with Resume
                </button>
                <button
                  onClick={() => handleAction('tailor')}
                  disabled={actionLoading !== null}
                  className="flex items-center gap-2 px-5 py-2.5 border border-outline-variant rounded-xl text-label-lg text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-50"
                >
                  {actionLoading === 'tailor' ? (
                    <div className="w-5 h-5 border-2 border-on-surface border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-[20px]">tune</span>
                  )}
                  Tailor Resume
                </button>
                <button
                  onClick={() => handleAction('cover-letter')}
                  disabled={actionLoading !== null}
                  className="flex items-center gap-2 px-5 py-2.5 border border-outline-variant rounded-xl text-label-lg text-on-surface hover:bg-surface-container-high transition-colors disabled:opacity-50"
                >
                  {actionLoading === 'cover-letter' ? (
                    <div className="w-5 h-5 border-2 border-on-surface border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-[20px]">history_edu</span>
                  )}
                  Generate Cover Letter
                </button>
                <button
                  onClick={() => handleAction('apply')}
                  disabled={actionLoading !== null}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary rounded-xl text-label-lg hover:bg-primary-container transition-colors disabled:opacity-50"
                >
                  {actionLoading === 'apply' ? (
                    <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-[20px]">send</span>
                  )}
                  Apply
                </button>
                <button
                  onClick={() => handleAction('auto-apply')}
                  disabled={actionLoading !== null}
                  className="flex items-center gap-2 px-5 py-2.5 bg-secondary text-on-secondary rounded-xl text-label-lg hover:opacity-90 transition-colors disabled:opacity-50"
                >
                  {actionLoading === 'auto-apply' ? (
                    <div className="w-5 h-5 border-2 border-on-secondary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span className="material-symbols-outlined text-[20px]">rocket_launch</span>
                  )}
                  Assisted Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetailPage;
