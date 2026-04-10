import React from 'react';

const Badge = ({ status, children, className = '' }) => {
  const getStatusClasses = () => {
    switch (status) {
      case 'success':
        return 'badge-success';
      case 'warning':
        return 'badge-warning';
      case 'error':
        return 'badge-error';
      case 'info':
        return 'badge-info';
      case 'status':
        return 'badge-status';
      default:
        return 'badge-info';
    }
  };

  return (
    <span className={`badge ${getStatusClasses()} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;