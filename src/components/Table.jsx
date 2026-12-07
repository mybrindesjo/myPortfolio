import { useSettings } from '../context/settings.jsx'

// Tabell över perioder: period, organisation och roll. Rullar i sidled på små skärmar.
export default function Table({ items, label }) {
  const { t } = useSettings()
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead>
          <tr>
            <th scope="col">{t('Period', 'Period')}</th>
            <th scope="col">{t('Organisation', 'Organisation')}</th>
            <th scope="col">{t('Roll', 'Role')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <td className="nowrap">{t(item.date)}</td>
              <td>{t(item.name)}</td>
              <td>{t(item.role)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
