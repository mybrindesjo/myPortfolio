import Icon from './Icon.tsx'

// Radioknapp som ser ut som ett menyval, med ikon och bock när den är vald
type Props<T extends string> = { name: string; value: T; current: T; onChange: (v: T) => void; icon: string; label: string }

export default function Choice<T extends string>({ name, value, current, onChange, icon, label }: Props<T>) {
  return (
    <label className="choice">
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} />
      <Icon name={icon} size={16} />
      <span>{label}</span>
      <Icon name="check" size={16} style={{ marginLeft: 'auto' }} />
    </label>
  )
}
