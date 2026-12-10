import { NavLink } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import { NAV_ITEMS } from './nav';
import { BrandMark } from '../BrandMark';
import { useAuth } from '../../state/auth';
import { useAppData } from '../../state/app-data';
import { cx, initials } from '../../lib/format';

const SECTIONS = ['Workspace', 'Manage', 'System'] as const;

export const Sidebar = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { signOut, username } = useAuth();
  const { data } = useAppData();
  const lowStock = data ? data.products.filter((product) => product.stock <= 15).length : 0;

  return (
    <>
      <div className={cx('sidebar-scrim', open && 'sidebar-scrim-open')} onClick={onClose} aria-hidden="true" />
      <aside className={cx('sidebar', open && 'sidebar-open')}>
        <div className="sidebar-head">
          <div className="brand">
            <BrandMark />
            <span className="brand-text">
              <span className="brand-name">Meridian</span>
              <span className="brand-sub">Operations console</span>
            </span>
          </div>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <nav className="nav">
          {SECTIONS.map((section) => (
            <div className="nav-group" key={section}>
              <p className="nav-label">{section}</p>
              {NAV_ITEMS.filter((item) => item.section === section).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => cx('nav-link', isActive && 'nav-link-active')}
                  onClick={onClose}
                >
                  <item.icon size={18} className="nav-icon" />
                  <span>{item.label}</span>
                  {item.to === '/products' && lowStock > 0 ? (
                    <span className="nav-badge">{lowStock}</span>
                  ) : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="user-chip">
            <span className="avatar">{initials(data?.profile.name ?? username ?? 'YH')}</span>
            <span className="user-meta">
              <span className="user-name">{data?.profile.name ?? username}</span>
              <span className="user-role">{data?.profile.role ?? 'Owner'}</span>
            </span>
          </div>
          <button className="btn btn-ghost btn-sm sidebar-logout" onClick={signOut}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
};
