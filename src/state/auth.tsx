import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const SESSION_KEY = 'meridian.session.v1';
const CREDENTIALS_KEY = 'meridian.credentials.v1';
const DEFAULT_CREDENTIALS = { username: 'admin', password: 'admin' };

interface Session {
  username: string;
  expiresAt: number;
}

interface Credentials {
  username: string;
  password: string;
}

interface AuthValue {
  username: string | null;
  ready: boolean;
  signIn: (username: string, password: string, remember: boolean) => Promise<void>;
  signOut: () => void;
  changePassword: (current: string, next: string) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

const readCredentials = (): Credentials => {
  try {
    const raw = window.localStorage.getItem(CREDENTIALS_KEY);
    if (!raw) return DEFAULT_CREDENTIALS;
    const parsed = JSON.parse(raw) as Credentials;
    if (!parsed.username || !parsed.password) return DEFAULT_CREDENTIALS;
    return parsed;
  } catch {
    return DEFAULT_CREDENTIALS;
  }
};

const readSession = (): Session | null => {
  const stores = [window.localStorage, window.sessionStorage];
  for (const store of stores) {
    const raw = store.getItem(SESSION_KEY);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Session;
      if (parsed.username && parsed.expiresAt > Date.now()) return parsed;
      store.removeItem(SESSION_KEY);
    } catch {
      store.removeItem(SESSION_KEY);
    }
  }
  return null;
};

const clearSession = () => {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(readSession());
    setReady(true);
  }, []);

  const signIn = useCallback(async (username: string, password: string, remember: boolean) => {
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    const credentials = readCredentials();
    const matchesUser = username.trim().toLowerCase() === credentials.username.toLowerCase();
    if (!matchesUser || password !== credentials.password) {
      throw new Error('That username and password do not match.');
    }
    const next: Session = {
      username: credentials.username,
      expiresAt: Date.now() + (remember ? 7 * 24 : 12) * 60 * 60 * 1000,
    };
    clearSession();
    const store = remember ? window.localStorage : window.sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  const changePassword = useCallback((current: string, next: string) => {
    const credentials = readCredentials();
    if (current !== credentials.password) {
      throw new Error('The current password is not correct.');
    }
    if (next.length < 6) {
      throw new Error('Use at least 6 characters for the new password.');
    }
    const updated: Credentials = { username: credentials.username, password: next };
    window.localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(updated));
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      username: session?.username ?? null,
      ready,
      signIn,
      signOut,
      changePassword,
    }),
    [session, ready, signIn, signOut, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
