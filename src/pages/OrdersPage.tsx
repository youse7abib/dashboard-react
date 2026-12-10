import { useMemo, useState } from 'react';
import { Plus, Receipt, SearchX, Trash2 } from 'lucide-react';
import { useAppData } from '../state/app-data';
import { useConfirm, useToast } from '../state/feedback';
import { Button, IconButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SearchInput } from '../components/ui/SearchInput';
import { Select } from '../components/ui/Field';
import { SortLabel } from '../components/ui/SortLabel';
import { Pagination } from '../components/ui/Pagination';
import { EmptyState } from '../components/ui/EmptyState';
import { OrderFormModal } from '../components/forms/OrderFormModal';
import { useTable } from '../lib/use-table';
import { formatDate, money, num } from '../lib/format';
import { clientName, orderTotal } from '../lib/metrics';
import type { Order, OrderStatus } from '../lib/types';

const STATUSES: Array<OrderStatus | 'all'> = ['all', 'paid', 'pending', 'refunded'];

const toneFor = (status: OrderStatus) =>
  status === 'paid' ? 'green' : status === 'pending' ? 'amber' : 'red';

export const OrdersPage = () => {
  const { data, setOrderStatus, deleteOrders } = useAppData();
  const toast = useToast();
  const confirm = useConfirm();
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const productById = useMemo(
    () => new Map((data?.products ?? []).map((product) => [product.id, product])),
    [data],
  );

  const rows = useMemo(
    () => (data?.orders ?? []).filter((order) => status === 'all' || order.status === status),
    [data, status],
  );

  const searchable = useMemo(
    () => (order: Order) => {
      const client = clientName(data?.clients ?? [], order.clientId);
      const product = productById.get(order.productId)?.title ?? '';
      return `${order.code} ${client} ${product} ${order.status}`;
    },
    [data, productById],
  );

  const sorters = useMemo(
    () => ({
      code: (order: Order) => order.code,
      client: (order: Order) => clientName(data?.clients ?? [], order.clientId),
      total: (order: Order) => orderTotal(order),
      status: (order: Order) => order.status,
      date: (order: Order) => new Date(order.createdAt).getTime(),
    }),
    [data],
  );

  const table = useTable<Order>({
    rows,
    searchable,
    sorters,
    initialSort: { key: 'date', dir: 'desc' },
    pageSize: 10,
  });

  const pageIds = table.pageRows.map((order) => order.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));

  const toggleAll = () =>
    setSelected((current) =>
      allSelected ? current.filter((id) => !pageIds.includes(id)) : Array.from(new Set([...current, ...pageIds])),
    );

  const toggleOne = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const changeStatus = (order: Order, next: OrderStatus) => {
    setOrderStatus(order.id, next);
    toast({ title: `${order.code} marked ${next}`, variant: 'success' });
  };

  const remove = async (ids: string[]) => {
    const ok = await confirm({
      title: ids.length > 1 ? `Delete ${ids.length} orders?` : 'Delete this order?',
      description: 'Deleted orders disappear from revenue and client totals.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    deleteOrders(ids);
    setSelected((current) => current.filter((id) => !ids.includes(id)));
    toast({ title: 'Orders deleted', description: `${ids.length} record(s) removed.`, variant: 'success' });
  };

  const paidTotal = rows
    .filter((order) => order.status === 'paid')
    .reduce((total, order) => total + orderTotal(order), 0);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h2 className="page-title">Orders</h2>
          <p className="page-sub">
            {num(rows.length)} orders in view, {money(paidTotal)} collected from paid ones.
          </p>
        </div>
        <div className="page-actions">
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
            New order
          </Button>
        </div>
      </div>

      <Card padded={false}>
        <div className="toolbar">
          <SearchInput value={table.query} onChange={table.setQuery} placeholder="Search orders" />
          <div className="toolbar-right">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as OrderStatus | 'all');
                table.setPage(1);
              }}
              aria-label="Filter by status"
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item === 'all' ? 'All statuses' : item}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {selected.length > 0 ? (
          <div className="bulkbar">
            <span>{selected.length} selected</span>
            <div className="bulkbar-actions">
              <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
                Clear
              </Button>
              <Button size="sm" variant="danger" icon={<Trash2 size={14} />} onClick={() => remove(selected)}>
                Delete selected
              </Button>
            </div>
          </div>
        ) : null}

        {table.total === 0 ? (
          <EmptyState
            icon={table.query || status !== 'all' ? <SearchX size={22} /> : <Receipt size={22} />}
            title={table.query || status !== 'all' ? 'No orders match' : 'No orders yet'}
            message={
              table.query || status !== 'all'
                ? 'Try another search term or switch the status filter.'
                : 'Create an order to start filling the revenue charts.'
            }
            action={
              table.query || status !== 'all' ? (
                <Button
                  onClick={() => {
                    table.setQuery('');
                    setStatus('all');
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  New order
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th className="th-check">
                      <input
                        type="checkbox"
                        className="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        aria-label="Select all orders on this page"
                      />
                    </th>
                    <th>
                      <SortLabel label="Order" sortKey="code" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th>
                      <SortLabel label="Client" sortKey="client" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="col-sm-hide">Product</th>
                    <th className="num col-sm-hide">Qty</th>
                    <th className="num">
                      <SortLabel
                        label="Total"
                        sortKey="total"
                        sort={table.sort}
                        onSort={table.toggleSort}
                        align="right"
                      />
                    </th>
                    <th>
                      <SortLabel label="Status" sortKey="status" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th>
                      <SortLabel label="Date" sortKey="date" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {table.pageRows.map((order) => {
                    const product = productById.get(order.productId);
                    return (
                      <tr key={order.id} className={selected.includes(order.id) ? 'row-selected' : undefined}>
                        <td className="th-check">
                          <input
                            type="checkbox"
                            className="checkbox"
                            checked={selected.includes(order.id)}
                            onChange={() => toggleOne(order.id)}
                            aria-label={`Select ${order.code}`}
                          />
                        </td>
                        <td className="mono">{order.code}</td>
                        <td>
                          <span className="cell-strong">{clientName(data?.clients ?? [], order.clientId)}</span>
                        </td>
                        <td className="cell-muted col-sm-hide">{product ? product.title : 'Removed product'}</td>
                        <td className="num mono col-sm-hide">{order.quantity}</td>
                        <td className="num mono">{money(orderTotal(order))}</td>
                        <td>
                          <div className="status-cell">
                            <Badge tone={toneFor(order.status)} dot>
                              {order.status}
                            </Badge>
                            <select
                              className="status-select"
                              value={order.status}
                              onChange={(event) => changeStatus(order, event.target.value as OrderStatus)}
                              aria-label={`Change status for ${order.code}`}
                            >
                              <option value="pending">Pending</option>
                              <option value="paid">Paid</option>
                              <option value="refunded">Refunded</option>
                            </select>
                          </div>
                        </td>
                        <td className="cell-muted col-sm-hide">{formatDate(order.createdAt)}</td>
                        <td className="th-actions">
                          <div className="row-actions">
                            <IconButton label={`Delete ${order.code}`} onClick={() => remove([order.id])}>
                              <Trash2 size={15} />
                            </IconButton>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={table.page}
              pageCount={table.pageCount}
              from={table.from}
              to={table.to}
              total={table.total}
              onChange={table.setPage}
            />
          </>
        )}
      </Card>

      <OrderFormModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};
