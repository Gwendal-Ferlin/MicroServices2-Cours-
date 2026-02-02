export default function Alert({ variant = 'error', className = '', children }) {
  const variantClass = variant === 'success' ? 'alert-success' : 'alert-error';
  return (
    <div className={`alert ${variantClass} ${className}`.trim()} role="alert">
      {children}
    </div>
  );
}
