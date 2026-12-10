import type { ReactNode } from 'react';
import { cx } from '../../lib/format';

export const Card = ({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) => <section className={cx('card', padded && 'card-padded', className)}>{children}</section>;

export const CardHead = ({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) => (
  <div className="card-head">
    <div>
      <h2 className="card-title">{title}</h2>
      {subtitle ? <p className="card-sub">{subtitle}</p> : null}
    </div>
    {actions ? <div className="card-actions">{actions}</div> : null}
  </div>
);
