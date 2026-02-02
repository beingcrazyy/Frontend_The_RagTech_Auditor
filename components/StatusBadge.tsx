import React from 'react';
import { AuditStatus } from '../types';

interface StatusBadgeProps {
  status: AuditStatus;
  className?: string;
  tooltip?: string;
}

const STATUS_CONFIG = {
  [AuditStatus.VERIFIED]: { color: 'bg-green-500', text: 'text-green-700', bg: 'bg-green-50', label: 'Verified' },
  [AuditStatus.FLAGGED]: { color: 'bg-yellow-500', text: 'text-yellow-700', bg: 'bg-yellow-50', label: 'Flagged' },
  [AuditStatus.FAILED]: { color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50', label: 'Failed' },
  [AuditStatus.PENDING]: { color: 'bg-gray-400', text: 'text-gray-600', bg: 'bg-gray-100', label: 'Pending' },
  [AuditStatus.IN_PROGRESS]: { color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50', label: 'In Progress' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '', tooltip }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG[AuditStatus.PENDING];

  return (
    <div className="relative group inline-block">
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} ${className}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${config.color} ${status === AuditStatus.IN_PROGRESS ? 'animate-pulse' : ''}`}></span>
        {config.label}
      </span>
      {tooltip && (status === AuditStatus.FLAGGED || status === AuditStatus.FAILED) && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-3 bg-black text-white text-xs rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center">
          {tooltip}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black"></div>
        </div>
      )}
    </div>
  );
};