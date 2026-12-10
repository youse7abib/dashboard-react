import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Lock, User } from 'lucide-react';
import { useAuth } from '../state/auth';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import { Switch } from '../components/ui/Switch';
import { BrandMark } from '../components/BrandMark';
import { LOGIN_META, metaTitle } from '../components/layout/nav';
import { usePageMeta } from '../lib/page-meta';

export const LoginPage = () => {
  const { signIn, username } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState('admin');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  usePageMeta({ title: metaTitle(LOGIN_META), description: LOGIN_META.description });

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (username) return <Navigate to={from} replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(user, password, remember);
      navigate(from, { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <section className="login-art">
        <div className="login-art-inner">
          <div className="brand brand-lg">
            <BrandMark size={38} />
            <span className="brand-text">
              <span className="brand-name">Meridian</span>
              <span className="brand-sub">Operations console</span>
            </span>
          </div>
          <h1 className="login-title">
            Products, orders, clients and posts in one place, with every number computed from the data itself.
          </h1>
          <ul className="login-points">
            <li>Search, sort, filter and edit across four tables.</li>
            <li>Charts and totals rebuild the moment a record changes.</li>
            <li>Work is saved in this browser and survives a reload.</li>
          </ul>
          <p className="login-foot">Built by Yousef Habib</p>
        </div>
      </section>

      <section className="login-form-panel">
        <form className="login-form" onSubmit={submit}>
          <h2>Sign in</h2>
          <p className="login-sub">Use the demo account below, or the password you set in Settings.</p>

          {error ? (
            <div className="login-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          ) : null}

          <label className="label" htmlFor="login-user">
            Username
          </label>
          <div className="input-icon">
            <User size={16} />
            <Input
              id="login-user"
              value={user}
              autoComplete="username"
              onChange={(event) => setUser(event.target.value)}
            />
          </div>

          <label className="label" htmlFor="login-password">
            Password
          </label>
          <div className="input-icon">
            <Lock size={16} />
            <Input
              id="login-password"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <div className="login-row">
            <div className="login-remember">
              <Switch checked={remember} onChange={setRemember} label="Keep me signed in" />
              <span>Keep me signed in</span>
            </div>
            <span className="login-hint">7 days on this device</span>
          </div>

          <Button type="submit" variant="primary" className="login-submit" loading={loading}>
            Sign in
            <ArrowRight size={16} />
          </Button>

          <div className="demo-creds">
            <p className="demo-title">Demo credentials</p>
            <p>
              username <code>admin</code> / password <code>admin</code>
            </p>
          </div>
        </form>
      </section>
    </div>
  );
};
