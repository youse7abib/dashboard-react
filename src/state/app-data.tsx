import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createSeedData } from '../lib/seed';
import { clearStoredData, readStoredData, writeStoredData } from '../lib/storage';
import type { AppData, Client, Order, Post, Product, Profile } from '../lib/types';

export type DataStatus = 'loading' | 'ready' | 'error';

type NewProduct = Omit<Product, 'id' | 'createdAt'>;
type NewClient = Omit<Client, 'id' | 'createdAt'>;
type NewPost = Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'views'> & { views?: number };
type NewOrder = {
  clientId: string;
  productId: string;
  quantity: number;
  status: Order['status'];
};

interface AppDataValue {
  data: AppData | null;
  status: DataStatus;
  error: string | null;
  reload: () => void;
  addProduct: (input: NewProduct) => void;
  updateProduct: (id: string, input: NewProduct) => void;
  deleteProducts: (ids: string[]) => void;
  addClient: (input: NewClient) => void;
  updateClient: (id: string, input: NewClient) => void;
  deleteClients: (ids: string[]) => void;
  addPost: (input: NewPost) => void;
  updatePost: (id: string, input: NewPost) => void;
  deletePosts: (ids: string[]) => void;
  addOrder: (input: NewOrder) => void;
  setOrderStatus: (id: string, status: Order['status']) => void;
  deleteOrders: (ids: string[]) => void;
  updateProfile: (input: Profile) => void;
  replaceData: (next: AppData) => void;
  resetDemoData: () => void;
}

const AppDataContext = createContext<AppDataValue | null>(null);

const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const nextOrderCode = (orders: Order[]) => {
  const highest = orders.reduce((max, order) => {
    const match = /ORD-(\d+)/.exec(order.code);
    const value = match ? Number(match[1]) : 0;
    return Number.isFinite(value) ? Math.max(max, value) : max;
  }, 2100);
  return `ORD-${highest + 1}`;
};

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [data, setData] = useState<AppData | null>(null);
  const [status, setStatus] = useState<DataStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setStatus('loading');
    setError(null);
    window.setTimeout(() => {
      try {
        const stored = readStoredData();
        setData(stored ?? createSeedData());
        setStatus('ready');
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'The local store could not be read on this device.',
        );
        setStatus('error');
      }
    }, 420);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (status !== 'ready' || !data) return;
    try {
      writeStoredData(data);
    } catch {
      setError('Changes could not be saved. Local storage may be full.');
    }
  }, [data, status]);

  const value = useMemo<AppDataValue>(() => {
    const mutate = (updater: (current: AppData) => AppData) => {
      setData((current) => (current ? updater(current) : current));
    };

    return {
      data,
      status,
      error,
      reload: load,
      addProduct: (input) =>
        mutate((current) => ({
          ...current,
          products: [
            { ...input, id: newId('prd'), createdAt: new Date().toISOString() },
            ...current.products,
          ],
        })),
      updateProduct: (id, input) =>
        mutate((current) => ({
          ...current,
          products: current.products.map((product) =>
            product.id === id ? { ...product, ...input } : product,
          ),
        })),
      deleteProducts: (ids) =>
        mutate((current) => ({
          ...current,
          products: current.products.filter((product) => !ids.includes(product.id)),
          orders: current.orders.filter((order) => !ids.includes(order.productId)),
        })),
      addClient: (input) =>
        mutate((current) => ({
          ...current,
          clients: [
            { ...input, id: newId('cli'), createdAt: new Date().toISOString() },
            ...current.clients,
          ],
        })),
      updateClient: (id, input) =>
        mutate((current) => ({
          ...current,
          clients: current.clients.map((client) =>
            client.id === id ? { ...client, ...input } : client,
          ),
        })),
      deleteClients: (ids) =>
        mutate((current) => ({
          ...current,
          clients: current.clients.filter((client) => !ids.includes(client.id)),
          orders: current.orders.filter((order) => !ids.includes(order.clientId)),
        })),
      addPost: (input) =>
        mutate((current) => {
          const now = new Date().toISOString();
          return {
            ...current,
            posts: [
              { ...input, views: input.views ?? 0, id: newId('pst'), createdAt: now, updatedAt: now },
              ...current.posts,
            ],
          };
        }),
      updatePost: (id, input) =>
        mutate((current) => ({
          ...current,
          posts: current.posts.map((post) =>
            post.id === id
              ? { ...post, ...input, updatedAt: new Date().toISOString() }
              : post,
          ),
        })),
      deletePosts: (ids) =>
        mutate((current) => ({
          ...current,
          posts: current.posts.filter((post) => !ids.includes(post.id)),
        })),
      addOrder: (input) =>
        mutate((current) => {
          const product = current.products.find((item) => item.id === input.productId);
          if (!product) return current;
          const unitPrice = product.price + product.taxes + product.ads - product.discount;
          return {
            ...current,
            orders: [
              {
                ...input,
                id: newId('ord'),
                code: nextOrderCode(current.orders),
                unitPrice: Math.round(unitPrice * 100) / 100,
                createdAt: new Date().toISOString(),
              },
              ...current.orders,
            ],
          };
        }),
      setOrderStatus: (id, nextStatus) =>
        mutate((current) => ({
          ...current,
          orders: current.orders.map((order) =>
            order.id === id ? { ...order, status: nextStatus } : order,
          ),
        })),
      deleteOrders: (ids) =>
        mutate((current) => ({
          ...current,
          orders: current.orders.filter((order) => !ids.includes(order.id)),
        })),
      updateProfile: (input) =>
        mutate((current) => ({ ...current, profile: input })),
      replaceData: (next) => setData(next),
      resetDemoData: () => {
        clearStoredData();
        setData(createSeedData());
        setStatus('ready');
        setError(null);
      },
    };
  }, [data, status, error, load]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) throw new Error('useAppData must be used inside AppDataProvider');
  return context;
};

export const useData = () => {
  const { data } = useAppData();
  if (!data) throw new Error('Data is not ready yet');
  return data;
};
