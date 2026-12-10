import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from './CommandPalette';
import { useAppData } from '../../state/app-data';
import { Button } from '../ui/Button';
import { Skeleton } from '../ui/Skeleton';
import { BrandMark } from '../BrandMark';
import { NOT_FOUND_META, PAGE_META, metaTitle } from './nav';
import { usePageMeta } from '../../lib/page-meta';

const LoadingScreen = () => (
  <div className="shell">
    <aside className="sidebar sidebar-static">
      <div className="sidebar-head">
        <div className="brand">
          <BrandMark />
          <span className="brand-text">
            <span className="brand-name">Meridian</span>
            <span className="brand-sub">Operations console</span>
          </span>
        </div>
      </div>
      <div className="sidebar-skeleton">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} height={16} width="70%" />
        ))}
      </div>
    </aside>
    <div className="main">
      <div className="page">
        <Skeleton height={28} width={220} />
        <div className="kpi-grid" style={{ marginTop: 24 }}>
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="card card-padded" key={index}>
              <Skeleton height={12} width="40%" />
              <div style={{ height: 18 }} />
              <Skeleton height={26} width="60%" />
            </div>
          ))}
        </div>
        <div className="card card-padded" style={{ marginTop: 24 }}>
          <Skeleton height={220} />
        </div>
      </div>
    </div>
  </div>
);

export const AppShell = () => {
  const { data, status, error, reload } = useAppData();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const routeMeta = PAGE_META[location.pathname] ?? NOT_FOUND_META;
  usePageMeta({ title: metaTitle(routeMeta), description: routeMeta.description });

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  if (status === 'error') {
    return (
      <div className="state-screen">
        <div className="state-card">
          <span className="state-icon state-icon-error">
            <AlertTriangle size={22} />
          </span>
          <h1>Could not load the workspace</h1>
          <p>{error}</p>
          <Button variant="primary" onClick={reload}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'loading' || !data) {
    return <LoadingScreen />;
  }

  return (
    <>
      <div className="shell">
        <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <div className="main">
          <Topbar onMenu={() => setDrawerOpen(true)} onSearch={() => setPaletteOpen(true)} />
          <main className="page">
            <Outlet />
          </main>
        </div>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
};
