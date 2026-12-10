import { useRef } from 'react'
import type { MatchResult } from '../../types.ts'
import Icon from '../../components/ui/Icon.tsx'
import EvidenceLink from './EvidenceLink.tsx'
import { matchSummary, seniorNote, type ContactInfo } from './match.ts'
import { copyText } from '../../lib/dom.ts'
import { useAnnouncement } from '../../hooks/useAnnouncement.ts'
import { profile, socials } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'

// Resultat av en jobbannons: krav, status och bevis
const linkedin = socials.find((s) => s.name === 'LinkedIn')?.href ?? ''
const github = socials.find((s) => s.name === 'GitHub')?.href ?? ''
const contact: ContactInfo = {
  name: profile.name,
  role: profile.role,
  links: [
    { label: { sv: 'Mejl', en: 'Email' }, value: profile.email },
    { label: { sv: 'LinkedIn', en: 'LinkedIn' }, value: linkedin },
    { label: { sv: 'GitHub', en: 'GitHub' }, value: github },
  ],
}

export default function Match({ data }: { data?: MatchResult }) {
  const { t } = useSettings()
  const ref = useRef<HTMLDivElement>(null)
  const { message: status, show, isMounted } = useAnnouncement<'copied' | 'failed'>()
  if (!data?.found.length) return null
  const rows = data.found.length + data.missing.length
  const ok = data.found.filter((c) => !c.partial).length

  const copy = async () => {
    const done = await copyText(matchSummary(data, t, contact))
    if (!isMounted()) return
    // Felet står kvar tills nästa klick, så att man hinner läsa instruktionen
    show(done ? 'copied' : 'failed', done ? 4000 : 0)
  }

  // Utskrift av bara den här matchningen, alltid i ljust tema (#4). Allt annat döljs med
  // @media print i match.css; markeringen tas bort när utskriftsdialogen stängs.
  // Reserv om afterprint uteblir: när print-mediet slutar gälla
  const print = () => {
    const root = document.documentElement
    const theme = root.dataset.theme
    const media = window.matchMedia('print')
    const onMedia = (e: MediaQueryListEvent) => { if (!e.matches) restore() }
    const restore = () => {
      window.removeEventListener('afterprint', restore)
      media.removeEventListener('change', onMedia)
      ref.current?.removeAttribute('data-print')
      root.classList.remove('print-match')
      root.dataset.theme = theme
    }
    ref.current?.setAttribute('data-print', '')
    root.classList.add('print-match')
    root.dataset.theme = 'light'
    window.addEventListener('afterprint', restore)
    media.addEventListener('change', onMedia)
    window.print()
  }

  return (
    <div className="match" ref={ref}>
      <div className="print-only match-head">
        <p className="match-title">{t('Matchning mot jobbannons', 'Match against a job ad')}</p>
        <p>{profile.name} – {t(profile.role)}</p>
      </div>
      <div className="match-score">
        <p><strong>{ok} {t('av', 'of')} {rows}</strong> {t('kompetenser matchar helt', 'skills fully match')}</p>
        <div className="match-bar" aria-hidden="true">
          <span className="bar-ok" style={{ width: `${(ok / rows) * 100}%` }} />
          <span className="bar-partial" style={{ width: `${((data.found.length - ok) / rows) * 100}%` }} />
        </div>
      </div>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={t('Matchning mot annonsen', 'Match against the job ad')}>
        <table>
          <thead>
            <tr>
              <th scope="col">{t('Kompetens', 'Skill')}</th>
              <th scope="col">{t('Status', 'Status')}</th>
              <th scope="col">{t('Bevis', 'Evidence')}</th>
            </tr>
          </thead>
          <tbody>
            {data.found.map((c) => (
              <tr key={c.id}>
                <th scope="row">{t(c.label)}</th>
                <td className="nowrap">
                  {c.partial
                    ? <span className="badge is-partial"><Icon name="minus" size={14} />{t('Delvis', 'Partly')}</span>
                    : <span className="badge is-ok"><Icon name="check" size={14} />{t('Matchar', 'Match')}</span>}
                </td>
                <td>{t(c.evidence)} <EvidenceLink link={c.link} /></td>
              </tr>
            ))}
            {data.missing.map((g) => (
              <tr key={g}>
                <th scope="row">{g}</th>
                <td className="nowrap"><span className="badge is-gap"><Icon name="close" size={14} />{t('Saknas', 'Missing')}</span></td>
                <td className="muted">{t('Nämns inte i mitt CV.', 'Not mentioned in my CV.')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.senior && (
        <p className="tip">
          <Icon name="info" size={16} />
          <span>{t(seniorNote)}</span>
        </p>
      )}
      <p className="no-print">
        {t('Låter det intressant?', 'Sounds interesting?')}{' '}
        <a href={`mailto:${profile.email}`}>{t('Mejla mig', 'Email me')}</a>
        {t(' – jag berättar gärna mer.', ' – I’m happy to tell you more.')}
      </p>
      <ul className="print-only match-contact">
        {contact.links.map(({ label, value }) => <li key={value}><strong>{t(label)}:</strong> {value}</li>)}
      </ul>
      <div className="match-actions no-print">
        <button type="button" className="btn-secondary" onClick={copy}>
          <Icon name={status === 'copied' ? 'check' : 'copy'} size={16} /> {t('Kopiera sammanfattning', 'Copy summary')}
        </button>
        <button type="button" className="btn-secondary" onClick={print}>
          <Icon name="print" size={16} /> {t('Skriv ut eller spara som PDF', 'Print or save as PDF')}
        </button>
        <span className="action-status" role="status">{status === 'copied' && t('Sammanfattningen är kopierad', 'Summary copied')}
          {status === 'failed' && t('Det gick inte att kopiera. Markera texten och kopiera själv.', 'Couldn’t copy. Select the text and copy it yourself.')}</span>
      </div>
    </div>
  )
}
