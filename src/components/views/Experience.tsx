import Table from '../ui/Table.tsx'
import { work, education } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'

export default function Experience() {
  const { t } = useSettings()
  return (
    <>
      <h3>{t('Arbetsliv', 'Work')}</h3>
      <Table items={work} label={t('Arbetsliv', 'Work')} />
      <h3>{t('Utbildning', 'Education')}</h3>
      <Table items={education} label={t('Utbildning', 'Education')} />
    </>
  )
}
