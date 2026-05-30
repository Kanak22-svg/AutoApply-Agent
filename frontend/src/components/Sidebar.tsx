import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { label: 'Dashboard', icon: 'dashboard', path: '/' },
  { label: 'Resumes', icon: 'description', path: '/resumes' },
  { label: 'Job Search', icon: 'search', path: '/search' },
  { label: 'Jobs', icon: 'work', path: '/jobs' },
  { label: 'Applications', icon: 'assignment', path: '/applications' },
  { label: 'Settings', icon: 'settings', path: '/settings' },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNav = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-full w-[240px] bg-surface flex flex-col py-6 pr-4 z-50 transition-transform duration-300 md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 mb-8">
          <h1 className="text-headline-lg font-bold text-primary leading-tight">
            AutoApply Agent
          </h1>
          <p className="text-label-md text-on-surface-variant opacity-70">
            Autonomous Career Engine
          </p>
        </div>
        <nav className="flex-grow space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                className={`flex items-center gap-3 px-6 py-3 w-full text-left transition-all duration-200 ${
                  isActive
                    ? 'bg-primary text-on-primary rounded-r-full font-bold'
                    : 'text-on-surface-variant hover:bg-surface-variant/50'
                }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span className="text-label-lg">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="px-4 mt-auto">
          <button
            onClick={() => handleNav('/search')}
            className="w-full py-3 px-4 bg-primary-container text-on-primary-container rounded-xl font-bold text-label-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            New Application
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
