export default function Input({
  label,
  type = 'text',
  error,
  textarea = false,
  className = '',
  id,
  ...props
}) {
  const inputId = id || `input-${Math.random().toString(36).slice(2)}`;

  return (
    <div className={`input-group ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="input-label">
          {label}
        </label>
      )}
      {textarea ? (
        <textarea
          id={inputId}
          className="input-field input-field-textarea"
          {...props}
        />
      ) : (
        <input
          id={inputId}
          type={type}
          className="input-field"
          {...props}
        />
      )}
      {error && <p className="input-error">{error}</p>}
    </div>
  );
}
