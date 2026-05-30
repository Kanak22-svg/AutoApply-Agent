import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Job } from '../types';

interface JobCardProps {
  job: Job;
  matchScore?: number;
  onShortlist?: (jobId: string) => void;
  onApply?: (jobId: string) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, matchScore, onShortlist, onApply }) => {
  const navigate = useNavigate();

  const getBorderColor = () => {
    if (matchScore === undefined) return 'border-l-outline-variant';
    if (matchScore >= 75) return 'border-l-green-500';
    if (matchScore >= 50) return 'border-l-orange-400';
    return 'border-l-red-500';
  };

  const getScoreRingColor = () => {
    if (matchScore === undefined) return 'border-outline-variant text-on-surface-variant';
    if (matchScore >= 75) return 'border-green-500 text-green-700';
    if (matchScore >= 50) return 'border-orange-400 text-orange-600';
    return 'border-red-500 text-red-600';
  };

  return (
    <div
      className={`glass-card relative rounded-xl p-5 shadow-sm hover:shadow-lg transition-all cursor-pointer flex flex-col h-full border-l-4 ${getBorderColor()}`}
      onClick={() => navigate(`/jobs/${job.id}`)}
    >
      {/* Bookmark button */}
      <button
        className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
        onClick={(e) => {
          e.stopPropagation();
          onShortlist?.(job.id);
        }}
      >
        <span className="material-symbols-outlined text-on-surface-variant" style={{ fontVariationSettings: job.is_shortlisted ? "'FILL' 1" : "'FILL' 0" }}>
          bookmark
        </span>
      </button>

      {/* Company logo placeholder + info */}
      <div className="flex items-start gap-3 mb-3 pr-8">
        <div className="w-12 h-12 rounded-lg bg-surface-container-high flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-on-surface-variant text-xl">apartment</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-headline-md text-primary truncate">{job.title}</h3>
          <p className="text-label-md text-on-surface-variant">{job.company}</p>
        </div>
      </div>

      {/* Location */}
      <div className="flex items-center gap-1 mb-3 text-on-surface-variant">
        <span className="material-symbols-outlined text-base">location_on</span>
        <span className="text-body-md">{job.location}</span>
      </div>

      {/* Skills chips */}
      {job.skills_required && job.skills_required.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.skills_required.slice(0, 5).map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-variant text-on-surface-variant text-label-md"
            >
              {skill}
            </span>
          ))}
          {job.skills_required.length > 5 && (
            <span className="text-label-md text-on-surface-variant px-1 py-0.5">
              +{job.skills_required.length - 5}
            </span>
          )}
        </div>
      )}

      {/* Tags row */}
      <div className="flex flex-wrap gap-2 mb-4">
        {job.job_type && (
          <span className="px-2.5 py-0.5 rounded-full border border-outline-variant text-label-md text-on-surface-variant">
            {job.job_type}
          </span>
        )}
        {job.posted_date && (
          <span className="px-2.5 py-0.5 rounded-full border border-outline-variant text-label-md text-on-surface-variant">
            {new Date(job.posted_date).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom: match score + apply */}
      <div className="flex items-center justify-between pt-3 border-t border-outline-variant/40">
        {matchScore !== undefined ? (
          <div className={`w-10 h-10 rounded-full border-4 flex items-center justify-center ${getScoreRingColor()}`}>
            <span className="text-xs font-bold">{matchScore}</span>
          </div>
        ) : (
          <div />
        )}
        <button
          className="px-5 py-2 bg-primary text-on-primary rounded-lg text-label-lg hover:bg-primary/90 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onApply?.(job.id);
          }}
        >
          Apply
        </button>
      </div>
    </div>
  );
};

export default JobCard;
