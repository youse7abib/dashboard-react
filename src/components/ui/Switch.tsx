export const Switch = ({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`switch${checked ? ' switch-on' : ''}`}
    onClick={() => onChange(!checked)}
  >
    <span className="switch-thumb" />
  </button>
);
