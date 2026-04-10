// src/LayoutWrapper.jsx
import React from 'react';

const LayoutWrapper = ({ children }) => {
  return (
    <div className="min-h-screen bg-ncb-lightbg">
      {children}
    </div>
  );
};

export default LayoutWrapper;