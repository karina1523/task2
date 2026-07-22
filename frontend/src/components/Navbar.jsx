import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore.js';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-semibold text-brand-700">
          Platform
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="hover:text-brand-600">Dashboard</Link>
              <Link to="/profile" className="hover:text-brand-600">Profile</Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="hover:text-brand-600">Admin</Link>
              )}
              <button onClick={handleLogout} className="text-red-600 hover:text-red-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-brand-600">Login</Link>
              <Link to="/register" className="hover:text-brand-600">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
