import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { SortState } from '../../lib/use-table';

export const SortLabel = ({
  label,
  sortKey,
  sort,
  onSort,
  align = 'left',
}: {
  label: string;
  sortKey: string;
  sort: SortState;
  onSort: (key: string) => void;
  align?: 'left' | 'right';
}) => {
  const active = sort.key === sortKey;
  return (
    <button
      type="button"
      className={`th-sort${active ? ' th-sort-active' : ''}${align === 'right' ? ' th-sort-right' : ''}`}
      onClick={() => onSort(sortKey)}
    >
      {label}
      {active ? (
        sort.dir === 'asc' ? (
          <ArrowUp size={13} />
        ) : (
          <ArrowDown size={13} />
        )
      ) : (
        <ChevronsUpDown size={13} className="th-sort-idle" />
      )}
    </button>
  );
};
