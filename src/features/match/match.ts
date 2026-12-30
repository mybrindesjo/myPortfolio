import type { Bilingual, Competence, MatchResult, Translate } from '../../types.ts'

// Matchning mot en jobbannons. Allt körs lokalt i webbläsaren:
// annonsen jämförs med nyckelord för Mys kompetenser – inget skickas eller sparas.
// Bevisen bygger bara på det som står i hennes CV och case.

const competences: Competence[] = [
  {
    id: 'ux',
    label: { sv: 'UX och användarbehov', en: 'UX and user needs' },
    keywords: ['ux', 'user experience', 'användarupplevelse', 'användarcentr', 'user-cent', 'user cent', 'användarbehov', 'user needs', 'user research', 'användarresearch', 'användbarhet', 'usability', 'användartest', 'user test'],
    evidence: { sv: 'Expertgranskning av Ragnar och användartester i BuildBoard.', en: 'Expert review of Ragnar and usability testing in BuildBoard.' },
    link: { project: 'buildboard' },
  },
  {
    id: 'ui',
    label: { sv: 'UI, interaktionsdesign och prototyper', en: 'UI, interaction design and prototyping' },
    keywords: ['ui', 'gränssnitt', 'interface', 'interaktionsdesign', 'interaction design', 'visuell design', 'visual design', 'wirefram', 'prototyp', 'prototyping'],
    evidence: { sv: 'Wireframes, prototyper och visuell design för Stalltid och BuildBoard.', en: 'Wireframes, prototypes and visual design for Stalltid and BuildBoard.' },
    link: { project: 'stalltid' },
  },
  {
    id: 'figma',
    label: { sv: 'Figma', en: 'Figma' },
    keywords: ['figma'],
    evidence: { sv: 'Figma i alla designprojekt, även Figma Make. Jag designade Ragnars nya gränssnitt i Figma.', en: 'Figma in every design project, including Figma Make. I designed Ragnar’s new interface in Figma.' },
    link: { project: 'stalltid' },
  },
  {
    id: 'designsystem',
    label: { sv: 'Designsystem', en: 'Design systems' },
    keywords: ['designsystem', 'design system', 'komponentbibliotek', 'component librar'],
    evidence: { sv: 'Designsystem finns bland mina kompetenser. Jag gav Ragnar en enhetlig komponentstruktur.', en: 'Design systems are among my skills. I gave Ragnar a consistent component structure.' },
    link: { topic: 'skills' },
  },
  {
    id: 'a11y',
    label: { sv: 'Tillgänglighet (WCAG)', en: 'Accessibility (WCAG)' },
    keywords: ['wcag', 'tillgänglig', 'accessib', 'a11y', 'dos-lag', 'skärmläsar', 'screen reader', 'inkluder', 'inclusive', 'universell utformning'],
    evidence: { sv: 'WCAG-granskning och åtgärdsplan för Ragnar, plus tangentbords- och skärmläsarstöd.', en: 'WCAG audit and action plan for Ragnar, plus keyboard and screen reader support.' },
    link: { topic: 'principles' },
  },
  {
    id: 'ai',
    label: { sv: 'AI och UX för AI', en: 'AI and UX for AI' },
    keywords: ['ai', 'artificiell intelligens', 'artificial intelligence', 'llm', 'språkmodell', 'language model', 'genai', 'generativ', 'generative', 'prompt', 'chatbot', 'maskininlärning', 'machine learning'],
    evidence: { sv: 'Frontend för AI-assistenten Ragnar på Jordbruksverkets AI-labb.', en: 'Frontend for the AI assistant Ragnar at the Swedish Board of Agriculture’s AI lab.' },
    link: { topic: 'ragnar' },
  },
  {
    id: 'react',
    label: { sv: 'React', en: 'React' },
    keywords: ['react'],
    evidence: { sv: 'Ragnar är byggt i React, liksom Todo App och den här portfolion.', en: 'Ragnar is built in React, as are Todo App and this portfolio.' },
    link: { topic: 'ragnar' },
  },
  {
    id: 'ts',
    label: { sv: 'TypeScript', en: 'TypeScript' },
    keywords: ['typescript', 'ts'],
    evidence: { sv: 'Ragnars frontend är skriven i TypeScript.', en: 'Ragnar’s frontend is written in TypeScript.' },
    link: { topic: 'ragnar' },
  },
  {
    id: 'web',
    label: { sv: 'HTML, CSS och JavaScript', en: 'HTML, CSS and JavaScript' },
    keywords: ['html', 'css', 'javascript', 'js', 'frontend', 'front-end', 'webbutveckl', 'web develop'],
    evidence: { sv: 'Grunden i alla mina utvecklingsprojekt, från min första portfolio till Ragnar.', en: 'The foundation of all my development projects, from my first portfolio to Ragnar.' },
    link: { project: 'first-portfolio' },
  },
  {
    id: 'responsive',
    label: { sv: 'Responsiv design', en: 'Responsive design' },
    keywords: ['responsiv', 'responsive', 'mobile first', 'mobil först'],
    evidence: { sv: 'Responsiva gränssnitt i alla webbprojekt.', en: 'Responsive interfaces in every web project.' },
    link: { project: 'first-portfolio' },
  },
  {
    id: 'tailwind',
    label: { sv: 'Tailwind', en: 'Tailwind' },
    keywords: ['tailwind'],
    evidence: { sv: 'Tailwind finns bland mina frontendkompetenser.', en: 'Tailwind is among my frontend skills.' },
    link: { topic: 'skills' },
  },
  {
    id: 'reactnative',
    label: { sv: 'React Native', en: 'React Native' },
    keywords: ['react native'],
    evidence: { sv: 'React Native finns bland mina frontendkompetenser.', en: 'React Native is among my frontend skills.' },
    link: { topic: 'skills' },
  },
  {
    id: 'node',
    label: { sv: 'Node.js', en: 'Node.js' },
    keywords: ['node.js', 'nodejs', 'node'],
    evidence: { sv: 'Node.js finns bland mina kompetenser.', en: 'Node.js is among my skills.' },
    link: { topic: 'skills' },
  },
  {
    id: 'api',
    label: { sv: 'API-integration', en: 'API integration' },
    keywords: ['api', 'rest-api', 'rest api', 'restful', 'graphql'],
    evidence: { sv: 'API-integration finns bland mina kompetenser och i Ragnar-caset.', en: 'API integration is among my skills and part of the Ragnar case.' },
    link: { topic: 'ragnar' },
  },
  {
    id: 'git',
    label: { sv: 'Git och versionshantering', en: 'Git and version control' },
    keywords: ['git', 'github', 'gitlab', 'versionshanter', 'version control'],
    evidence: { sv: 'Git, GitHub och GitLab i det dagliga arbetet.', en: 'Git, GitHub and GitLab in daily work.' },
    link: { topic: 'skills' },
  },
  {
    id: 'agile',
    label: { sv: 'Agilt arbete', en: 'Agile' },
    keywords: ['agil', 'agile', 'scrum', 'kanban', 'sprint'],
    evidence: { sv: 'Agilt, iterativt arbete i Jordbruksverkets AI-labb.', en: 'Agile, iterative work in the Swedish Board of Agriculture’s AI lab.' },
    link: { topic: 'experience' },
  },
  {
    id: 'collab',
    label: { sv: 'Samarbete och kommunikation', en: 'Collaboration and communication' },
    keywords: ['samarbet', 'collaborat', 'tvärfunktion', 'cross-functional', 'kommunikat', 'communicat', 'stakeholder', 'intressent'],
    evidence: { sv: 'Tvärfunktionellt samarbete och handledning – och erfarenhet från landslagsmiljö.', en: 'Cross-functional teamwork and mentoring – and experience from a national team environment.' },
    link: { topic: 'background' },
  },
  {
    id: 'public',
    label: { sv: 'Offentlig sektor', en: 'Public sector' },
    keywords: ['offentlig', 'myndighet', 'public sector', 'government', 'kommunal', 'kommunen', 'kommuner', 'regionen', 'region '],
    evidence: { sv: 'Jag har arbetat på en statlig myndighet, Jordbruksverket.', en: 'I have worked at a government agency, the Swedish Board of Agriculture.' },
    link: { topic: 'experience' },
  },
  {
    id: 'docs',
    label: { sv: 'Kravställning och dokumentation', en: 'Requirements and documentation' },
    keywords: ['kravställ', 'requirements gathering', 'requirement analysis', 'dokumentation', 'documentation'],
    evidence: { sv: 'Kravställning och dokumentation, t.ex. WCAG-åtgärdsplanen för Ragnar.', en: 'Requirements and documentation, e.g. the WCAG action plan for Ragnar.' },
    link: { topic: 'principles' },
  },
  {
    id: 'security',
    partial: true,
    label: { sv: 'DevOps och säkerhet', en: 'DevOps and security' },
    keywords: ['devsecops', 'devops', 'ci/cd', 'säkerhet', 'security'],
    evidence: { sv: 'Jag läser DevSecOps med säkerhetsinriktning på halvfart.', en: 'I’m studying DevSecOps with a security focus part-time.' },
    link: { topic: 'experience' },
  },
  {
    id: 'python',
    partial: true,
    label: { sv: 'Python', en: 'Python' },
    keywords: ['python'],
    evidence: { sv: 'Grundläggande kunskaper i Python.', en: 'Basic knowledge of Python.' },
    link: { topic: 'skills' },
  },
  {
    id: 'lang',
    label: { sv: 'Svenska och engelska', en: 'Swedish and English' },
    keywords: ['svenska', 'swedish', 'engelska', 'english'],
    evidence: { sv: 'Svenska som modersmål, goda kunskaper i engelska.', en: 'Native Swedish, proficient English.' },
    link: { topic: 'skills' },
  },
]

// Vanliga krav som inte nämns i Mys CV – visas ärligt som luckor
const gaps = ['Angular', 'Vue', 'Svelte', 'Java', 'C#', '.NET', 'PHP', 'Kotlin', 'Swift', 'Flutter', 'AWS', 'Azure', 'Kubernetes', 'Adobe XD', 'Sketch']

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Korta ord (ui, ai, ts, js) måste vara hela ord, längre får vara början på ett ord
const hit = (text: string, kw: string) => {
  const tail = kw.length <= 3 || /[^\p{L}]$/u.test(kw) ? '(?![\\p{L}\\p{N}])' : ''
  return new RegExp(`(^|[^\\p{L}\\p{N}])${esc(kw)}${tail}`, 'iu').test(text)
}

const signals = ['vi söker', 'du är', 'du har', 'meriterande', 'kvalifikation', 'arbetsuppgifter', 'tjänsten', 'we are looking', 'you have', 'you are', 'requirements', 'qualifications', 'responsibilities', 'nice to have', 'the role']

export function analyzeJobAd(text: string): MatchResult {
  const found = competences.filter((c) => c.keywords.some((k) => hit(text, k)))
  const missing = gaps.filter((g) => hit(text, g.toLowerCase()))
  const senior = /senior|\b([3-9]|1\d)\+?\s*(års|år |years)/i.test(text)
  const full = found.filter((c) => !c.partial).length
  const partial = found.filter((c) => c.partial).length
  const total = found.length + missing.length

  const answer = {
    sv: found.length
      ? `Jag hittade ${total} ${total === 1 ? 'kompetens' : 'kompetenser'} i annonsen. Jag har erfarenhet av ${full} av dem${partial ? ` och delvis av ${partial}` : ''}.${missing.length ? ` ${missing.length} av dem nämns inte i mitt CV.` : ''} Här är genomgången – jämförelsen görs i din webbläsare och inget skickas eller sparas.`
      : 'Jag hittade inga tydliga kompetenskrav i texten. Prova att klistra in hela annonsen, gärna med avsnitten om krav och meriter.',
    en: found.length
      ? `I found ${total} ${total === 1 ? 'skill' : 'skills'} in the job ad. I have experience of ${full} of them${partial ? ` and partial experience of ${partial}` : ''}.${missing.length ? ` My CV doesn’t mention ${missing.length} of them.` : ''} Here is the breakdown – the comparison runs in your browser and nothing is sent or stored.`
      : 'I couldn’t find any clear skill requirements in the text. Try pasting the whole job ad, including the requirements section.',
  }

  return { found, missing, senior, answer }
}

// Är texten en jobbannons? Lång text med typiska annonsord eller flera kompetenser.
export function isJobAd(text: string) {
  if (text.length < 160) return false
  const lower = text.toLowerCase()
  const signal = signals.some((s) => lower.includes(s))
  const count = competences.filter((c) => c.keywords.some((k) => hit(text, k))).length
  return signal ? count >= 2 : count >= 4
}

// Exempelannons för den som vill prova (påhittad)
export const sampleAd: Bilingual = {
  sv: 'UX/UI-designer till digitala tjänster i offentlig sektor. Vi söker dig som har erfarenhet av användarcentrerad design, prototyper i Figma och användartester. Du har goda kunskaper om tillgänglighet och WCAG samt erfarenhet av frontendutveckling i React och TypeScript. Meriterande är erfarenhet av AI-tjänster, designsystem, agilt arbete och Angular.',
  en: 'UX/UI designer for digital public sector services. We are looking for someone with experience of user-centred design, prototyping in Figma and usability testing. You have solid knowledge of accessibility and WCAG and experience of frontend development in React and TypeScript. Nice to have: experience of AI services, design systems, agile work and Angular.',
}

// Visas när annonsen verkar kräva flera års erfarenhet – i resultatet och i sammanfattningen
export const seniorNote: Bilingual = {
  sv: 'Annonsen verkar efterfråga flera års erfarenhet. Jag tog examen 2026 och arbetade som UX/UI-designer och frontendutvecklare från november 2025 till december 2026.',
  en: 'The ad seems to ask for several years of experience. I graduated in 2026 and worked as a UX/UI designer and frontend developer from November 2025 to December 2026.',
}

// Sammanfattning av matchningen som ren text, att kopiera och skicka vidare (#4).
// Byggs i webbläsaren av samma data som tabellen – inget lämnar sidan.
export type ContactInfo = { name: string; role: Bilingual; links: { label: Bilingual; value: string }[] }

export function matchSummary(data: MatchResult, t: Translate, contact: ContactInfo) {
  const full = data.found.filter((c) => !c.partial)
  const partial = data.found.filter((c) => c.partial)
  const total = data.found.length + data.missing.length
  const list = (items: Competence[]) => items.map((c) => `- ${t(c.label)}: ${t(c.evidence)}`)
  const lines = [
    t(`Matchning mot jobbannons – ${contact.name}, ${t(contact.role)}`, `Match against a job ad – ${contact.name}, ${t(contact.role)}`),
    '',
    t(`${full.length} av ${total} kompetenser matchar helt.`, `${full.length} of ${total} skills fully match.`),
  ]
  if (full.length) lines.push('', t('Matchar helt:', 'Full match:'), ...list(full))
  if (partial.length) lines.push('', t('Matchar delvis:', 'Partly matches:'), ...list(partial))
  if (data.missing.length) lines.push('', t('Nämns inte i mitt CV:', 'Not mentioned in my CV:'), ...data.missing.map((g) => `- ${g}`))
  if (data.senior) {
    lines.push('', t(seniorNote))
  }
  lines.push('', t('Kontakt:', 'Contact:'), ...contact.links.map(({ label, value }) => `${t(label)}: ${value}`))
  return lines.join('\n')
}
