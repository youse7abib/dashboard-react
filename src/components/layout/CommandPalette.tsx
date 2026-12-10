import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { useAppData } from '../../state/app-data';
import { NAV_ITEMS } from './nav';
import { clientName, productTotal } from '../../lib/metrics';
import { money } from '../../lib/format';

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  to: string;
}

export const CommandPalette = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const { data } = useAppData();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const needle = query.trim().toLowerCase();
    const matches = (value: string) => value.toLowerCase().includes(needle);
    const result: PaletteItem[] = [];

    NAV_ITEMS.filter((item) => !needle || matches(item.label)).forEach((item) => {
      result.push({
        id: `nav-${item.to}`,
        group: 'Pages',
        label: item.label,
        hint: item.section,
        to: item.to,
      });
    });

    if (!data || !needle) return result;

    data.products
      .filter((product) => matches(product.title) || matches(product.category))
      .slice(0, 5)
      .forEach((product) => {
        result.push({
          id: product.id,
          group: 'Products',
          label: product.title,
          hint: `${product.category} - ${money(productTotal(product))}`,
          to: '/products',
        });
      });

    data.clients
      .filter((client) => matches(client.name) || matches(client.company) || matches(client.email))
      .slice(0, 5)
      .forEach((client) => {
        result.push({
          id: client.id,
          group: 'Clients',
          label: client.name,
          hint: client.company,
          to: '/clients',
        });
      });

    data.orders
      .filter((order) => matches(order.code) || matches(clientName(data.clients, order.clientId)))
      .slice(0, 5)
      .forEach((order) => {
        result.push({
          id: order.id,
          group: 'Orders',
          label: order.code,
          hint: `${clientName(data.clients, order.clientId)} - ${order.status}`,
          to: '/orders',
        });
      });

    data.posts
      .filter((post) => matches(post.title) || matches(post.tags.join(' ')))
      .slice(0, 5)
      .forEach((post) => {
        result.push({
          id: post.id,
          group: 'Posts',
          label: post.title,
          hint: post.status,
          to: '/posts',
        });
      });

    return result;
  }, [data, query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActive((current) => Math.min(current + 1, items.length - 1));
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActive((current) => Math.max(current - 1, 0));
      }
      if (event.key === 'Enter') {
        const item = items[active];
        if (item) {
          navigate(item.to);
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, items, active, navigate, onClose]);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  let lastGroup = '';

  return createPortal(
    <div
      className="palette-scrim"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search everything">
        <div className="palette-input-row">
          <Search size={18} className="search-icon" />
          <input
            ref={inputRef}
            className="palette-input"
            placeholder="Search products, clients, orders, posts"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="kbd">Esc</span>
        </div>
        <div className="palette-list" ref={listRef}>
          {items.length === 0 ? (
            <p className="palette-empty">Nothing matches that search.</p>
          ) : (
            items.map((item, index) => {
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              return (
                <div key={`${item.group}-${item.id}`}>
                  {showGroup ? <p className="palette-group">{item.group}</p> : null}
                  <button
                    data-index={index}
                    className={`palette-item${index === active ? ' palette-item-active' : ''}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => {
                      navigate(item.to);
                      onClose();
                    }}
                  >
                    <span className="palette-label">{item.label}</span>
                    <span className="palette-hint">{item.hint}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
        <div className="palette-foot">
          <span>
            <CornerDownLeft size={13} /> to open
          </span>
          <span>Arrow keys to move</span>
        </div>
      </div>
    </div>,
    document.body,
  );
};
