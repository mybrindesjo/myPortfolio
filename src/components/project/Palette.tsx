import { useSettings } from '../../context/settings.tsx'
import type { ColorGroup } from '../../types.ts'

// Färgpalett i ett projekt: grupper av färger med namn och hexkod som text.
// Färgrutan är dekorativ – informationen finns i texten bredvid.
export default function Palette({ groups }: { groups?: ColorGroup[] }) {
  const { t } = useSettings()
  if (!groups?.length) return null
  return (
    <div className="colors">
      {groups.map((g) => (
        <div key={t(g.name)} className="colors-group">
          <h4>{t(g.name)}</h4>
          <ul role="list">
            {g.colors.map((c) => (
              <li key={c.hex}>
                <span className="swatch" style={{ background: c.hex }} aria-hidden="true" />
                <span className="swatch-name">{t(c.name)}</span>
                <code className="swatch-hex">{c.hex}</code>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
