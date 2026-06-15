import React, { useState } from 'react';
import { LogIn, AlertCircle, Mail, Lock } from 'lucide-react';
import ncbaLogo from '../../assets/images/logoWhiteIcon.png';
import ncbaLogoDark from '../../assets/images/logoIcon.png';
import { LoanCollectionDoodles } from '../common/LoanCollectionDoodles';

const Login = ({ onLogin, loading, error, backendStatus = 'connected' }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loading) {
      onLogin(username, password);
    }
  };

  const useTestCredentials = () => {
    setUsername('grace.akinyi');
    setPassword('password@123');
  };

  return (
    <div className="min-h-screen bg-ncb-white flex">
      {/* Backend Warning */}
      {backendStatus === 'disconnected' && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 bg-error/10 border border-error/20 rounded-lg text-error text-sm">
          <AlertCircle size={16} />
          <span>Backend not connected. Make sure it's running on port 5000.</span>
        </div>
      )}

      {/* LEFT PANEL - 65% with Doodle Component */}
      <div className="hidden lg:block lg:w-[65%] relative bg-ncb-status overflow-hidden">
        {/* Doodle Background */}
        <LoanCollectionDoodles />
        
        {/* Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-ncb-status/90 to-ncb-status-dark/95"></div>
        
        {/* Content overlay */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full p-12 text-center">
          <div className="max-w-md">
            <img src={ncbaLogo} alt="NCBA" className="w-45 h-45 mx-auto mb-7" />
            <h2 className="text-3xl font-bold text-white mb-4">Welcome to Rekava</h2>
            <p className="text-white/80 text-base leading-relaxed">
              Streamline your loan collections, track customer payments, and manage portfolios.
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - 35% Login Form */}
      <div className="w-full lg:w-[35%] flex items-center justify-center p-8 bg-ncb-white">
        <div className="w-full max-w-md">
          {/* Mobile Logo (visible only on mobile) */}
          <div className="lg:hidden text-center mb-8">
            <img src={ncbaLogoDark} alt="NCBA" className="w-16 h-16 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-ncb-heading">Rekava</h1>
            <p className="text-sm text-ncb-text">Collections Portal</p>
          </div>

          {/* Form Header */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-ncb-heading mb-2">Sign In</h2>
            <p className="text-sm text-ncb-text">Access your collections portal</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error Alert */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-error/10 border border-error/20 rounded-lg text-error text-sm">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Username Field */}
            <div>
              <label className="block text-sm font-medium text-ncb-heading mb-1.5">
                Username
              </label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ncb-text" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  required
                  disabled={loading}
                  autoFocus
                  className="w-full pl-10 pr-3 py-2 text-sm text-ncb-heading bg-ncb-white border border-ncb-divider rounded-lg focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent transition-all duration-200 disabled:bg-ncb-lightbg disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-ncb-heading mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ncb-text" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  className="w-full pl-10 pr-3 py-2 text-sm text-ncb-heading bg-ncb-white border border-ncb-divider rounded-lg focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent transition-all duration-200 disabled:bg-ncb-lightbg disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading || !username || !password}
              className="w-full btn-primary py-2.5 text-base mt-6"
            >
              {loading ? (
                <>
                  <div className="spinner-sm mr-2"></div>
                  Signing In....
                </>
              ) : (
                <>
                  Sign In
                </>
              )}
            </button>

            {/* Test Credentials Button */}
            <button
              onClick={useTestCredentials}
              type="button"
              disabled={loading}
              className="w-full btn-secondary py-2.5 text-base mb-4"
            >
              Test Credentials
            </button>

            {/* Footer */}
            <div className="pt-6 mb-4 text-center border-t border-ncb-divider">
              <p className="text-xxs text-ncb-text">
                © 2025 Rekava. All rights reserved.
              </p>
              <p className="text-xxs text-ncb-text-light mt-1">
                Powered by NCBA Group
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;