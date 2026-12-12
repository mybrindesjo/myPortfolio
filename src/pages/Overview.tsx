import { useEffect } from 'react'
import { Link } from 'react-router'
import { useSettings } from '../context/settings.tsx'
import { focusComposer } from '../lib/dom.ts'
import { profile, featured, skillGroups, languages } from '../data/profile.ts'
import Projects from '../components/views/Projects.tsx'
import Experience from '../components/views/Experience.tsx'
import Contact from '../components/views/Contact.tsx'
import CvLink from '../components/ui/CvLink.tsx'

// Översikt för rekryterare (#168): det viktigaste på en sida som går att skumma och skriva ut,
// utan att använda chatten. Innehållet hämtas från samma data som chattsvaren.
// Sektionerna är inte namngivna landmärken: rubrikerna räcker för att navigera.
export default function Overview() {
  const { t } = useSettings()
  // Hopfällda Tidigare projekt fälls ut vid utskrift, så att alla projekt kommer med (#170)
  useEffect(() => {
    const open = () => document.querySelectorAll<HTMLDetailsElement>('.overview details').forEach((d) => { d.open = true })
    addEventListener('beforeprint', open)
    return () => removeEventListener('beforeprint', open)
  }, [])
  return (
    <div className="page overview prose">
      <h1>{profile.name}</h1>
      <p className="overview-role">{t(profile.role)}</p>
      <p className="page-intro">{t(profile.intro)}</p>
      <p className="overview-now">{t(profile.now)}</p>
      <p className="overview-links no-print">
        <CvLink />
        <Link to="/" onClick={() => focusComposer(50, { scroll: true })}>{t('Hellre chatta? Fråga min AI-assistent på startsidan', 'Prefer to chat? Ask my AI assistant on the home page')}</Link>
      </p>

      <section>
        <h2>{t('Utvalt case', 'Featured case')}: {t(featured.title)}</h2>
        <p>{t(featured.subtitle)}</p>
        <ul>
          {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
        </ul>
        <p className="overview-links no-print">
          <Link to="/projekt/ai-for-alla" state={{ from: '/oversikt' }}>{t('Läs om mitt examensarbete', 'Read about my degree project')}</Link>
          <Link to="/projekt/ai-labbet" state={{ from: '/oversikt' }}>{t('Läs om mitt arbete på AI-labbet', 'Read about my work at the AI lab')}</Link>
        </p>
      </section>

      <section>
        <h2>{t('Kompetenser', 'Skills')}</h2>
        <ul>
          {skillGroups.map((g, i) => (
            <li key={i}><strong>{t(g.title)}:</strong> {g.items.map((s) => t(s)).join(', ')}</li>
          ))}
          <li><strong>{t('Språk', 'Languages')}:</strong> {t(languages)}</li>
        </ul>
      </section>

      <section>
        <h2>{t('Projekt', 'Projects')}</h2>
        <Projects />
      </section>

      <section>
        <h2>{t('Arbetsliv och utbildning', 'Work and education')}</h2>
        <Experience />
      </section>

      <section>
        <h2>{t('Kontakt', 'Contact')}</h2>
        <Contact />
      </section>
    </div>
  )
}
