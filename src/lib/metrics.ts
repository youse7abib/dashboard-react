import type { AppData, Client, Order, Product } from './types';

export const productTotal = (product: Product) =>
  product.price + product.taxes + product.ads - product.discount;

export const orderTotal = (order: Order) => order.quantity * order.unitPrice;

const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

export const withinLastDays = (iso: string, days: number, offset = 0) => {
  const now = Date.now();
  const time = new Date(iso).getTime();
  return time > now - (days + offset) * DAY && time <= now - offset * DAY;
};

export const revenueOf = (orders: Order[]) =>
  orders.filter((order) => order.status === 'paid').reduce((total, order) => total + orderTotal(order), 0);

export interface Kpi {
  revenue: number;
  revenueDelta: number;
  orders: number;
  ordersDelta: number;
  activeClients: number;
  newClients: number;
  averageOrder: number;
  averageOrderDelta: number;
  lowStock: number;
  revenueSpark: number[];
  ordersSpark: number[];
}

const deltaPercent = (current: number, previous: number) => {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / previous) * 100;
};

const weeklySeries = (orders: Order[], weeks: number) => {
  const buckets = new Array(weeks).fill(0);
  const now = Date.now();
  orders
    .filter((order) => order.status === 'paid')
    .forEach((order) => {
      const daysAgo = Math.floor((now - new Date(order.createdAt).getTime()) / DAY);
      const index = weeks - 1 - Math.floor(daysAgo / 7);
      if (index >= 0 && index < weeks) buckets[index] += orderTotal(order);
    });
  return buckets;
};

const weeklyOrderCount = (orders: Order[], weeks: number) => {
  const buckets = new Array(weeks).fill(0);
  const now = Date.now();
  orders.forEach((order) => {
    const daysAgo = Math.floor((now - new Date(order.createdAt).getTime()) / DAY);
    const index = weeks - 1 - Math.floor(daysAgo / 7);
    if (index >= 0 && index < weeks) buckets[index] += 1;
  });
  return buckets;
};

export const getKpis = (data: AppData): Kpi => {
  const current = data.orders.filter((order) => withinLastDays(order.createdAt, 30));
  const previous = data.orders.filter((order) => withinLastDays(order.createdAt, 30, 30));

  const revenue = revenueOf(current);
  const previousRevenue = revenueOf(previous);
  const averageOrder = current.length ? revenue / current.filter((o) => o.status === 'paid').length || 0 : 0;
  const previousAverage = previous.length
    ? previousRevenue / previous.filter((o) => o.status === 'paid').length || 0
    : 0;

  return {
    revenue,
    revenueDelta: deltaPercent(revenue, previousRevenue),
    orders: current.length,
    ordersDelta: deltaPercent(current.length, previous.length),
    activeClients: data.clients.filter((client) => client.status === 'active').length,
    newClients: data.clients.filter((client) => withinLastDays(client.createdAt, 30)).length,
    averageOrder: Number.isFinite(averageOrder) ? averageOrder : 0,
    averageOrderDelta: deltaPercent(averageOrder, previousAverage),
    lowStock: data.products.filter((product) => product.stock <= 15).length,
    revenueSpark: weeklySeries(data.orders, 8),
    ordersSpark: weeklyOrderCount(data.orders, 8),
  };
};

export interface MonthPoint {
  label: string;
  revenue: number;
  orders: number;
}

export const monthlySeries = (data: AppData, months = 12): MonthPoint[] => {
  const points: MonthPoint[] = [];
  const cursor = startOfDay(new Date());
  cursor.setDate(1);
  for (let i = months - 1; i >= 0; i -= 1) {
    const monthStart = new Date(cursor.getFullYear(), cursor.getMonth() - i, 1);
    const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 1);
    const orders = data.orders.filter((order) => {
      const time = new Date(order.createdAt).getTime();
      return time >= monthStart.getTime() && time < monthEnd.getTime();
    });
    points.push({
      label: monthStart.toLocaleDateString('en-GB', { month: 'short' }),
      revenue: Math.round(revenueOf(orders)),
      orders: orders.length,
    });
  }
  return points;
};

export const categorySeries = (data: AppData) => {
  const map = new Map<string, number>();
  data.products.forEach((product) => {
    map.set(product.category, map.get(product.category) ?? 0);
  });
  const productById = new Map(data.products.map((product) => [product.id, product]));
  data.orders
    .filter((order) => order.status === 'paid')
    .forEach((order) => {
      const product = productById.get(order.productId);
      if (!product) return;
      map.set(product.category, (map.get(product.category) ?? 0) + orderTotal(order));
    });
  return Array.from(map.entries())
    .map(([category, revenue]) => ({ category, revenue: Math.round(revenue) }))
    .sort((a, b) => b.revenue - a.revenue);
};

export interface StatusSlice {
  name: string;
  value: number;
  status: 'paid' | 'pending' | 'refunded';
}

export const statusBreakdown = (data: AppData): StatusSlice[] => {
  const counts = { paid: 0, pending: 0, refunded: 0 };
  data.orders.forEach((order) => {
    counts[order.status] += 1;
  });
  return [
    { name: 'Paid', value: counts.paid, status: 'paid' },
    { name: 'Pending', value: counts.pending, status: 'pending' },
    { name: 'Refunded', value: counts.refunded, status: 'refunded' },
  ];
};

export const topProducts = (data: AppData, limit = 5) => {
  const productById = new Map(data.products.map((product) => [product.id, product]));
  const totals = new Map<string, { revenue: number; units: number }>();
  data.orders
    .filter((order) => order.status === 'paid')
    .forEach((order) => {
      const entry = totals.get(order.productId) ?? { revenue: 0, units: 0 };
      entry.revenue += orderTotal(order);
      entry.units += order.quantity;
      totals.set(order.productId, entry);
    });
  const rows = Array.from(totals.entries())
    .map(([id, value]) => {
      const product = productById.get(id);
      return {
        id,
        title: product?.title ?? 'Removed product',
        category: product?.category ?? 'Unknown',
        revenue: value.revenue,
        units: value.units,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
  const max = rows[0]?.revenue ?? 0;
  return rows.map((row) => ({ ...row, share: max ? (row.revenue / max) * 100 : 0 }));
};

export interface ClientStat {
  orders: number;
  spent: number;
  lastOrder: string | null;
}

export const clientStats = (data: AppData) => {
  const stats = new Map<string, ClientStat>();
  data.clients.forEach((client) => {
    stats.set(client.id, { orders: 0, spent: 0, lastOrder: null });
  });
  data.orders.forEach((order) => {
    const entry = stats.get(order.clientId);
    if (!entry) return;
    entry.orders += 1;
    if (order.status === 'paid') entry.spent += orderTotal(order);
    if (!entry.lastOrder || new Date(order.createdAt) > new Date(entry.lastOrder)) {
      entry.lastOrder = order.createdAt;
    }
  });
  return stats;
};

export const recentOrders = (data: AppData, limit = 6) =>
  [...data.orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

export const clientName = (clients: Client[], id: string) =>
  clients.find((client) => client.id === id)?.name ?? 'Removed client';

export const inventoryValue = (products: Product[]) =>
  products.reduce((total, product) => total + productTotal(product) * product.stock, 0);
