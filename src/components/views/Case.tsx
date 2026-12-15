import { Link } from 'react-router'
import { featured } from '../../data/profile.ts'
import { useSettings } from '../../context/settings.tsx'
import Icon from '../ui/Icon.tsx'

export default function Case() {
  const { t } = useSettings()
  return (
    <>
      <h3>{t(featured.title)}</h3>
      <p><strong>{t('Process:', 'Process:')}</strong></p>
      <ol>
        {featured.steps.map((s, i) => <li key={i}>{t(s)}</li>)}
      </ol>
      <p><strong>{t('Det här gjorde jag:', 'What I did:')}</strong></p>
      <ul>
        {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
      </ul>
      <h3>{t('Lärdomar från examensarbetet', 'Lessons from the degree project')}</h3>
      <blockquote>
        <p>{t(featured.question)}</p>
        <footer>— {t('Frågeställning, examensarbetet ”AI för alla”, Chas Academy 2026', 'Research question, degree project “AI for everyone”, Chas Academy 2026')}</footer>
      </blockquote>
      <ol>
        {featured.insights.map((x, i) => <li key={i}><strong>{t(x.title)}.</strong> {t(x.text)}</li>)}
      </ol>
      {/* Designbesluten fälls ut på begäran, likt AI-tjänsternas tankeblock (#2) */}
      <details className="reasoning">
        <summary>{t('Visa hur jag tänkte', 'Show my reasoning')}<Icon name="chevron" size={16} /></summary>
        {featured.reasoning.map((r) => (
          <section key={t(r.title)} className="reasoning-item">
            <h4>{t(r.title)}</h4>
            <dl>
              <dt>{t('Problemet', 'The problem')}</dt>
              <dd>{t(r.problem)}</dd>
              <dt>{t('Det jag valde bort', 'What I ruled out')}</dt>
              <dd>{t(r.rejected)}</dd>
              <dt>{t('Varför', 'Why')}</dt>
              <dd>{t(r.why)}</dd>
            </dl>
          </section>
        ))}
      </details>
      <p>
        <strong>{t('Tekniker:', 'Tech:')}</strong>{' '}
        {featured.tags.map((tag, i) => (
          <span key={t(tag)}>{i > 0 && ' '}<code>{t(tag)}</code></span>
        ))}
      </p>
      <blockquote>
        <p>”{t(featured.quote.text)}”</p>
        <footer>— {t(featured.quote.by)}</footer>
      </blockquote>
      {/* Hela caset finns som två projekt (#125) */}
      <div className="link-row">
        <Link to="/projekt/ai-for-alla" className="btn">{t('Läs om mitt examensarbete', 'Read about my degree project')}</Link>
        <Link to="/projekt/ai-labbet" className="btn">{t('Läs om mitt arbete på AI-labbet', 'Read about my work at the AI lab')}</Link>
      </div>
    </>
  )
}
