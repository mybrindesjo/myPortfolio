// Bygger CV:t som taggade, tillgängliga PDF:er på svenska och engelska (#169):
//   npm run cv
// Texten följer Mys eget CV ordagrant, med tre ändringar för webben: inget telefonnummer,
// inga namn på andra personer (landslagskusk, referens) och referenser lämnas på begäran.
import { existsSync, mkdirSync, statSync, writeFileSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import type { Lang } from '../src/types.ts'

const SITE = 'https://mybrindesjo.se'
const OUT = 'public/cv'
const GREEN = '#2e6150' // samma gröna som i Mys CV, 7,4:1 mot vitt
const EMAIL = 'my.brindesjo@gmail.com'
const file = (lang: Lang) => `My-Brindesjo-CV-${lang}.pdf`

type T = { sv: string; en: string }
type Job = { title: T; date: T; where: T; bullets: T[] }
type Line = { title: T; org: T; date: T; bullets?: T[] }

const contact = [
  { label: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'mybrindesjo.se', href: SITE },
  { label: 'linkedin.com/in/mybrindesjo', href: 'https://www.linkedin.com/in/mybrindesjo/' },
  { label: 'github.com/mybrindesjo', href: 'https://github.com/mybrindesjo' },
]

const cv = {
  title: {
    sv: 'UX/UI-designer och frontendutvecklare | Digital tillgänglighet (WCAG) | UX för AI',
    en: 'UX/UI designer and frontend developer | Digital accessibility (WCAG) | UX for AI',
  },
  profile: [
    {
      sv: 'UX/UI-designer och frontendutvecklare som gör digitala tjänster enkla att använda – för alla. På Jordbruksverkets AI-labb har jag ansvarat för frontenden i AI-assistenten Ragnar, från användarbehov och Figma till React, TypeScript och WCAG-granskning.',
      en: 'UX/UI designer and frontend developer who makes digital services easy to use – for everyone. At the Swedish Board of Agriculture’s AI lab I have been responsible for the frontend of the AI assistant Ragnar, from user needs and Figma to React, TypeScript and WCAG audits.',
    },
    {
      sv: 'Som hästskötare i svenska sportkörningslandslaget lärde jag mig att planera noggrant, leverera under press och ta ansvar för helheten – ett arbetssätt jag tar med mig in i varje projekt.',
      en: 'As a horse handler with the Swedish carriage driving team I learned to plan carefully, deliver under pressure and take overall responsibility – a way of working I bring to every project.',
    },
  ],
  work: [
    {
      title: { sv: 'UX/UI-designer och frontendutvecklare', en: 'UX/UI designer and frontend developer' },
      date: { sv: 'nov 2025 – dec 2026', en: 'Nov 2025 – Dec 2026' },
      where: {
        sv: 'Jordbruksverket, AI-labbet | Jönköping (hybrid) | LIA/examensarbete, därefter vikariat',
        en: 'Swedish Board of Agriculture, AI lab | Jönköping (hybrid) | Internship/degree project, then fixed-term position',
      },
      bullets: [
        { sv: 'Designade och byggde ett nytt gränssnitt för Jordbruksverkets interna AI-assistent Ragnar. Svaren blev lättare att förstå och tjänsten enklare att navigera.', en: 'Designed and built a new interface for Ragnar, the Swedish Board of Agriculture’s internal AI assistant. The answers became easier to understand and the service easier to navigate.' },
        { sv: 'Analyserade tillgängligheten enligt WCAG, tog fram en åtgärdsplan och åtgärdade bristerna själv.', en: 'Audited accessibility against WCAG, drew up an action plan and fixed the issues myself.' },
        { sv: 'Granskade gränssnittet utifrån användbarhetsprinciper och arbetade med UX för AI, så att användare förstår vad assistenten kan och inte kan.', en: 'Reviewed the interface against usability principles and worked with UX for AI, so that users understand what the assistant can and cannot do.' },
        { sv: 'Byggde återanvändbara komponenter, bland annat en diff-canvas mellan versioner, ett promptbibliotek och en promptbyggare, och visualiserade data via API:er.', en: 'Built reusable components, including a diff canvas for comparing versions, a prompt library and a prompt builder, and visualised data via APIs.' },
        { sv: 'Utformade gränssnittet för en generativ AI-lösning för rådgivningsbrev till lantbrukare: ett komplext flöde från fältkontroller blev en lättförståelig dashboard.', en: 'Designed the interface for a generative AI solution for advisory letters to farmers: a complex flow from field inspections became an easy-to-understand dashboard.' },
        { sv: 'Kravställde frontendens behov mot backend i ett agilt, tvärfunktionellt team.', en: 'Specified the frontend’s requirements for the backend in an agile, cross-functional team.' },
        { sv: 'Handledde praktikanter, fördelade uppgifter och bidrog till en öppen källkodsversion av AI-assistenten.', en: 'Supervised interns, delegated tasks and contributed to an open-source version of the AI assistant.' },
      ],
    },
    {
      title: { sv: 'Lokalvårdare', en: 'Cleaner' },
      date: { sv: 'okt 2023 – sep 2025', en: 'Oct 2023 – Sep 2025' },
      where: { sv: 'Skansen | Stockholm', en: 'Skansen | Stockholm' },
      bullets: [{ sv: 'Självständigt och noggrant arbete i publik miljö, parallellt med studier.', en: 'Independent and thorough work in a public setting, alongside my studies.' }],
    },
    {
      title: { sv: 'Vårdbiträde', en: 'Care assistant' },
      date: { sv: 'apr 2024 – aug 2024', en: 'Apr 2024 – Aug 2024' },
      where: { sv: 'Strängnäs kommun | Mariefred', en: 'Strängnäs Municipality | Mariefred' },
      bullets: [{ sv: 'Gav omsorg och stöd i vardagen, med fokus på trygghet, lyhördhet och att se varje persons behov.', en: 'Provided care and everyday support, focusing on a sense of security, attentiveness and each person’s individual needs.' }],
    },
    {
      title: { sv: 'Hästskötare', en: 'Horse handler' },
      date: { sv: 'apr 2023 – okt 2023', en: 'Apr 2023 – Oct 2023' },
      where: { sv: 'Svenska sportkörningslandslaget | Europa', en: 'Swedish carriage driving team | Europe' },
      bullets: [{ sv: 'Hästskötare åt landslagskusken på internationella tävlingar och VM 2023. Har även tävlat själv i sportkörning.', en: 'Horse handler for the national team driver at international competitions and the 2023 World Championships. Has also competed in carriage driving.' }],
    },
  ] as Job[],
  earlier: [
    { title: { sv: 'Hästskötare', en: 'Horse handler' }, org: { sv: 'Hovstallet, Häståkeriet, Ekerö ridskola m.fl.', en: 'The Royal Stables, Häståkeriet, Ekerö Riding School and others' }, date: { sv: '2020 – 2023', en: '2020 – 2023' } },
  ] as Line[],
  project: {
    name: { sv: 'Examensarbete: AI för alla', en: 'Degree project: AI for everyone' },
    text: {
      sv: 'Gjorde Jordbruksverkets AI-assistent begriplig och trygg för medarbetare utan teknisk bakgrund, via expertgranskning och iterativ utveckling i React och TypeScript.',
      en: 'Made the Swedish Board of Agriculture’s AI assistant easy to understand and safe to use for employees without a technical background, through expert review and iterative development in React and TypeScript.',
    },
    bullets: [
      { sv: 'Tokenbar i realtid, inkognitoläge och integrerad canvas för AI-svar.', en: 'Real-time token bar, incognito mode and an integrated canvas for AI answers.' },
      { sv: 'Samlat bibliotek med promptbyggare för promptkedjor och agentvy med tydliga roller.', en: 'A unified library with a prompt builder for prompt chains, and an agent view with clear roles.' },
      { sv: 'Tangentbordsnavigering, fokushantering och skärmläsarstöd, samt omstrukturerad kodbas.', en: 'Keyboard navigation, focus management and screen reader support, plus a restructured codebase.' },
    ],
  },
  education: [
    { title: { sv: 'DevSecOps med säkerhetsinriktning', en: 'DevSecOps with a security focus' }, org: { sv: 'NBI/Handelsakademin, halvfart', en: 'NBI/Handelsakademin, part-time' }, date: { sv: 'nov 2026 – maj 2027', en: 'Nov 2026 – May 2027' } },
    {
      title: { sv: 'UX/UI-designer med frontendkompetens, YH-examen (420 YH-poäng)', en: 'UX/UI designer with frontend skills, Higher Vocational Education diploma (420 credits)' },
      org: { sv: 'Chas Academy', en: 'Chas Academy' },
      date: { sv: 'sep 2024 – jun 2026', en: 'Sep 2024 – Jun 2026' },
      bullets: [
        { sv: 'Specialisering inom digital tillgänglighet och WCAG.', en: 'Specialisation in digital accessibility and WCAG.' },
        { sv: 'Kurser: UI-design och grafisk formgivning, frontendprogrammering, React, interaktionsdesign (grund och fördjupning), IT Tech and Operations.', en: 'Courses: UI and graphic design, frontend programming, React, interaction design (introductory and advanced), IT Tech and Operations.' },
        { sv: 'LIA och examensarbete på Jordbruksverkets AI-labb.', en: 'Internship and degree project at the Swedish Board of Agriculture’s AI lab.' },
      ],
    },
    {
      title: { sv: 'Inkluderande design och digital tillgänglighet', en: 'Inclusive design and digital accessibility' },
      org: { sv: 'Axess Lab', en: 'Axess Lab' },
      date: { sv: 'okt 2025', en: 'Oct 2025' },
      bullets: [{ sv: 'WCAG och lagkrav, tillgänglighetstester och tekniska hjälpmedel som skärmläsare och förstoring.', en: 'WCAG and legal requirements, accessibility testing and assistive technologies such as screen readers and magnification.' }],
    },
    { title: { sv: 'Folkhögskolestudier', en: 'Folk high school studies' }, org: { sv: 'Södra Stockholms folkhögskola', en: 'Södra Stockholms folkhögskola' }, date: { sv: 'aug 2023 – maj 2024', en: 'Aug 2023 – May 2024' } },
    { title: { sv: 'Gymnasieutbildning, inriktning häst', en: 'Upper secondary education, equine programme' }, org: { sv: 'Bollerups naturbruksgymnasium', en: 'Bollerups naturbruksgymnasium' }, date: { sv: 'aug 2021 – jun 2023', en: 'Aug 2021 – Jun 2023' } },
    { title: { sv: 'Gymnasieutbildning, hästskötare', en: 'Upper secondary education, horse care programme' }, org: { sv: 'Realgymnasiet', en: 'Realgymnasiet' }, date: { sv: 'aug 2020 – jun 2021', en: 'Aug 2020 – Jun 2021' } },
  ] as Line[],
  skills: [
    { label: { sv: 'UX och design', en: 'UX and design' }, text: { sv: 'UX-research, användarbehov, användbarhetstester, interaktionsdesign, wireframing, prototyper, designsystem, UI- och visuell design', en: 'UX research, user needs, usability testing, interaction design, wireframing, prototyping, design systems, UI and visual design' } },
    { label: { sv: 'Tillgänglighet', en: 'Accessibility' }, text: { sv: 'WCAG, inkluderande design, tillgänglighetsgranskning, skärmläsartester, DOS-lagen', en: 'WCAG, inclusive design, accessibility audits, screen reader testing, the DOS Act (Swedish digital accessibility law)' } },
    { label: { sv: 'Frontend', en: 'Frontend' }, text: { sv: 'HTML, CSS, JavaScript, TypeScript, React, React Native, Tailwind, Vite, Node.js, Python (grundläggande), responsiv design, API-integration', en: 'HTML, CSS, JavaScript, TypeScript, React, React Native, Tailwind, Vite, Node.js, Python (basic), responsive design, API integration' } },
    { label: { sv: 'Verktyg och AI', en: 'Tools and AI' }, text: { sv: 'Figma, Figma Make, VS Code, Git, GitLab, GitHub, Copilot, Claude Code, ChatGPT', en: 'Figma, Figma Make, VS Code, Git, GitLab, GitHub, Copilot, Claude Code, ChatGPT' } },
    { label: { sv: 'Arbetssätt', en: 'Ways of working' }, text: { sv: 'Agilt arbete, kravställning, dokumentation, tvärfunktionellt samarbete, handledning', en: 'Agile methods, requirements specification, documentation, cross-functional collaboration, supervision' } },
  ],
  other: [
    { label: { sv: 'Språk', en: 'Languages' }, text: { sv: 'Svenska (modersmål), engelska (goda kunskaper)', en: 'Swedish (native), English (proficient)' } },
    { label: { sv: 'Engagemang', en: 'Volunteering' }, text: { sv: 'Styrelseledamot i sommarstugeförening med ansvar för föreningens webbplats. Ledare i Scouterna och Mariefreds Ridklubbs ungdomssektion.', en: 'Board member of a summer cottage association, responsible for its website. Leader in the Scouts and in Mariefred Riding Club’s youth section.' } },
    { label: { sv: 'Övrigt', en: 'Other' }, text: { sv: 'B-körkort, jordbrukstraktor och terränghjuling (förarbevis), tävlingsinriktad inom hästsport', en: 'Driving licence (B), agricultural tractor and ATV (operator’s certificate), competes in equestrian sport' } },
  ],
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const font = (name: string) => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource-variable/inter/files/${name}`).toString('base64')}`
// Rubrikerna i Mys CV är satta i Space Grotesk. Finns typsnittet installerat
// (npm i -D @fontsource/space-grotesk) bäddas det in, annars används Inter.
const groteskDir = 'node_modules/@fontsource/space-grotesk/files'
const grotesk = existsSync(groteskDir)
  ? [500, 700]
      .flatMap((w) =>
        ['latin', 'latin-ext'].map(
          (set) =>
            `@font-face { font-family: 'Space Grotesk'; src: url(data:font/woff2;base64,${readFileSync(`${groteskDir}/space-grotesk-${set}-${w}-normal.woff2`).toString('base64')}) format('woff2'); font-weight: ${w};${set === 'latin-ext' ? ' unicode-range: U+0100-024F;' : ''} }`,
        ),
      )
      .join('\n  ')
  : ''

function html(lang: Lang) {
  const t = (x: T) => esc(x[lang])
  const L = (sv: string, en: string) => esc(lang === 'sv' ? sv : en)
  const bullets = (list?: T[]) => (list?.length ? `<ul class="bullets">${list.map((b) => `<li>${t(b)}</li>`).join('')}</ul>` : '')
  const line = (e: Line) => `
    <li class="entry">
      <div class="entry-head"><h3>${t(e.title)} <span class="org">– ${t(e.org)}</span></h3><span class="date">${t(e.date)}</span></div>
      ${bullets(e.bullets)}
    </li>`
  const labelled = (rows: { label: T; text: T }[]) => rows.map((r) => `<li><strong>${t(r.label)}:</strong> ${t(r.text)}</li>`).join('')

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>My Brindesjö – CV</title>
<style>
  @font-face { font-family: Inter; src: url(${font('inter-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: Inter; src: url(${font('inter-latin-ext-wght-normal.woff2')}) format('woff2'); font-weight: 100 900; unicode-range: U+0100-024F; }
  ${grotesk}
  /* Samma uttryck som Mys eget CV: grönt band upptill, rubriker i versaler med grön linje */
  @page { size: A4; margin: 0 0 14mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 10pt/1.5 Inter, system-ui, sans-serif; color: #1a1a19; }
  h1, h2, .page-head strong { font-family: 'Space Grotesk', Inter, system-ui, sans-serif; }
  a { color: inherit; }
  /* Engelskan är längre: något tätare, så att den också ryms på två sidor */
  html[lang='en'] main { font-size: 9.6pt; line-height: 1.45; }
  header { min-height: 56mm; margin: 0 0 16pt; padding: 13mm 17mm 10mm; background: ${GREEN}; color: #fff; }
  main { padding-inline: 17mm; }
  /* Sida 2 börjar som i originalet: Arbetslivserfarenhet (forts.) */
  .page-2 { break-before: page; }
  /* Sidhuvud på sida 2, som i originalet: grön kant upptill, namn och mejl */
  .page-head { display: flex; justify-content: space-between; align-items: baseline; margin: 0 -17mm 10pt; padding: 7mm 17mm 0; border-top: 2.5mm solid ${GREEN}; }
  .page-head strong { font-size: 16pt; font-weight: 700; color: ${GREEN}; }
  .page-2 h2:first-of-type { margin-top: 0; }
  h1 { margin: 0; font-size: 36pt; font-weight: 700; line-height: 1.05; letter-spacing: -0.01em; }
  .role { margin: 4pt 0 12pt; font-size: 12.5pt; font-weight: 500; letter-spacing: -0.005em; }
  .contact { display: flex; flex-wrap: wrap; gap: 3pt 0; margin: 0; padding: 0; list-style: none; font-size: 10pt; }
  /* Avgränsare som i originalet, dold för skärmläsare */
  .contact li + li::before { content: '|' / ''; margin: 0 4pt; }
  .contact a { text-decoration: none; }
  h2 { margin: 11pt 0 5pt; padding-bottom: 3pt; border-bottom: 1.25pt solid ${GREEN}; font-size: 11pt; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: ${GREEN}; break-after: avoid; }
  h3 { margin: 0; font-size: 1em; }
  p { margin: 0 0 6pt; }
  ul.list { margin: 0; padding: 0; list-style: none; }
  .entry { margin-bottom: 6pt; break-inside: avoid; }
  .entry-head { display: flex; justify-content: space-between; gap: 12pt; align-items: baseline; }
  .date { flex: none; color: #5f5f5b; }
  .org, .where { color: #5f5f5b; font-weight: 600; }
  .where { margin: 1pt 0 2pt; }
  .bullets { margin: 3pt 0 0; padding-left: 14pt; list-style: disc; }
  .bullets li { margin-bottom: 1.5pt; }
  .rows li { margin-bottom: 2pt; }
</style>
</head>
<body>
<header>
  <h1>My Brindesjö</h1>
  <p class="role">${t(cv.title)}</p>
  <ul class="contact" aria-label="${L('Kontakt', 'Contact')}">
    ${contact.map((c) => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}
  </ul>
</header>

<main>
<section>
  <h2>${L('Profil', 'Profile')}</h2>
  ${cv.profile.map((p) => `<p>${t(p)}</p>`).join('')}
</section>

<section>
  <h2>${L('Arbetslivserfarenhet', 'Work experience')}</h2>
  <ul class="list">
    ${cv.work.map((j) => `
    <li class="entry">
      <div class="entry-head"><h3>${t(j.title)}</h3><span class="date">${t(j.date)}</span></div>
      <p class="where">${t(j.where)}</p>
      ${bullets(j.bullets)}
    </li>`).join('')}
  </ul>
</section>

<section class="page-2">
  <div class="page-head" aria-hidden="true"><strong>My Brindesjö</strong><span>${EMAIL}</span></div>
  <h2>${L('Arbetslivserfarenhet (forts.)', 'Work experience (cont.)')}</h2>
  <ul class="list">${cv.earlier.map(line).join('')}</ul>
</section>

<section>
  <h2>${L('Utvalda projekt', 'Selected projects')}</h2>
  <p><strong>${t(cv.project.name)}</strong> – ${t(cv.project.text)}</p>
  ${bullets(cv.project.bullets)}
</section>

<section>
  <h2>${L('Utbildning', 'Education')}</h2>
  <ul class="list">${cv.education.map(line).join('')}</ul>
</section>

<section>
  <h2>${L('Kompetenser', 'Skills')}</h2>
  <ul class="list rows">${labelled(cv.skills)}</ul>
</section>

<section>
  <h2>${L('Språk, engagemang och övrigt', 'Languages, volunteering and more')}</h2>
  <ul class="list rows">${labelled(cv.other)}</ul>
</section>

<section>
  <h2>${L('Referenser', 'References')}</h2>
  <p>${L('Lämnas på begäran.', 'Available on request.')}</p>
</section>
</main>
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
  const [pageWord, of] = lang === 'sv' ? ['Sida', 'av'] : ['Page', 'of']
  // tagged: struktur (rubriker, listor, länkar) för skärmläsare; outline: bokmärken från rubrikerna.
  // Sidhuvudet på sida 2 ligger i själva sidan (.page-head), eftersom sidbrytningen är fast.
  await page.pdf({
    path, format: 'A4', printBackground: true, tagged: true, outline: true, preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `<div style="width:100%;padding:0 17mm;font:8.5pt Inter,system-ui,sans-serif;color:#5f5f5b;text-align:right">${pageWord} <span class="pageNumber"></span> ${of} <span class="totalPages"></span></div>`,
  })
  sizes[lang] = Math.round(statSync(path).size / 1000)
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
