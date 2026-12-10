import type { ReactNode } from 'react';

export const EmptyState = ({
  icon,
  title,
  message,
  action,
}: {
  icon: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}) => (
  <div className="empty">
    <div className="empty-icon">{icon}</div>
    <h3 className="empty-title">{title}</h3>
    <p className="empty-text">{message}</p>
    {action ? <div className="empty-action">{action}</div> : null}
  </div>
);
