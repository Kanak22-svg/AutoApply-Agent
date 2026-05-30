import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="fixed top-0 right-0 z-30 w-full md:w-[calc(100%-240px)] h-16 bg-surface/80 backdrop-blur-md shadow-sm flex justify-between items-center px-4 md:px-8">
      <div className="flex items-center gap-4 flex-1">
        <button className="md:hidden text-on-surface-variant" onClick={onMenuClick}>
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="hidden sm:flex items-center bg-surface-container-low px-4 py-2 rounded-full w-full max-w-md">
          <span className="material-symbols-outlined text-outline">search</span>
          <input
            type="text"
            placeholder="Search applications, jobs..."
            className="bg-transparent border-none focus:ring-0 focus:outline-none text-body-md w-full ml-2"
          />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4 text-on-surface-variant">
          <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors">notifications</span>
          <span className="material-symbols-outlined cursor-pointer hover:text-primary transition-colors hidden sm:inline">help_outline</span>
        </div>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="h-10 w-10 rounded-full overflow-hidden border-2 border-surface-container-highest flex items-center justify-center bg-primary text-on-primary font-bold text-sm"
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg py-2 w-56 z-50">
              <div className="px-4 py-2 border-b border-outline-variant/30">
                <p className="text-label-lg text-on-surface truncate">{user?.name || 'User'}</p>
                <p className="text-label-md text-on-surface-variant truncate">{user?.email || ''}</p>
              </div>
              <button
                onClick={() => { setMenuOpen(false); logout(); }}
                className="w-full text-left px-4 py-2 text-body-md text-error hover:bg-error-container/20 transition-colors"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
