import { Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

export const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search',
  autoFocusKey = true,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocusKey?: boolean;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!autoFocusKey) return;
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if (event.key === '/' && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [autoFocusKey]);

  return (
    <div className="search-field">
      <Search size={16} className="search-icon" aria-hidden="true" />
      <input
        ref={inputRef}
        className="input search-input"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-label={placeholder}
      />
      {value ? (
        <button className="search-clear" onClick={() => onChange('')} aria-label="Clear search">
          <X size={14} />
        </button>
      ) : (
        <span className="kbd">/</span>
      )}
    </div>
  );
};
