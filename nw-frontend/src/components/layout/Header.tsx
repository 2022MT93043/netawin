import { useState, useRef, useEffect } from 'react';
import { Menu, Bell, Sun, Moon, Settings, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useUiStore, useAuthStore } from '@/store';
import { useAuth, useUnreadNotificationCount } from '@/hooks';
import { getInitials } from '@/utils/format';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/Modal';

const SUPPORTED_LANGS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
];

export function Header() {
  const { toggleSidebar, theme, setTheme, language, setLanguage } = useUiStore();
  const { user } = useAuthStore();
  const { logout, isLoggingOut } = useAuth();
  const { data: unreadCountData } = useUnreadNotificationCount();
  const unreadCount = unreadCountData?.count ?? 0;
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  return (
    <>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 px-4 shadow-sm">
        {/* Hamburger */}
        <button
          onClick={toggleSidebar}
          className="text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200"
          aria-label="Toggle sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="flex-1" />

        {/* Language switcher */}
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="text-sm border border-surface-200 rounded-brand px-2 py-1 bg-transparent dark:border-surface-600 dark:text-surface-200"
          aria-label="Switch language"
        >
          {SUPPORTED_LANGS.map(({ code, label }) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200"
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        {/* Notifications */}
        <Link
          to="/settings"
          className="relative text-surface-500 hover:text-surface-700 dark:text-surface-400 dark:hover:text-surface-200"
          aria-label={`Notifications${unreadCount > 0 ? ` — ${unreadCount} unread` : ''}`}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-secondary-500 text-white text-[9px] font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* User info + logout */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-3 cursor-pointer p-1 rounded-md hover:bg-surface-100 dark:hover:bg-white/10 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="User menu"
            aria-haspopup="true"
            aria-expanded={isDropdownOpen}
          >
            <div className="h-9 w-9 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold border-2 border-white/10 shadow-sm">
              {user ? getInitials(user.fullName) : '?'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-surface-800 dark:text-surface-100 truncate max-w-[120px]">
                {user?.fullName}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-surface-500 font-bold leading-tight">
                {user?.role.replace(/_/g, ' ')}
              </p>
            </div>
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1E2A3A] border border-surface-200 dark:border-white/5 rounded-xl shadow-xl py-2 z-50 animate-fade-in-up">
              <div className="px-4 py-3 border-b border-surface-100 dark:border-white/5 mb-1">
                <p className="text-sm font-bold text-surface-900 dark:text-white truncate">{user?.fullName}</p>
                <p className="text-xs text-surface-500 truncate">{user?.email}</p>
              </div>
              
              <Link
                to="/dashboard/settings"
                className="flex items-center gap-3 px-4 py-2 text-sm text-surface-700 dark:text-surface-200 hover:bg-surface-50 dark:hover:bg-white/5 transition-colors"
                onClick={() => setIsDropdownOpen(false)}
              >
                <Settings size={18} className="text-surface-400" />
                Settings
              </Link>

              <div className="border-t border-surface-100 dark:border-white/5 my-1" />
              
              <button
                onClick={() => {
                  setIsDropdownOpen(false);
                  setConfirmLogout(true);
                }}
                className="w-full text-left flex items-center gap-3 px-4 py-2 text-sm text-error hover:bg-error/5 dark:hover:bg-error/10 transition-colors"
              >
                <LogOut size={18} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Logout confirmation */}
      <ConfirmModal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
        title="Sign out?"
        message="You'll need to sign in again to access your campaigns."
        confirmLabel="Sign out"
        variant="primary"
      />
    </>
  );
}
