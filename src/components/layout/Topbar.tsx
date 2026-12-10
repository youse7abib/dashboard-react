import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Moon, Search, Settings, Sun, User } from 'lucide-react';
import { NOT_FOUND_META, PAGE_META } from './nav';
import { useTheme } from '../../state/theme';
import { useAuth } from '../../state/auth';
import { useAppData } from '../../state/app-data';
import { IconButton } from '../ui/Button';
import { initials } from '../../lib/format';

export const Topbar = ({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { signOut, username } = useAuth();
  const { data } = useAppData();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handler = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const title = (PAGE_META[location.pathname] ?? NOT_FOUND_META).label;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn topbar-menu" onClick={onMenu} aria-label="Open navigation">
          <Menu size={18} />
        </button>
        <div className="topbar-title">
          <span className="topbar-eyebrow">Meridian</span>
          <h1 className="topbar-page">{title}</h1>
        </div>
      </div>

      <div className="topbar-right">
        <button className="search-trigger" onClick={onSearch}>
          <Search size={16} />
          <span>Search everything</span>
          <span className="kbd">Ctrl K</span>
        </button>
        <IconButton
          label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </IconButton>
        <div className="user-menu" ref={menuRef}>
          <button className="user-menu-trigger" onClick={() => setMenuOpen((value) => !value)}>
            <span className="avatar avatar-sm">{initials(data?.profile.name ?? username ?? 'YH')}</span>
            <ChevronDown size={14} />
          </button>
          {menuOpen ? (
            <div className="menu-panel">
              <div className="menu-head">
                <p className="menu-name">{data?.profile.name ?? username}</p>
                <p className="menu-mail">{data?.profile.email}</p>
              </div>
              <div className="menu-sep" />
              <Link to="/settings" className="menu-item" onClick={() => setMenuOpen(false)}>
                <User size={16} />
                Profile
              </Link>
              <Link to="/settings" className="menu-item" onClick={() => setMenuOpen(false)}>
                <Settings size={16} />
                Preferences
              </Link>
              <div className="menu-sep" />
              <button className="menu-item menu-item-danger" onClick={signOut}>
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
};
