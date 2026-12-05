import { Link } from 'react-router'
import { img, useSettings } from '../settings.jsx'
import Reveal from '../components/Reveal.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import { profile, socials, work, education, experiences, skillGroups } from '../data/profile.js'
import { projects } from '../data/projects.js'

export default function Home() {
  const { t } = useSettings()

  return (
    <>
      {/* Hero */}
      <section className="hero container">
        <div className="hero-text">
          <p className="eyebrow">{t('Hej, jag heter', "Hi, I'm")}</p>
          <h1>
            My Brindesjö<span className="accent">.</span>
          </h1>
          <p className="hero-role">{t(profile.role)}</p>
          <p className="lead">{t(profile.intro)}</p>
          <div className="actions">
            <Link className="btn btn-primary" to="/" state={{ section: 'projekt', at: Date.now() }}>
              {t('Se mina projekt', 'See my projects')}
            </Link>
            <Link className="btn btn-ghost" to="/" state={{ section: 'kontakt', at: Date.now() }}>
              {t('Kontakta mig', 'Get in touch')}
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="blob" aria-hidden="true" />
          <img src={img('Me/profilePicture.webp')} alt={t('Illustrerat porträtt av My', 'Illustrated portrait of My')} width="420" height="420" />
          <p className="badge">
            <span className="dot" aria-hidden="true" />
            {t('UX/UI & frontend på Jordbruksverket', 'UX/UI & frontend at Jordbruksverket')}
          </p>
        </div>
      </section>

      {/* Om mig */}
      <section id="om-mig" className="section container about">
        <Reveal className="about-photo">
          <img src={img('Me/my.webp')} alt={t('My tillsammans med en häst i en hage', 'My with a horse in a paddock')} loading="lazy" />
        </Reveal>
        <Reveal className="about-text" delay={100}>
          <p className="eyebrow">{t('Om mig', 'About me')}</p>
          <h2>{t('Bred erfarenhet och starkt driv', 'Broad experience and strong drive')}</h2>
          {profile.about.map((p, i) => <p key={i}>{t(p)}</p>)}
        </Reveal>
      </section>

      {/* Projekt */}
      <section id="projekt" className="section container">
        <Reveal className="section-head">
          <p className="eyebrow">{t('Utvalda arbeten', 'Selected work')}</p>
          <h2>{t('Projekt', 'Projects')}</h2>
        </Reveal>
        <div className="project-grid">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 80}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* Erfarenhet */}
      <section id="erfarenhet" className="section section-tint">
        <div className="container">
          <Reveal className="section-head">
            <p className="eyebrow">{t('Bakgrund', 'Background')}</p>
            <h2>{t('Erfarenhet', 'Experience')}</h2>
          </Reveal>
          <div className="timeline-grid">
            <Timeline title={t('Arbetslivserfarenhet', 'Work experience')} items={work} />
            <Timeline title={t('Utbildning', 'Education')} items={education} />
          </div>

          <div className="highlights">
            {experiences.map((e, i) => (
              <Reveal as="article" key={i} className="highlight" delay={i * 80}>
                <h3>{t(e.title)}</h3>
                <p>{t(e.text)}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Kompetenser */}
      <section id="kompetenser" className="section container">
        <Reveal className="section-head">
          <p className="eyebrow">{t('Verktygslådan', 'Toolbox')}</p>
          <h2>{t('Kompetenser', 'Skills')}</h2>
        </Reveal>
        <div className="skill-groups">
          {skillGroups.map((g, i) => (
            <Reveal key={i} className="skill-group" delay={i * 60}>
              <h3>{t(g.title)}</h3>
              <ul className="chips">
                {g.items.map((s) => {
                  const label = typeof s === 'string' ? s : t(s)
                  return <li key={label}>{label}</li>
                })}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Kontakt */}
      <section id="kontakt" className="section container">
        <Reveal className="contact-card">
          <p className="eyebrow">{t('Kontakt', 'Contact')}</p>
          <h2>{t('Ska vi skapa något tillsammans?', 'Shall we create something together?')}</h2>
          <p className="lead">
            {t(
              'Jag är alltid öppen för nya möjligheter och samarbeten. Hör gärna av dig om du har frågor eller vill prata om ett projekt!',
              'I am always open to new opportunities and collaborations. Feel free to reach out if you have questions or want to talk about a project!'
            )}
          </p>
          <div className="actions">
            <a className="btn btn-primary" href={`mailto:${profile.email}`}>{profile.email}</a>
            {socials.filter((s) => s.href.startsWith('http')).map((s) => (
              <a key={s.name} className="btn btn-ghost" href={s.href} target="_blank" rel="noreferrer">{s.name}</a>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  )
}

function Timeline({ title, items }) {
  const { t } = useSettings()
  return (
    <Reveal className="timeline">
      <h3>{title}</h3>
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            <img src={img(item.logo)} alt="" width="48" height="48" loading="lazy" />
            <div>
              <p className="tl-date">{t(item.date)}</p>
              <h4>{item.name}</h4>
              <p>{t(item.role)}</p>
              {item.details && <p className="tl-details">{t(item.details)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Reveal>
  )
}
