/* Accessible checkbox with a comfortable touch target on mobile. */

export function Checkbox({ checked, onChange, label, size = 'md' }) {
  const boxSize = size === 'sm' ? 'h-[18px] w-[18px]' : 'h-5 w-5';
  return (
    <label className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center lg:h-6 lg:w-6">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
        className={`${boxSize} cursor-pointer accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`}
      />
    </label>
  );
}
