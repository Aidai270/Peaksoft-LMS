export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={['ui-checkbox', className].filter(Boolean).join(' ')}>
      <input className="ui-checkbox__input" type="checkbox" {...props} />
      <span className="ui-checkbox__box" aria-hidden="true">
        <svg viewBox="0 0 12 10">
          <path d="m1 5 3 3 7-7" />
        </svg>
      </span>
      {label && <span className="ui-checkbox__label">{label}</span>}
    </label>
  )
}
