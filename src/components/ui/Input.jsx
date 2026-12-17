export function Input({
  id,
  label,
  error,
  trailing,
  className = '',
  ...props
}) {
  const classes = ['ui-input__control', error && 'ui-input__control--error', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="ui-input">
      {label && (
        <label className="ui-input__label" htmlFor={id}>
          {label}
        </label>
      )}
      <div className="ui-input__wrapper">
        <input id={id} className={classes} aria-invalid={Boolean(error)} {...props} />
        {trailing && <span className="ui-input__trailing">{trailing}</span>}
      </div>
      {error && <span className="ui-input__error">{error}</span>}
    </div>
  )
}
