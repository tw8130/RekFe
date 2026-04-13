// src/components/layout/MainLayout.jsx
import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const MainLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();

  const handleMenuToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleSearch = (value) => {
    setSearchValue(value);
  };

  // Check if we're on pages that need search
  const isCustomersPage = location.pathname === '/customers';
  const isTransactionsPage = location.pathname === '/transactions';

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={sidebarCollapsed} />
      <Navbar 
        onMenuToggle={handleMenuToggle} 
        sidebarCollapsed={sidebarCollapsed}
        onSearch={isCustomersPage || isTransactionsPage ? handleSearch : undefined}
        searchValue={searchValue}
      />
      
      {/* Main Content - Adjusts based on sidebar state */}
      <main 
        className={`pt-[58px] transition-all duration-300 min-h-screen ${
          sidebarCollapsed ? 'pl-[52px]' : 'pl-[200px]'
        }`}
      >
        <Outlet context={{ searchValue, setSearchValue: handleSearch }} />
      </main>
    </div>
  );
};

export default MainLayout;