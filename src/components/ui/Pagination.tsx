import { ChevronLeft, ChevronRight } from 'lucide-react';
import { num } from '../../lib/format';

interface PaginationProps {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
  onChange: (page: number) => void;
}

export const Pagination = ({ page, pageCount, from, to, total, onChange }: PaginationProps) => (
  <div className="pager">
    <p className="pager-info">{total === 0 ? 'No rows' : `${num(from)}-${num(to)} of ${num(total)}`}</p>
    <div className="pager-btns">
      <button
        className="page-btn"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>
      <span className="page-current">
        Page {page} of {pageCount}
      </span>
      <button
        className="page-btn"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  </div>
);
