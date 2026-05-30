import React from 'react';
import { ApplicationStatus } from '../types';

interface ApplicationStatusChipProps {
  status: ApplicationStatus;
}

const statusStyles: Record<string, string> = {
  discovered: 'bg-surface-variant text-on-surface-variant',
  shortlisted: 'bg-blue-100 text-blue-700',
  prepared: 'bg-surface-variant text-on-surface-variant',
  applied: 'bg-primary-fixed text-on-primary-fixed-variant',
  interview: 'bg-[#FFF3E0] text-[#E65100]',
  rejected: 'bg-error-container text-error',
  offer: 'bg-[#E8F5E9] text-[#2E7D32]',
};

const ApplicationStatusChip: React.FC<ApplicationStatusChipProps> = ({ status }) => {
  return (
    <span
      className={`px-3 py-1 rounded-full text-label-md font-bold capitalize ${
        statusStyles[status] || statusStyles.discovered
      }`}
    >
      {status}
    </span>
  );
};

export default ApplicationStatusChip;
