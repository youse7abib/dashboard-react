import { useMemo, useState } from 'react';
import { Pencil, Plus, SearchX, Trash2, Users } from 'lucide-react';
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
import { ClientFormModal } from '../components/forms/ClientFormModal';
import { useTable } from '../lib/use-table';
import { formatDate, initials, money, num, relativeTime } from '../lib/format';
import { clientStats } from '../lib/metrics';
import type { Client, ClientStatus } from '../lib/types';

const STATUSES: Array<ClientStatus | 'all'> = ['all', 'active', 'inactive'];

export const ClientsPage = () => {
  const { data, deleteClients } = useAppData();
  const toast = useToast();
  const confirm = useConfirm();
  const [status, setStatus] = useState<ClientStatus | 'all'>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);

  const stats = useMemo(() => clientStats(data!), [data]);

  const rows = useMemo(
    () => (data?.clients ?? []).filter((client) => status === 'all' || client.status === status),
    [data, status],
  );

  const searchable = useMemo(
    () => (client: Client) => `${client.name} ${client.email} ${client.company} ${client.city} ${client.phone}`,
    [],
  );

  const sorters = useMemo(
    () => ({
      name: (client: Client) => client.name,
      company: (client: Client) => client.company,
      city: (client: Client) => client.city,
      orders: (client: Client) => stats.get(client.id)?.orders ?? 0,
      spent: (client: Client) => stats.get(client.id)?.spent ?? 0,
      joined: (client: Client) => new Date(client.createdAt).getTime(),
    }),
    [stats],
  );

  const table = useTable<Client>({
    rows,
    searchable,
    sorters,
    initialSort: { key: 'spent', dir: 'desc' },
    pageSize: 8,
  });

  const pageIds = table.pageRows.map((client) => client.id);
  const allSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));

  const toggleAll = () =>
    setSelected((current) =>
      allSelected ? current.filter((id) => !pageIds.includes(id)) : Array.from(new Set([...current, ...pageIds])),
    );

  const toggleOne = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const openNew = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (client: Client) => {
    setEditing(client);
    setModalOpen(true);
  };

  const remove = async (ids: string[]) => {
    const ok = await confirm({
      title: ids.length > 1 ? `Delete ${ids.length} clients?` : 'Delete this client?',
      description: 'Their orders are removed as well, so revenue drops by whatever they had paid.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    deleteClients(ids);
    setSelected((current) => current.filter((id) => !ids.includes(id)));
    toast({ title: 'Clients deleted', description: `${ids.length} record(s) removed.`, variant: 'success' });
  };

  const lifetime = rows.reduce((total, client) => total + (stats.get(client.id)?.spent ?? 0), 0);

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div>
          <h2 className="page-title">Clients</h2>
          <p className="page-sub">
            {num(rows.length)} clients worth {money(lifetime)} in paid orders.
          </p>
        </div>
        <div className="page-actions">
          <Button variant="primary" icon={<Plus size={16} />} onClick={openNew}>
            New client
          </Button>
        </div>
      </div>

      <Card padded={false}>
        <div className="toolbar">
          <SearchInput value={table.query} onChange={table.setQuery} placeholder="Search clients" />
          <div className="toolbar-right">
            <Select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as ClientStatus | 'all');
                table.setPage(1);
              }}
              aria-label="Filter by status"
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item === 'all' ? 'All clients' : item}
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
            icon={table.query || status !== 'all' ? <SearchX size={22} /> : <Users size={22} />}
            title={table.query || status !== 'all' ? 'No clients match' : 'No clients yet'}
            message={
              table.query || status !== 'all'
                ? 'Try another search term or switch the status filter.'
                : 'Add a client so their orders can be tracked against a name.'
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
                <Button variant="primary" onClick={openNew}>
                  New client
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
                        aria-label="Select all clients on this page"
                      />
                    </th>
                    <th>
                      <SortLabel label="Client" sortKey="name" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th>
                      <SortLabel label="Company" sortKey="company" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="col-sm-hide">
                      <SortLabel label="City" sortKey="city" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="num">
                      <SortLabel
                        label="Orders"
                        sortKey="orders"
                        sort={table.sort}
                        onSort={table.toggleSort}
                        align="right"
                      />
                    </th>
                    <th className="num">
                      <SortLabel
                        label="Lifetime"
                        sortKey="spent"
                        sort={table.sort}
                        onSort={table.toggleSort}
                        align="right"
                      />
                    </th>
                    <th>Status</th>
                    <th className="col-sm-hide">
                      <SortLabel label="Joined" sortKey="joined" sort={table.sort} onSort={table.toggleSort} />
                    </th>
                    <th className="th-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {table.pageRows.map((client) => {
                    const stat = stats.get(client.id);
                    return (
                      <tr key={client.id} className={selected.includes(client.id) ? 'row-selected' : undefined}>
                        <td className="th-check">
                          <input
                            type="checkbox"
                            className="checkbox"
                            checked={selected.includes(client.id)}
                            onChange={() => toggleOne(client.id)}
                            aria-label={`Select ${client.name}`}
                          />
                        </td>
                        <td>
                          <div className="person">
                            <span className="avatar avatar-sm">{initials(client.name)}</span>
                            <span>
                              <span className="cell-strong">{client.name}</span>
                              <span className="cell-sub">{client.email}</span>
                            </span>
                          </div>
                        </td>
                        <td>{client.company}</td>
                        <td className="cell-muted col-sm-hide">{client.city}</td>
                        <td className="num mono">{num(stat?.orders ?? 0)}</td>
                        <td className="num mono">{money(stat?.spent ?? 0)}</td>
                        <td>
                          <Badge tone={client.status === 'active' ? 'green' : 'neutral'} dot>
                            {client.status}
                          </Badge>
                        </td>
                        <td className="cell-muted col-sm-hide">
                          {formatDate(client.createdAt)}
                          <span className="cell-sub">{stat?.lastOrder ? `last order ${relativeTime(stat.lastOrder)}` : 'no orders'}</span>
                        </td>
                        <td className="th-actions">
                          <div className="row-actions">
                            <IconButton label={`Edit ${client.name}`} onClick={() => openEdit(client)}>
                              <Pencil size={15} />
                            </IconButton>
                            <IconButton label={`Delete ${client.name}`} onClick={() => remove([client.id])}>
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

      <ClientFormModal open={modalOpen} onClose={() => setModalOpen(false)} client={editing} />
    </div>
  );
};
