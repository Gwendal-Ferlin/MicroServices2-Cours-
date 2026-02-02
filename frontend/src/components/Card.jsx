import { Link } from 'react-router-dom';

export default function Card({ to, className = '', children, ...props }) {
  const baseClass = 'card';
  const fullClass = `${baseClass} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={`${fullClass} card-link`} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <div className={fullClass} {...props}>
      {children}
    </div>
  );
}
