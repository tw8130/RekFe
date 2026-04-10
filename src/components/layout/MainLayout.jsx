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

  // Check if we're on customers page to pass search prop
  const isCustomersPage = location.pathname === '/customers';

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar collapsed={sidebarCollapsed} />
      <Navbar 
        onMenuToggle={handleMenuToggle} 
        sidebarCollapsed={sidebarCollapsed}
        onSearch={isCustomersPage ? handleSearch : undefined}
        searchValue={searchValue}
      />
      
      {/* Main Content - Adjusts based on sidebar state */}
      <main 
        className={`pt-[58px] transition-all duration-300 min-h-screen ${
          sidebarCollapsed ? 'pl-[52px]' : 'pl-[200px]'
        }`}
      >
        {/* Pass search props to CustomerPage via context or directly */}
        {isCustomersPage ? (
          <CustomerPageWrapper searchValue={searchValue} onSearch={handleSearch} />
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
};

// Wrapper component to pass search props to CustomerPage
const CustomerPageWrapper = ({ searchValue, onSearch }) => {
  // We'll use a different approach - import CustomerPage and pass props
  // For now, let's use the outlet context approach
  return <Outlet context={{ searchValue, setSearchValue: onSearch }} />;
};

export default MainLayout;