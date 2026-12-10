// Bygger CV:t som taggade, tillgängliga PDF:er på svenska och engelska (#169):
//   npm run cv
// Innehållet hämtas från samma data som sidan, så att CV:t alltid stämmer med portfolion.
// Bara mejl, LinkedIn och GitHub som kontakt; inga telefonnummer eller referensnamn.
import { mkdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { profile, featured, work, education, skillGroups, languages, socials } from '../src/data/profile.ts'
import { projects } from '../src/data/projects.ts'
import type { Lang, Text } from '../src/types.ts'

const SITE = 'https://mybrindesjo.se'
const OUT = 'public/cv'
const featuredSlugs = ['ai-for-alla', 'ai-labbet']
const GREEN = '#2e6150' // samma gröna som i Mys CV, 7,4:1 mot vitt
const file = (lang: Lang) => `My-Brindesjo-CV-${lang}.pdf`

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function html(lang: Lang) {
  const t = (x: Text) => esc(typeof x === 'string' ? x : x[lang])
  const L = (sv: string, en: string) => esc(lang === 'sv' ? sv : en)
  const font = (name: string) => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource-variable/inter/files/${name}`).toString('base64')}`
  const contact = [
    { label: profile.email, href: `mailto:${profile.email}` },
    { label: 'mybrindesjo.se', href: SITE },
    ...socials.filter((s) => s.href.startsWith('https')).map((s) => ({ label: s.href.replace('https://www.', '').replace('https://', '').replace(/\/$/, ''), href: s.href })),
  ]
  const entry = (e: (typeof work)[number]) => `
    <li class="entry">
      <div class="entry-head"><h3>${t(e.role)}</h3><span class="date">${t(e.date)}</span></div>
      <p class="where">${t(e.name)}</p>
      ${e.details ? `<p>${t(e.details)}</p>` : ''}
    </li>`

  // Examensarbetet och jobbet beskrivs i det utvalda caset, med länkar till båda casen
  const caseLinks = featuredSlugs.map((slug) => {
    const p = projects.find((x) => x.slug === slug)!
    return `<a class="project-link" href="${SITE}/#/projekt/${slug}">${L(`Läs caset: ${t(p.name)}`, `Read the case: ${t(p.name)}`)}</a>`
  }).join(' · ')

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${L('My Brindesjö – CV', 'My Brindesjö – CV')}</title>
<style>
  @font-face { font-family: Inter; src: url(${font('inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: Inter; src: url(${font('inter-latin-ext-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; unicode-range: U+0100-024F; }
  /* Samma uttryck som Mys eget CV: grönt band upptill, rubriker i versaler med grön linje (#169) */
  @page { size: A4; margin: 16mm 0 18mm; }
  @page :first { margin-top: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 9.5pt/1.45 Inter, system-ui, sans-serif; color: #1a1a19; }
  a { color: inherit; }
  header { margin: 0 0 16pt; padding: 16mm 18mm 12pt; background: ${GREEN}; color: #fff; }
  main, footer { padding-inline: 18mm; }
  h1 { margin: 0; font-size: 28pt; line-height: 1.05; letter-spacing: -0.02em; }
  .role { margin: 4pt 0 8pt; font-size: 11.5pt; font-weight: 600; }
  .contact { display: flex; flex-wrap: wrap; gap: 2pt 0; margin: 0; padding: 0; list-style: none; }
  .contact li + li { margin-left: 6pt; padding-left: 6pt; border-left: 0.75pt solid rgba(255, 255, 255, 0.7); }
  .contact a { text-decoration: none; }
  h2 { margin: 14pt 0 7pt; padding-bottom: 3pt; border-bottom: 1.25pt solid ${GREEN}; font-size: 10pt; letter-spacing: 0.1em; text-transform: uppercase; color: ${GREEN}; break-after: avoid; }
  h3 { margin: 0; font-size: 10pt; }
  p { margin: 0 0 4pt; }
  ul.list { margin: 0; padding: 0; list-style: none; }
  .entry { margin-bottom: 8pt; break-inside: avoid; }
  .entry-head { display: flex; justify-content: space-between; gap: 12pt; align-items: baseline; }
  .date { flex: none; color: #5f5f5b; }
  .where { margin-bottom: 2pt; color: #5f5f5b; font-weight: 600; }
  .bullets { margin: 2pt 0 4pt; padding-left: 12pt; }
  .bullets li { margin-bottom: 1.5pt; }
  .now { font-weight: 600; }
  .project-link { color: ${GREEN}; }
  .skills li { margin-bottom: 3pt; }
  footer { margin-top: 14pt; color: #5f5f5b; }
  footer p { padding-top: 6pt; border-top: 0.75pt solid #c9c9c4; }
</style>
</head>
<body>
<header>
  <h1>${esc(profile.name)}</h1>
  <p class="role">${t(profile.role)} | ${L('Digital tillgänglighet (WCAG)', 'Digital accessibility (WCAG)')} | ${L('UX för AI', 'UX for AI')}</p>
  <ul class="contact" aria-label="${L('Kontakt', 'Contact')}">
    ${contact.map((c) => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}
  </ul>
</header>

<main>
<section>
  <h2>${L('Profil', 'Profile')}</h2>
  <p>${t(profile.intro)}</p>
  <p class="now">${t(profile.now)}</p>
</section>

<section>
  <h2>${L('Utvalt case', 'Featured case')}: ${t(featured.title)}</h2>
  <p class="where">${L('Examensarbete och vikariat på Jordbruksverkets AI-labb', 'Degree project and position at the Swedish Board of Agriculture’s AI lab')}</p>
  <p>${t(featured.subtitle)}</p>
  <ul class="bullets">${featured.points.map((p) => `<li>${t(p)}</li>`).join('')}</ul>
  <p>${caseLinks}</p>
</section>

<section>
  <h2>${L('Arbetsliv', 'Work')}</h2>
  <ul class="list">${work.map(entry).join('')}</ul>
</section>

<section>
  <h2>${L('Utbildning', 'Education')}</h2>
  <ul class="list">${education.map(entry).join('')}</ul>
</section>

<section>
  <h2>${L('Kompetenser', 'Skills')}</h2>
  <ul class="list skills">
    ${skillGroups.map((g) => `<li><strong>${t(g.title)}:</strong> ${g.items.map(t).join(', ')}</li>`).join('')}
    <li><strong>${L('Språk', 'Languages')}:</strong> ${t(languages)}</li>
  </ul>
</section>

<section>
  <h2>${L('Fler projekt', 'More projects')}</h2>
  <ul class="list">
    ${projects.filter((p) => !featuredSlugs.includes(p.slug)).map((p) => `
    <li class="entry">
      <div class="entry-head"><h3>${t(p.name)}</h3><span class="date">${t(p.type)}</span></div>
      <p>${t(p.summary)} <a class="project-link" href="${SITE}/#/projekt/${p.slug}">${L(`Läs mer om ${t(p.name)}`, `Read more about ${t(p.name)}`)}</a></p>
    </li>`).join('')}
  </ul>
</section>

<section>
  <h2>${L('Referenser', 'References')}</h2>
  <p>${L('Lämnas på begäran.', 'Available on request.')}</p>
</section>
</main>

<footer>
  <p>${L('Hela portfolion – med case och en AI-assistent som du kan fråga om mig:', 'My full portfolio, with case studies and an AI assistant you can ask about me:')} <a href="${SITE}">mybrindesjo.se</a></p>
</footer>
</body>
</html>`
}

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const sizes: Record<string, number> = {}
for (const lang of ['sv', 'en'] as const) {
  const page = await browser.newPage()
  await page.setContent(html(lang), { waitUntil: 'load' })
  const path = `${OUT}/${file(lang)}`
  // tagged: PDF med struktur (rubriker, listor, länkar) för skärmläsare; outline: bokmärken från rubrikerna
  // Sidnummer längst ner, som i Mys CV
  const pageOf = lang === 'sv' ? 'av' : 'of'
  const pageWord = lang === 'sv' ? 'Sida' : 'Page'
  await page.pdf({
    path, format: 'A4', printBackground: true, tagged: true, outline: true, preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;padding:0 18mm;font:8pt Inter,system-ui,sans-serif;color:#5f5f5b;text-align:right">${pageWord} <span class="pageNumber"></span> ${pageOf} <span class="totalPages"></span></div>`,
  })
  sizes[lang] = Math.round(statSync(path).size / 1000) // kB = 1000 byte
  await page.close()
}
await browser.close()

// Sökvägarna till filerna, för länken på sidan
writeFileSync('src/data/cv.ts', `// Genereras av scripts/cv.ts (npm run cv). Ändra inte för hand.
export const cv = {
  sv: 'cv/${file('sv')}',
  en: 'cv/${file('en')}',
}
`)
console.log(sizes)
