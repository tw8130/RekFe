// LayoutWrapper.jsx
import React from 'react';

const LayoutWrapper = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
};

export default LayoutWrapper;