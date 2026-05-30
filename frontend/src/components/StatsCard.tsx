import React from 'react';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ icon, label, value }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-outline-variant/30 flex justify-between items-start">
      <div>
        <p className="text-label-md text-on-surface-variant mb-1">{label}</p>
        <h3 className="text-headline-lg text-on-surface">{value}</h3>
      </div>
      <div className="bg-primary-fixed p-3 rounded-lg text-primary">
        {icon}
      </div>
    </div>
  );
};

export default StatsCard;
