import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatsCard = ({ title, value, icon: Icon, trend, trendValue, color = 'ncb' }) => {
  const colorClasses = {
    ncb: 'bg-ncb-blue/10 text-ncb-blue',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/10 text-warning',
    error: 'bg-error/10 text-error',
    status: 'bg-ncb-status/10 text-ncb-status',
  };

  return (
    <div className="card hover:shadow-card-hover transition-all duration-200">
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-xxs font-semibold text-ncb-text uppercase tracking-wider">
              {title}
            </p>
            <p className="text-2xl font-bold text-ncb-heading mt-1">
              {value}
            </p>
          </div>
          {Icon && (
            <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
              <Icon size={20} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;