// src/components/common/SuccessBanner.jsx
import React, { useEffect, useState } from 'react';
import { CheckCircle, X } from 'lucide-react';

const SuccessBanner = ({ message, onClose, duration = 5000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Wait for animation to finish
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
      <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg shadow-lg p-3 min-w-[280px] max-w-[380px]">
        <div className="flex-shrink-0">
          <CheckCircle size={18} className="text-green-600" />
        </div>
        <div className="flex-1">
          <p className="text-[11px] font-medium text-green-800">{message}</p>
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="flex-shrink-0 p-0.5 rounded hover:bg-green-100 transition-colors"
        >
          <X size={14} className="text-green-600" />
        </button>
      </div>
    </div>
  );
};

export default SuccessBanner;