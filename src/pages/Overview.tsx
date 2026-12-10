import { Link } from 'react-router'
import { useSettings } from '../context/settings.tsx'
import { profile, featured, skillGroups, languages } from '../data/profile.ts'
import Projects from '../components/views/Projects.tsx'
import Experience from '../components/views/Experience.tsx'
import Contact from '../components/views/Contact.tsx'

// Översikt för rekryterare (#168): det viktigaste på en sida som går att skumma och skriva ut,
// utan att använda chatten. Innehållet hämtas från samma data som chattsvaren.
export default function Overview() {
  const { t } = useSettings()
  return (
    <div className="page overview prose">
      <h1>{profile.name}</h1>
      <p className="overview-role">{t(profile.role)}</p>
      <p className="page-intro">{t(profile.intro)}</p>
      <p><strong>{t(profile.now)}</strong></p>
      <p className="no-print">
        <Link to="/">{t('Hellre chatta? Fråga min AI-assistent på startsidan', 'Prefer to chat? Ask my AI assistant on the home page')}</Link>
      </p>

      <section aria-labelledby="ov-case">
        <h2 id="ov-case">{t('Utvalt case', 'Featured case')}: {t(featured.title)}</h2>
        <p>{t(featured.subtitle)}</p>
        <ul>
          {featured.points.map((p, i) => <li key={i}>{t(p)}</li>)}
        </ul>
        <p className="overview-links no-print">
          <Link to="/projekt/ai-for-alla">{t('Läs om mitt examensarbete', 'Read about my degree project')}</Link>
          <Link to="/projekt/ai-labbet">{t('Läs om mitt arbete på AI-labbet', 'Read about my work at the AI lab')}</Link>
        </p>
      </section>

      <section aria-labelledby="ov-skills">
        <h2 id="ov-skills">{t('Kompetenser', 'Skills')}</h2>
        <ul>
          {skillGroups.map((g, i) => (
            <li key={i}><strong>{t(g.title)}:</strong> {g.items.map((s) => t(s)).join(', ')}</li>
          ))}
          <li><strong>{t('Språk', 'Languages')}:</strong> {t(languages)}</li>
        </ul>
      </section>

      <section aria-labelledby="ov-projects">
        <h2 id="ov-projects">{t('Projekt', 'Projects')}</h2>
        <Projects />
      </section>

      <section aria-labelledby="ov-experience">
        <h2 id="ov-experience">{t('Erfarenhet och utbildning', 'Experience and education')}</h2>
        <Experience />
      </section>

      <section aria-labelledby="ov-contact">
        <h2 id="ov-contact">{t('Kontakt', 'Contact')}</h2>
        <Contact />
      </section>
    </div>
  )
}
