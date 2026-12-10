import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { NOT_FOUND_META, metaTitle } from '../components/layout/nav';
import { usePageMeta } from '../lib/page-meta';

export const NotFoundPage = () => {
  usePageMeta({ title: metaTitle(NOT_FOUND_META), description: NOT_FOUND_META.description });

  return (
    <div className="state-screen">
      <div className="state-card">
        <span className="state-icon">
          <Compass size={22} />
        </span>
        <h1>That page does not exist</h1>
        <p>The link may be out of date, or the record it pointed at was removed.</p>
        <Link className="btn btn-primary" to="/">
          Back to the overview
        </Link>
      </div>
    </div>
  );
};
