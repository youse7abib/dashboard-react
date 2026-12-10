import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './state/auth';
import { AppDataProvider } from './state/app-data';
import { ThemeProvider } from './state/theme';
import { FeedbackProvider } from './state/feedback';
import { AppShell } from './components/layout/AppShell';

const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })));
const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((module) => ({ default: module.OverviewPage })),
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((module) => ({ default: module.ProductsPage })),
);
const OrdersPage = lazy(() => import('./pages/OrdersPage').then((module) => ({ default: module.OrdersPage })));
const ClientsPage = lazy(() => import('./pages/ClientsPage').then((module) => ({ default: module.ClientsPage })));
const PostsPage = lazy(() => import('./pages/PostsPage').then((module) => ({ default: module.PostsPage })));
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((module) => ({ default: module.SettingsPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })),
);

const RouteFallback = () => (
  <div className="route-fallback">
    <span className="spinner" />
  </div>
);

const Protected = ({ children }: { children: ReactNode }) => {
  const { username, ready } = useAuth();
  const location = useLocation();

  if (!ready) return null;
  if (!username) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
};

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const App = () => (
  <ThemeProvider>
    <AuthProvider>
      <AppDataProvider>
        <FeedbackProvider>
          <BrowserRouter basename={base}>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                  element={
                    <Protected>
                      <AppShell />
                    </Protected>
                  }
                >
                  <Route index element={<OverviewPage />} />
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="clients" element={<ClientsPage />} />
                  <Route path="posts" element={<PostsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </FeedbackProvider>
      </AppDataProvider>
    </AuthProvider>
  </ThemeProvider>
);
