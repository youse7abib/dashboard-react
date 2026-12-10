import { useMemo, useState } from 'react';
import { Package, Pencil, Plus, SearchX, Trash2 } from 'lucide-react';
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
import { ProductFormModal } from '../components/forms/ProductFormModal';
import { useTable } from '../lib/use-table';
import { money, moneyExact, num } from '../lib/format';
import { productTotal } from '../lib/metrics';
import type { Category, Product } from '../lib/types';

const CATEGORIES: Array<Category | 'all'> = ['all', 'Hardware', 'Software', 'Accessories', 'Services'];

export const ProductsPage = () => {
  const { data, deleteProducts } = useAppData();
  const toast = useToast();
  const confirm = useConfirm();
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const sold = useMemo(() => {
    const map = new Map<string, { units: number; revenue: number }>();
    data!.orders
      .filter((order) => order.status === 'paid')
      .forEach((order) => {
        const entry = map.get(order.productId) ?? { units: 0, revenue: 0 };
        entry.units += order.quantity;
        entry.revenue += order.quantity * order.unitPrice;
        map.set(order.productId, entry);
      });
    return map;
  }, [data]);

  const rows = useMemo(
    () =>
      (data?.products ?? []).filter((product) => category === 'all' || product.category === category),
    [data, category],
  );

  const searchable = useMemo(
    () => (product: Product) => `${product.title} ${product.category}`,
    [],
  );

  const sorters = useMemo(
    () => ({
      title: (product: Product) => product.title,
      category: (product: Product) => product.category,
      price: (product: Product) => product.price,
      total: (product: Product) => productTotal(product),
      stock: (product: Product) => product.stock,
      sold: (product: Product) => sold.get(product.id)?.units ?? 0,
      revenue: (product: Product) => sold.get(product.id)?.revenue ?? 0,
    }),
    [sold],
  );

  const table = useTable<Product>({
    rows,
    searchable,
    sorters,
    initialSort: { key: 'title', dir: 'asc' },
    pageSize: 8,
  });

  const pageIds = table.pageRows.map((product) => product.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));

  const toggleAll = () => {
    setSelected((current) =>
      allSelected
        ? current.filter((id) => !pageIds.includes(id))
        : Array.from(new Set([...current, ...pageIds])),
    );
  };

  const toggleOne = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const remove = async (ids: string[]) => {
    const ok = await confirm({
      title: ids.length > 1 ? `Delete ${ids.length} products?` : 'Delete this product?',
      description: 'Orders that reference these products are removed with them.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    deleteProducts(ids);
    setSelected((current) => current.filter((id) => !ids.includes(id)));
    toast({ title: 'Products deleted', description: `${ids.length} record(s) removed.`, variant: 'success' });
  };

  const lowStock = rows.filter((product) => product.stock <= 15).length;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h2 className="page-title">Products</h2>
          <p className="page-sub">
            {num(rows.length)} products, {num(lowStock)} at or below 15 units. Totals are price plus taxes and
            ads, minus discount.
          </p>
        </div>
        <div className="page-actions">
          <Button variant="primary" icon={<Plus size={16} />} onClick={openNew}>
            New product
          </Button>
        </div>
      </div>

      <Card padded={false}>
        <div className="toolbar">
          <SearchInput value={table.query} onChange={table.setQuery} placeholder="Search products" />
          <div className="toolbar-right">
            <Select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value as Category | 'all');
                table.setPage(1);
              }}
              aria-label="Filter by category"
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item === 'all' ? 'All categories' : item}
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
            icon={table.query || category !== 'all' ? <SearchX size={22} /> : <Package size={22} />}
            title={table.query || category !== 'all' ? 'No products match' : 'No products yet'}
            message={
              table.query || category !== 'all'
                ? 'Try a different search term or clear the category filter.'
                : 'Create your first product to start tracking stock, totals and revenue.'
            }
            action={
              table.query || category !== 'all' ? (
                <Button
                  onClick={() => {
                    table.setQuery('');
                    setCategory('all');
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button variant="primary" onClick={openNew}>
                  New product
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
                        aria-label="Select all products on this page"
                      />
                    </th>
                    <th>
                      <SortLabel label="Product" sortKey="title" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th>
                      <SortLabel label="Category" sortKey="category" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="num col-sm-hide">
                      <SortLabel
                        label="Price"
                        sortKey="price"
                        sort={table.sort}
                        onSort={table.toggleSort}
                        align="right"
                      />
                    </th>
                    <th className="num">
                      <SortLabel
                        label="Total"
                        sortKey="total"
                        sort={table.sort}
                        onSort={table.toggleSort}
                        align="right"
                      />
                    </th>
                    <th className="num">
                      <SortLabel label="Stock" sortKey="stock" sort={table.sort} onSort={table.toggleSort} align="right" />
                    </th>
                    <th className="num">
                      <SortLabel label="Sold" sortKey="sold" sort={table.sort} onSort={table.toggleSort} align="right" />
                    </th>
                    <th className="num">
                      <SortLabel
                        label="Revenue"
                        sortKey="revenue"
                        sort={table.sort}
                        onSort={table.toggleSort}
                        align="right"
                      />
                    </th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {table.pageRows.map((product) => {
                    const stats = sold.get(product.id);
                    return (
                      <tr key={product.id} className={selected.includes(product.id) ? 'row-selected' : undefined}>
                        <td className="th-check">
                          <input
                            type="checkbox"
                            className="checkbox"
                            checked={selected.includes(product.id)}
                            onChange={() => toggleOne(product.id)}
                            aria-label={`Select ${product.title}`}
                          />
                        </td>
                        <td>
                          <span className="cell-strong">{product.title}</span>
                          <span className="cell-sub">{moneyExact(productTotal(product))} per unit</span>
                        </td>
                        <td>
                          <Badge tone="neutral">{product.category}</Badge>
                        </td>
                        <td className="num mono col-sm-hide">{moneyExact(product.price)}</td>
                        <td className="num mono">{moneyExact(productTotal(product))}</td>
                        <td className="num">
                          {product.stock <= 15 ? (
                            <Badge tone={product.stock === 0 ? 'red' : 'amber'}>{product.stock}</Badge>
                          ) : (
                            <span className="mono">{product.stock}</span>
                          )}
                        </td>
                        <td className="num mono">{num(stats?.units ?? 0)}</td>
                        <td className="num mono">{money(stats?.revenue ?? 0)}</td>
                        <td className="th-actions">
                          <div className="row-actions">
                            <IconButton label={`Edit ${product.title}`} onClick={() => openEdit(product)}>
                              <Pencil size={15} />
                            </IconButton>
                            <IconButton label={`Delete ${product.title}`} onClick={() => remove([product.id])}>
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

      <ProductFormModal open={modalOpen} onClose={() => setModalOpen(false)} product={editing} />
    </div>
  );
};
