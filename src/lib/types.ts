export type ID = string;

export type Category = 'Hardware' | 'Software' | 'Accessories' | 'Services';

export interface Product {
  id: ID;
  title: string;
  category: Category;
  price: number;
  taxes: number;
  ads: number;
  discount: number;
  stock: number;
  createdAt: string;
}

export type ClientStatus = 'active' | 'inactive';

export interface Client {
  id: ID;
  name: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  status: ClientStatus;
  createdAt: string;
}

export type PostStatus = 'draft' | 'published' | 'archived';

export interface Post {
  id: ID;
  title: string;
  body: string;
  author: string;
  status: PostStatus;
  tags: string[];
  views: number;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = 'pending' | 'paid' | 'refunded';

export interface Order {
  id: ID;
  code: string;
  clientId: ID;
  productId: ID;
  quantity: number;
  unitPrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface Profile {
  name: string;
  email: string;
  role: string;
  company: string;
  timezone: string;
}

export interface AppData {
  products: Product[];
  clients: Client[];
  posts: Post[];
  orders: Order[];
  profile: Profile;
}
