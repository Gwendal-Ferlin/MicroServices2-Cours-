import { Link } from 'react-router-dom';
import Button from './Button';

export default function EmptyState({ message, actionLabel, actionTo, className = '' }) {
  return (
    <div className={`empty-state ${className}`.trim()}>
      <p className="empty-state-message">{message}</p>
      {actionLabel && actionTo && (
        <div className="empty-state-action">
          <Link to={actionTo}>
            <Button variant="primary">{actionLabel}</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
