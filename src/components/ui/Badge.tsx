import type { ReactNode } from 'react';
import { cx } from '../../lib/format';

type Tone = 'green' | 'amber' | 'red' | 'blue' | 'neutral' | 'accent';

export const Badge = ({ tone = 'neutral', children, dot = false }: { tone?: Tone; children: ReactNode; dot?: boolean }) => (
  <span className={cx('badge', `badge-${tone}`)}>
    {dot ? <span className="badge-dot" aria-hidden="true" /> : null}
    {children}
  </span>
);
