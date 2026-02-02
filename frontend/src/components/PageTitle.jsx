export default function PageTitle({ title, subtitle, className = '' }) {
  return (
    <header className={className}>
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </header>
  );
}
