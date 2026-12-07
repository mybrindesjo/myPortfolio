import Icon from './Icon.jsx'

// Radioknapp som ser ut som ett menyval, med ikon och bock när den är vald
// dot: en dekorativ färgprick i stället för ikonen (används för accentfärgerna)
export default function Choice({ name, value, current, onChange, icon, dot, label }) {
  return (
    <label className="choice">
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} />
      {dot ? <span className="accent-dot" style={{ background: dot }} aria-hidden="true" /> : <Icon name={icon} size={16} />}
      <span>{label}</span>
      <Icon name="check" size={16} style={{ marginLeft: 'auto' }} />
    </label>
  )
}
