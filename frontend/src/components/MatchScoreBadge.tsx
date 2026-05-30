import React from 'react';

interface MatchScoreBadgeProps {
  score: number;
  size?: 'small' | 'medium' | 'large';
}

const MatchScoreBadge: React.FC<MatchScoreBadgeProps> = ({ score, size = 'medium' }) => {
  const color = score >= 75 ? 'green' : score >= 50 ? 'orange' : 'red';
  const colorMap = {
    green: 'border-green-500 text-green-600',
    orange: 'border-orange-500 text-orange-600',
    red: 'border-red-500 text-red-600',
  };
  const sizeMap = {
    small: 'w-10 h-10 text-label-md border-[3px]',
    medium: 'w-14 h-14 text-body-lg border-4',
    large: 'w-20 h-20 text-headline-md border-4',
  };

  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold ${colorMap[color]} ${sizeMap[size]}`}
    >
      {Math.round(score)}%
    </div>
  );
};

export default MatchScoreBadge;
