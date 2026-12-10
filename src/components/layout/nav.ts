import {
  FileText,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  section: 'Workspace' | 'Manage' | 'System';
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, section: 'Workspace', end: true },
  { to: '/products', label: 'Products', icon: Package, section: 'Manage' },
  { to: '/orders', label: 'Orders', icon: ShoppingCart, section: 'Manage' },
  { to: '/clients', label: 'Clients', icon: Users, section: 'Manage' },
  { to: '/posts', label: 'Posts', icon: FileText, section: 'Manage' },
  { to: '/settings', label: 'Settings', icon: Settings, section: 'System' },
];

interface RouteMeta {
  label: string;
  description: string;
}

export const PAGE_META: Record<string, RouteMeta> = {
  '/': {
    label: 'Overview',
    description:
      'Revenue, orders, active clients and average order value for the last 30 days, with a twelve month revenue chart built from the records in the tables.',
  },
  '/products': {
    label: 'Products',
    description:
      'The product catalogue: unit totals, stock levels, units sold and revenue per product, with search, category filters, sorting and bulk delete.',
  },
  '/orders': {
    label: 'Orders',
    description:
      'Every order with the unit price it was created at, its status and its client. Only paid orders count towards revenue.',
  },
  '/clients': {
    label: 'Clients',
    description:
      'Client records with order count and lifetime value derived from the orders table, plus search, filters and inline editing.',
  },
  '/posts': {
    label: 'Posts',
    description:
      'Drafts, published and archived posts with tags, authors, views, word count and the last edit time.',
  },
  '/settings': {
    label: 'Settings',
    description:
      'Profile, theme, table density, JSON export and import, and the password used to sign in.',
  },
};

export const NOT_FOUND_META: RouteMeta = {
  label: 'Page not found',
  description: 'That page is not part of the console. Head back to the overview.',
};

export const LOGIN_META: RouteMeta = {
  label: 'Sign in',
  description:
    'Sign in to Meridian, the operations console for products, orders, clients and posts.',
};

export const metaTitle = (meta: RouteMeta) => `${meta.label} - Meridian`;
