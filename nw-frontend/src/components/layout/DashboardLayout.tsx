import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { NotificationCenter } from '../common/NotificationCenter';
import { Avatar } from '../ui/Avatar';
import { useAuth } from '@/hooks/useAuth';
import { ConfirmModal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Settings, LogOut } from 'lucide-react';

/**
 * DashboardLayout provides the main structural shell for authenticated pages.
 * It integrates the global navigation header containing the Notification Center.
 */
export function DashboardLayout() {
  const { user } = useAuth();
  const { logout, isLoggingOut } = useAuth();
  const navigate = useNavigate();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setConfirmLogout(false);
    logout();
  };

  return (
    <div className="flex h-screen bg-[#0F1923] text-white">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-6 bg-[#1E2A3A] border-b border-white/5 shrink-0">
          <div className="flex-1 md:hidden">
            <h1 className="text-lg font-bold text-primary-400">NW</h1>
          </div>
          <div className="flex-1" /> {/* Spacer */}

          <div className="flex items-center gap-4">
            <NotificationCenter />
            <div className="h-8 w-px bg-white/10" />
            
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 cursor-pointer p-1 rounded-md hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label="User menu"
                aria-haspopup="true"
                aria-expanded={isDropdownOpen}
              >
                <Avatar name={user?.fullName} size="sm" />
                <span className="hidden sm:block text-sm font-medium">{user?.fullName}</span>
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#1E2A3A] border border-white/5 rounded-lg shadow-lg py-1 z-50 animate-fade-in-up">
                  <div className="px-4 py-2 text-sm text-surface-300 border-b border-white/5">
                    <p className="font-medium text-white">{user?.fullName}</p>
                    <p className="text-xs text-surface-400">{user?.email}</p>
                  </div>
                  <Link
                    to="/dashboard/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-surface-200 hover:bg-white/5 transition-colors"
                    onClick={() => setIsDropdownOpen(false)} // Close dropdown on click
                  >
                    <Settings size={16} /> Settings
                  </Link>
                  <div className="border-t border-white/5 my-1" />
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setConfirmLogout(true);
                    }}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-error hover:bg-error/10 transition-colors"
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      {/* Logout confirmation modal */}
      <ConfirmModal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Sign out?"
        message="You'll need to sign in again to access your campaigns."
        confirmLabel="Sign out"
        loading={isLoggingOut}
        variant="danger"
      />
    </div>
  );
}