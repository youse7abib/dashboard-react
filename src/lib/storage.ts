import type { AppData } from './types';

export const DATA_KEY = 'meridian.data.v1';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';
const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

export const validateData = (input: unknown): AppData => {
  if (!isRecord(input)) throw new Error('The file is not a Meridian export.');
  const products = input.products;
  const clients = input.clients;
  const posts = input.posts;
  const orders = input.orders;
  if (!Array.isArray(products) || !Array.isArray(clients) || !Array.isArray(posts) || !Array.isArray(orders)) {
    throw new Error('The file is missing one of the data tables.');
  }
  const validProducts = products.every(
    (item) => isRecord(item) && isString(item.id) && isString(item.title) && isNumber(item.price),
  );
  const validClients = clients.every(
    (item) => isRecord(item) && isString(item.id) && isString(item.name) && isString(item.email),
  );
  const validPosts = posts.every(
    (item) => isRecord(item) && isString(item.id) && isString(item.title),
  );
  const validOrders = orders.every(
    (item) => isRecord(item) && isString(item.id) && isString(item.clientId) && isNumber(item.quantity),
  );
  if (!validProducts || !validClients || !validPosts || !validOrders) {
    throw new Error('Some records in the file are incomplete.');
  }
  const profile = isRecord(input.profile)
    ? {
        name: isString(input.profile.name) ? input.profile.name : 'Yousef Habib',
        email: isString(input.profile.email) ? input.profile.email : 'yousef7abib2008@gmail.com',
        role: isString(input.profile.role) ? input.profile.role : 'Owner',
        company: isString(input.profile.company) ? input.profile.company : 'Habib Studio',
        timezone: isString(input.profile.timezone) ? input.profile.timezone : 'Africa/Cairo',
      }
    : {
        name: 'Yousef Habib',
        email: 'yousef7abib2008@gmail.com',
        role: 'Owner',
        company: 'Habib Studio',
        timezone: 'Africa/Cairo',
      };
  return {
    products: products as AppData['products'],
    clients: clients as AppData['clients'],
    posts: posts as AppData['posts'],
    orders: orders as AppData['orders'],
    profile,
  };
};

export const readStoredData = (): AppData | null => {
  const raw = window.localStorage.getItem(DATA_KEY);
  if (!raw) return null;
  return validateData(JSON.parse(raw));
};

export const writeStoredData = (data: AppData) => {
  window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
};

export const clearStoredData = () => {
  window.localStorage.removeItem(DATA_KEY);
};

export const downloadJson = (data: unknown, filename: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
