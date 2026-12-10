import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Boxes, Plus, Receipt, TrendingDown, TrendingUp, Users } from 'lucide-react';
import { useData } from '../state/app-data';
import { Button } from '../components/ui/Button';
import { Card, CardHead } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { RevenueChart } from '../components/charts/RevenueChart';
import { CategoryChart } from '../components/charts/CategoryChart';
import { StatusChart } from '../components/charts/StatusChart';
import { Sparkline } from '../components/charts/Sparkline';
import { OrderFormModal } from '../components/forms/OrderFormModal';
import {
  categorySeries,
  clientName,
  getKpis,
  monthlySeries,
  orderTotal,
  productTotal,
  recentOrders,
  statusBreakdown,
  topProducts,
} from '../lib/metrics';
import { cx, delta, formatDate, money, num } from '../lib/format';

const statusTone = (status: string) =>
  status === 'paid' ? 'green' : status === 'pending' ? 'amber' : 'red';

export const OverviewPage = () => {
  const data = useData();
  const [orderOpen, setOrderOpen] = useState(false);

  const kpis = useMemo(() => getKpis(data), [data]);
  const months = useMemo(() => monthlySeries(data, 12), [data]);
  const categories = useMemo(() => categorySeries(data), [data]);
  const statuses = useMemo(() => statusBreakdown(data), [data]);
  const products = useMemo(() => topProducts(data, 5), [data]);
  const latest = useMemo(() => recentOrders(data, 6), [data]);
  const productById = useMemo(
    () => new Map(data.products.map((product) => [product.id, product])),
    [data.products],
  );
  const inventoryValue = useMemo(
    () => data.products.reduce((total, product) => total + productTotal(product) * product.stock, 0),
    [data.products],
  );

  const cards = [
    {
      label: 'Revenue',
      value: money(kpis.revenue),
      change: kpis.revenueDelta,
      note: 'vs previous 30 days',
      spark: kpis.revenueSpark,
      icon: <Receipt size={16} />,
    },
    {
      label: 'Orders',
      value: num(kpis.orders),
      change: kpis.ordersDelta,
      note: 'vs previous 30 days',
      spark: kpis.ordersSpark,
      icon: <Boxes size={16} />,
    },
    {
      label: 'Active clients',
      value: num(kpis.activeClients),
      change: null,
      note: `${kpis.newClients} joined in the last 30 days`,
      spark: null,
      icon: <Users size={16} />,
    },
    {
      label: 'Average order',
      value: money(kpis.averageOrder),
      change: kpis.averageOrderDelta,
      note: 'paid orders only',
      spark: null,
      icon: <TrendingUp size={16} />,
    },
  ];

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h2 className="page-title">Workspace overview</h2>
          <p className="page-sub">Figures cover the last 30 days unless a card says otherwise.</p>
        </div>
        <div className="page-actions">
          <Button icon={<Plus size={16} />} variant="primary" onClick={() => setOrderOpen(true)}>
            New order
          </Button>
        </div>
      </div>

      <div className="kpi-grid">
        {cards.map((card) => (
          <article className="card kpi" key={card.label}>
            <div className="kpi-top">
              <span className="kpi-label">
                {card.icon}
                {card.label}
              </span>
              {card.change !== null ? (
                <span className={cx('kpi-delta', card.change >= 0 ? 'kpi-up' : 'kpi-down')}>
                  {card.change >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                  {delta(card.change)}
                </span>
              ) : null}
            </div>
            <p className="kpi-value">{card.value}</p>
            <div className="kpi-foot">
              <span className="kpi-note">{card.note}</span>
              {card.spark ? <Sparkline values={card.spark} /> : null}
            </div>
          </article>
        ))}
      </div>

      <div className="grid-2 grid-wide-left">
        <Card className="card-flush">
          <div className="card-head">
            <div>
              <h2 className="card-title">Revenue</h2>
              <p className="card-sub">Paid orders, last 12 months</p>
            </div>
            <span className="card-figure">{money(kpis.revenue)}</span>
          </div>
          <RevenueChart points={months} />
        </Card>
        <Card className="card-flush">
          <CardHead title="Order status" subtitle="Every order on record" />
          <StatusChart data={statuses} />
        </Card>
      </div>

      <div className="grid-2">
        <Card className="card-flush">
          <CardHead title="Revenue by category" subtitle="Paid orders, all time" />
          <CategoryChart data={categories} />
        </Card>
        <Card>
          <CardHead
            title="Top products"
            subtitle="Ranked by paid revenue"
            actions={
              <Link className="link-inline" to="/products">
                All products <ArrowUpRight size={14} />
              </Link>
            }
          />
          <ul className="rank-list">
            {products.map((product, index) => (
              <li key={product.id}>
                <span className="rank-index">{index + 1}</span>
                <span className="rank-main">
                  <span className="rank-title">{product.title}</span>
                  <span className="rank-sub">
                    {product.category} - {num(product.units)} units
                  </span>
                </span>
                <span className="rank-value">
                  {money(product.revenue)}
                  <span className="rank-bar">
                    <span style={{ width: `${product.share}%` }} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card padded={false}>
        <div className="card-head card-head-padded">
          <div>
            <h2 className="card-title">Recent orders</h2>
            <p className="card-sub">The six most recent records</p>
          </div>
          <Link className="link-inline" to="/orders">
            Open orders <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="table-wrap">
          <table className="table table-tight">
            <thead>
              <tr>
                <th>Order</th>
                <th>Client</th>
                <th className="col-sm-hide">Product</th>
                <th className="num">Total</th>
                <th>Status</th>
                <th className="col-sm-hide">Date</th>
              </tr>
            </thead>
            <tbody>
              {latest.map((order) => {
                const product = productById.get(order.productId);
                return (
                  <tr key={order.id}>
                    <td className="mono">{order.code}</td>
                    <td>{clientName(data.clients, order.clientId)}</td>
                    <td className="cell-muted col-sm-hide">{product ? product.title : 'Removed product'}</td>
                    <td className="num mono">{money(orderTotal(order))}</td>
                    <td>
                      <Badge tone={statusTone(order.status)} dot>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="cell-muted col-sm-hide">{formatDate(order.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="note-strip">
        <span className="note-dot" />
        <p>
          Inventory is worth {money(inventoryValue)} at current totals, across {num(data.products.length)}{' '}
          products. {num(kpis.lowStock)} of them are at or below 15 units.
        </p>
      </div>

      <OrderFormModal open={orderOpen} onClose={() => setOrderOpen(false)} />
    </div>
  );
};
