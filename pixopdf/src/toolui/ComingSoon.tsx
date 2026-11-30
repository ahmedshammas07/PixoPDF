import { Link } from 'react-router-dom';
import Notice from '../components/Notice';

export default function ComingSoon() {
  return (
    <div className="space-y-4">
      <Notice kind="info">
        <strong>Coming soon.</strong> This tool is not available yet, and PixoPDF will not pretend otherwise. Read below to see why.
      </Notice>
      <Link to="/tools" className="btn-secondary">Browse available tools</Link>
    </div>
  );
}
