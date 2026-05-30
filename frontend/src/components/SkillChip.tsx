import React from 'react';

interface SkillChipProps {
  label: string;
  matching?: boolean;
}

const SkillChip: React.FC<SkillChipProps> = ({ label, matching = true }) => {
  return (
    <span
      className={`px-4 py-2 rounded-full text-label-md flex items-center gap-2 ${
        matching
          ? 'bg-surface-container-highest text-on-surface-variant'
          : 'bg-surface-container-highest text-on-surface-variant'
      }`}
    >
      <span
        className={`material-symbols-outlined text-[16px] ${
          matching ? 'text-green-600' : 'text-error'
        }`}
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        {matching ? 'check_circle' : 'cancel'}
      </span>
      {label}
    </span>
  );
};

export default SkillChip;
