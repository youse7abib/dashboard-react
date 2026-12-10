export const Skeleton = ({ height = 16, width = '100%' }: { height?: number; width?: number | string }) => (
  <span className="skeleton" style={{ height, width }} />
);

export const TableSkeleton = ({ rows = 6, columns = 5 }: { rows?: number; columns?: number }) => (
  <div className="table-skeleton">
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <div className="table-skeleton-row" key={rowIndex}>
        {Array.from({ length: columns }).map((__, columnIndex) => (
          <Skeleton key={columnIndex} height={14} width={columnIndex === 0 ? '40%' : '18%'} />
        ))}
      </div>
    ))}
  </div>
);
