import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export const NotFoundPage = () => (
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
