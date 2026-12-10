import type { AppData, Category, Client, Order, Post, Product } from './types';

const DAY = 24 * 60 * 60 * 1000;

const daysAgo = (days: number, hour = 10) => {
  const date = new Date(Date.now() - days * DAY);
  date.setHours(hour, (days * 17) % 60, 0, 0);
  return date.toISOString();
};

interface ProductSeed {
  title: string;
  category: Category;
  price: number;
  taxes: number;
  ads: number;
  discount: number;
  stock: number;
  age: number;
}

const productSeeds: ProductSeed[] = [
  { title: 'Aurora Desk Lamp', category: 'Hardware', price: 89, taxes: 7.12, ads: 4, discount: 0, stock: 34, age: 320 },
  { title: 'Vector USB-C Hub', category: 'Hardware', price: 129, taxes: 10.32, ads: 6, discount: 10, stock: 58, age: 300 },
  { title: 'Nimbus Mechanical Keyboard', category: 'Hardware', price: 159, taxes: 12.72, ads: 8, discount: 0, stock: 21, age: 280 },
  { title: 'Halo Wireless Mouse', category: 'Hardware', price: 59, taxes: 4.72, ads: 3, discount: 0, stock: 77, age: 265 },
  { title: 'Prism 27-inch Monitor', category: 'Hardware', price: 349, taxes: 27.92, ads: 15, discount: 25, stock: 12, age: 250 },
  { title: 'Slate Laptop Stand', category: 'Accessories', price: 45, taxes: 3.6, ads: 2, discount: 0, stock: 64, age: 240 },
  { title: 'Ledger Notebook Set', category: 'Accessories', price: 24, taxes: 1.92, ads: 1, discount: 0, stock: 120, age: 232 },
  { title: 'Compass Travel Backpack', category: 'Accessories', price: 119, taxes: 9.52, ads: 6, discount: 12, stock: 18, age: 220 },
  { title: 'Meridian Analytics', category: 'Software', price: 499, taxes: 39.92, ads: 20, discount: 50, stock: 240, age: 340 },
  { title: 'Beacon CRM', category: 'Software', price: 299, taxes: 23.92, ads: 12, discount: 0, stock: 180, age: 315 },
  { title: 'Relay API Gateway', category: 'Software', price: 199, taxes: 15.92, ads: 8, discount: 0, stock: 160, age: 295 },
  { title: 'Lumen Design Suite', category: 'Software', price: 649, taxes: 51.92, ads: 25, discount: 65, stock: 90, age: 270 },
  { title: 'Field Support Retainer', category: 'Services', price: 1200, taxes: 96, ads: 0, discount: 0, stock: 30, age: 260 },
  { title: 'Onboarding Workshop', category: 'Services', price: 850, taxes: 68, ads: 0, discount: 85, stock: 24, age: 210 },
  { title: 'Compliance Audit', category: 'Services', price: 2400, taxes: 192, ads: 0, discount: 0, stock: 15, age: 190 },
  { title: 'Signal Status Monitor', category: 'Software', price: 149, taxes: 11.92, ads: 5, discount: 0, stock: 200, age: 175 },
  { title: 'Terra Sensor Kit', category: 'Hardware', price: 279, taxes: 22.32, ads: 12, discount: 0, stock: 9, age: 165 },
  { title: 'Orbit Cable Set', category: 'Accessories', price: 29, taxes: 2.32, ads: 1, discount: 0, stock: 210, age: 150 },
  { title: 'Atlas Dashboard Template', category: 'Software', price: 79, taxes: 6.32, ads: 4, discount: 0, stock: 300, age: 140 },
  { title: 'Quill Note App', category: 'Software', price: 39, taxes: 3.12, ads: 2, discount: 0, stock: 260, age: 125 },
  { title: 'Drift Standing Desk', category: 'Hardware', price: 549, taxes: 43.92, ads: 30, discount: 40, stock: 7, age: 115 },
  { title: 'Pulse Fitness Band', category: 'Hardware', price: 99, taxes: 7.92, ads: 5, discount: 0, stock: 41, age: 100 },
  { title: 'Cobalt Server Rack', category: 'Hardware', price: 1290, taxes: 103.2, ads: 0, discount: 100, stock: 4, age: 88 },
  { title: 'Ember Space Heater', category: 'Hardware', price: 139, taxes: 11.12, ads: 7, discount: 0, stock: 26, age: 74 },
  { title: 'Paper Plane Printer', category: 'Hardware', price: 219, taxes: 17.52, ads: 10, discount: 0, stock: 15, age: 60 },
  { title: 'Studio Desk Mat', category: 'Accessories', price: 49, taxes: 3.92, ads: 2, discount: 0, stock: 88, age: 45 },
];

interface ClientSeed {
  name: string;
  email: string;
  phone: string;
  company: string;
  city: string;
  status: 'active' | 'inactive';
  age: number;
}

const clientSeeds: ClientSeed[] = [
  { name: 'Layla Hassan', email: 'layla.hassan@northwind.studio', phone: '+20 100 224 1187', company: 'Northwind Studio', city: 'Cairo', status: 'active', age: 340 },
  { name: 'Omar Farouk', email: 'omar@cedarlabs.io', phone: '+20 101 553 9021', company: 'Cedar Labs', city: 'Giza', status: 'active', age: 330 },
  { name: 'Nadia Kamal', email: 'nadia.kamal@beaconhealth.co', phone: '+20 102 887 4410', company: 'Beacon Health', city: 'Alexandria', status: 'active', age: 318 },
  { name: 'Youssef Amin', email: 'y.amin@deltalogistics.com', phone: '+20 106 340 7725', company: 'Delta Logistics', city: 'Cairo', status: 'active', age: 300 },
  { name: 'Sara Mansour', email: 'sara.mansour@helioretail.ae', phone: '+971 50 442 8861', company: 'Helio Retail', city: 'Dubai', status: 'active', age: 285 },
  { name: 'Karim Adel', email: 'karim@vertexsystems.sa', phone: '+966 55 208 3374', company: 'Vertex Systems', city: 'Riyadh', status: 'active', age: 270 },
  { name: 'Mariam Fouad', email: 'mariam@bluepinemedia.com', phone: '+20 109 661 2093', company: 'Blue Pine Media', city: 'Cairo', status: 'inactive', age: 255 },
  { name: 'Hassan Rashed', email: 'h.rashed@orbitmfg.com', phone: '+20 111 908 4471', company: 'Orbit Manufacturing', city: '6th of October', status: 'active', age: 240 },
  { name: 'Dina Salah', email: 'dina.salah@lumen.edu', phone: '+20 106 227 5560', company: 'Lumen Education', city: 'Alexandria', status: 'active', age: 225 },
  { name: 'Tarek Nabil', email: 'tarek@fieldstone.co', phone: '+20 100 774 1290', company: 'Fieldstone Co', city: 'Cairo', status: 'active', age: 210 },
  { name: 'Aya Ibrahim', email: 'aya.ibrahim@sandbox.vc', phone: '+966 53 771 2244', company: 'Sandbox Ventures', city: 'Riyadh', status: 'active', age: 195 },
  { name: 'Mahmoud Ezzat', email: 'mahmoud@quarryanalytics.com', phone: '+20 109 118 6632', company: 'Quarry Analytics', city: 'Giza', status: 'inactive', age: 180 },
  { name: 'Rana Khalil', email: 'rana.khalil@silverline.travel', phone: '+20 122 445 9087', company: 'Silverline Travel', city: 'Hurghada', status: 'active', age: 165 },
  { name: 'Adam Reed', email: 'adam.reed@harborfinch.co.uk', phone: '+44 7700 900 341', company: 'Harbor and Finch', city: 'London', status: 'active', age: 150 },
  { name: 'Elena Petrova', email: 'elena@northgate.design', phone: '+49 151 2233 4471', company: 'Northgate Design', city: 'Berlin', status: 'active', age: 132 },
  { name: 'Jonas Weber', email: 'jonas@kitesoftware.nl', phone: '+31 6 2244 8890', company: 'Kite Software', city: 'Amsterdam', status: 'active', age: 110 },
  { name: 'Priya Nair', email: 'priya@lanternstudio.in', phone: '+91 98450 33210', company: 'Lantern Studio', city: 'Bangalore', status: 'active', age: 92 },
  { name: 'Miguel Santos', email: 'miguel@portodigital.pt', phone: '+351 912 445 780', company: 'Porto Digital', city: 'Lisbon', status: 'inactive', age: 74 },
  { name: 'Chloe Martin', email: 'chloe@riverbankmedia.fr', phone: '+33 6 12 45 78 90', company: 'Riverbank Media', city: 'Paris', status: 'active', age: 52 },
  { name: 'Daniel Okafor', email: 'daniel@terragrid.ng', phone: '+234 802 445 6612', company: 'Terra Grid', city: 'Lagos', status: 'active', age: 28 },
];

interface PostSeed {
  title: string;
  body: string;
  status: 'draft' | 'published' | 'archived';
  tags: string[];
  views: number;
  age: number;
}

const postSeeds: PostSeed[] = [
  {
    title: 'Release notes: 2.4 brings saved table views',
    body: 'Every table in the console now remembers its filters, sort order and page size per account. Views are stored alongside the rest of your data, so they survive a reload and follow you between devices once sync is on. The release also trims the product table render by about 40% on large inventories.',
    status: 'published',
    tags: ['product', 'release'],
    views: 1840,
    age: 6,
  },
  {
    title: 'How we cut the dashboard bundle in half',
    body: 'The first build shipped every chart and icon in one chunk. Moving charts behind a lazy boundary and switching to per-icon imports brought the initial payload from 640 KB to 312 KB. Numbers are from the production build, measured with gzip on.',
    status: 'published',
    tags: ['engineering', 'performance'],
    views: 1290,
    age: 14,
  },
  {
    title: 'Order statuses, explained',
    body: 'Pending orders are counted in volume but never in revenue. Paid orders roll into the monthly totals. Refunded orders stay visible in the table and drop out of every revenue figure, so a refund does not look like a deleted sale.',
    status: 'published',
    tags: ['guide'],
    views: 940,
    age: 23,
  },
  {
    title: 'Q1 roadmap draft',
    body: 'Three themes for the next quarter: bulk editing across every table, a saved report builder, and an audit trail for status changes. Still deciding whether the audit trail lands before or after the report builder.',
    status: 'draft',
    tags: ['planning'],
    views: 0,
    age: 3,
  },
  {
    title: 'Inventory alerts are live',
    body: 'Any product that drops to fifteen units or fewer now shows a low stock badge on the overview and in the product table. The threshold is a constant for now and will move into settings once we see how people use it.',
    status: 'published',
    tags: ['product', 'inventory'],
    views: 2210,
    age: 31,
  },
  {
    title: 'Exporting your data',
    body: 'Settings has a full JSON export and import. The file carries products, clients, orders, posts and the profile, so moving between browsers is a single download and upload. Imports are validated before they replace anything.',
    status: 'published',
    tags: ['guide', 'data'],
    views: 760,
    age: 38,
  },
  {
    title: 'Why the client table shows lifetime value',
    body: 'A client row is more useful when it carries the money that client has spent. Lifetime value sums only paid orders, and the order count includes everything so a client with refunds does not disappear.',
    status: 'published',
    tags: ['product'],
    views: 615,
    age: 46,
  },
  {
    title: 'Keyboard shortcuts reference',
    body: 'Command or control plus K opens search from anywhere. Escape closes the current dialog. In tables, the search field takes focus with a slash. The shortcut list lives in the command palette footer.',
    status: 'published',
    tags: ['guide'],
    views: 1105,
    age: 55,
  },
  {
    title: 'Notes from the first user interviews',
    body: 'Six conversations, mostly operations managers. Everyone wanted search to match on the thing they typed, not just the title column. Half of them keep the product table open all day and care more about row density than about charts.',
    status: 'published',
    tags: ['research'],
    views: 480,
    age: 64,
  },
  {
    title: 'Theme tokens, rewritten',
    body: 'Both themes now come from the same token set, so a component cannot look finished in one mode and broken in the other. The light theme uses a warm off-white surface and a darker accent to keep contrast above AA.',
    status: 'published',
    tags: ['design'],
    views: 830,
    age: 78,
  },
  {
    title: 'Old pricing page',
    body: 'Superseded by the plans page in the main site. Kept here so the copy history is not lost.',
    status: 'archived',
    tags: ['archive'],
    views: 210,
    age: 120,
  },
  {
    title: 'Draft: support playbook',
    body: 'First response within one working day. Anything about billing goes to the finance thread. Anything that needs a code change becomes an issue with a reproduction attached, not a reply.',
    status: 'draft',
    tags: ['support', 'internal'],
    views: 0,
    age: 9,
  },
];

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const createSeedData = (): AppData => {
  const random = mulberry32(20260101);

  const products: Product[] = productSeeds.map((seed, index) => ({
    id: `prd-${String(index + 1).padStart(3, '0')}`,
    title: seed.title,
    category: seed.category,
    price: seed.price,
    taxes: seed.taxes,
    ads: seed.ads,
    discount: seed.discount,
    stock: seed.stock,
    createdAt: daysAgo(seed.age),
  }));

  const clients: Client[] = clientSeeds.map((seed, index) => ({
    id: `cli-${String(index + 1).padStart(3, '0')}`,
    name: seed.name,
    email: seed.email,
    phone: seed.phone,
    company: seed.company,
    city: seed.city,
    status: seed.status,
    createdAt: daysAgo(seed.age),
  }));

  const posts: Post[] = postSeeds.map((seed, index) => ({
    id: `pst-${String(index + 1).padStart(3, '0')}`,
    title: seed.title,
    body: seed.body,
    author: 'Yousef Habib',
    status: seed.status,
    tags: seed.tags,
    views: seed.views,
    createdAt: daysAgo(seed.age + 2),
    updatedAt: daysAgo(seed.age),
  }));

  const orders: Order[] = [];
  const orderCount = 148;
  for (let i = 0; i < orderCount; i += 1) {
    const product = products[Math.floor(random() * products.length)];
    const client = clients[Math.floor(random() * clients.length)];
    const age = Math.floor(random() * 360);
    const roll = random();
    const status = roll > 0.88 ? 'refunded' : roll > 0.7 ? 'pending' : 'paid';
    const quantity = random() > 0.78 ? 1 + Math.floor(random() * 4) : 1;
    const unitPrice =
      product.price + product.taxes + product.ads - product.discount;
    orders.push({
      id: `ord-${String(i + 1).padStart(4, '0')}`,
      code: `ORD-${2100 + i}`,
      clientId: client.id,
      productId: product.id,
      quantity,
      unitPrice: Math.round(unitPrice * 100) / 100,
      status,
      createdAt: daysAgo(age, 8 + Math.floor(random() * 10)),
    });
  }

  orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    products,
    clients,
    posts,
    orders,
    profile: {
      name: 'Yousef Habib',
      email: 'yousef7abib2008@gmail.com',
      role: 'Owner',
      company: 'Habib Studio',
      timezone: 'Africa/Cairo',
    },
  };
};
