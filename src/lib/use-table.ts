import { useEffect, useMemo, useState } from 'react';

export type SortDir = 'asc' | 'desc';

export interface SortState {
  key: string;
  dir: SortDir;
}

interface TableOptions<T> {
  rows: T[];
  searchable?: (row: T) => string;
  sorters?: Record<string, (row: T) => string | number>;
  initialSort: SortState;
  pageSize?: number;
}

export const useTable = <T,>({
  rows,
  searchable,
  sorters,
  initialSort,
  pageSize = 10,
}: TableOptions<T>) => {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortState>(initialSort);
  const [page, setPage] = useState(1);

  const searched = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || !searchable) return rows;
    return rows.filter((row) => searchable(row).toLowerCase().includes(needle));
  }, [rows, query, searchable]);

  const sorted = useMemo(() => {
    const getter = sorters?.[sort.key];
    if (!getter) return searched;
    const copy = [...searched];
    copy.sort((a, b) => {
      const left = getter(a);
      const right = getter(b);
      if (typeof left === 'number' && typeof right === 'number') {
        return sort.dir === 'asc' ? left - right : right - left;
      }
      return sort.dir === 'asc'
        ? String(left).localeCompare(String(right))
        : String(right).localeCompare(String(left));
    });
    return copy;
  }, [searched, sort, sorters]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  const pageRows = useMemo(
    () => sorted.slice((page - 1) * pageSize, page * pageSize),
    [sorted, page, pageSize],
  );

  const toggleSort = (key: string) => {
    setSort((current) =>
      current.key === key
        ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: 'asc' },
    );
    setPage(1);
  };

  return {
    query,
    setQuery,
    sort,
    toggleSort,
    page,
    setPage,
    pageCount,
    pageRows,
    pageSize,
    total: sorted.length,
    from: sorted.length === 0 ? 0 : (page - 1) * pageSize + 1,
    to: Math.min(page * pageSize, sorted.length),
  };
};
