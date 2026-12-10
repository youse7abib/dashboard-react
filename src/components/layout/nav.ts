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

export const PAGE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/products': 'Products',
  '/orders': 'Orders',
  '/clients': 'Clients',
  '/posts': 'Posts',
  '/settings': 'Settings',
};
