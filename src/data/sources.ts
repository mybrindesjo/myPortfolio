import type { Source } from '../types.ts'

// Källor till assistentens svar. Varje förskrivet svar bygger på något konkret –
// att visa var svaret kommer ifrån gör AI:n mer begriplig och lättare att lita på.
// "to" styr vad som händer vid klick: ett ämne, ett projekt eller en extern länk.

export const sources: Record<string, Source> = {
  cv: {
    label: { sv: 'CV', en: 'CV' },
    detail: { sv: 'Arbetsliv, utbildning och kompetenser', en: 'Work, education and skills' },
    to: { topic: 'experience' },
  },
  thesis: {
    label: { sv: 'Examensarbete: AI för alla', en: 'Degree project: AI for everyone' },
    detail: { sv: 'YH-examensarbete 2026 om AI-assistenten Ragnar', en: 'Higher vocational degree project 2026 on the AI assistant Ragnar' },
    to: { topic: 'ragnar' },
  },
  story: {
    label: { sv: 'Min berättelse', en: 'My story' },
    detail: { sv: 'Från hästskötare till UX', en: 'From horse handler to UX' },
    to: { topic: 'background' },
  },
  linkedin: {
    label: { sv: 'LinkedIn', en: 'LinkedIn' },
    detail: { sv: 'Profil på LinkedIn', en: 'LinkedIn profile' },
    to: { href: 'https://www.linkedin.com/in/mybrindesjo/' },
  },
  github: {
    label: { sv: 'GitHub', en: 'GitHub' },
    detail: { sv: 'Kod och projekt', en: 'Code and projects' },
    to: { href: 'https://github.com/mybrindesjo' },
  },
  site: {
    label: { sv: 'Den här sidans kod', en: 'This site’s code' },
    detail: { sv: 'React, Vite och automatiska tillgänglighetstester', en: 'React, Vite and automated accessibility tests' },
    to: { href: 'https://github.com/mybrindesjo/myPortfolio' },
  },
  ad: {
    label: { sv: 'Din jobbannons', en: 'Your job ad' },
    detail: { sv: 'Analyserad lokalt i webbläsaren', en: 'Analysed locally in your browser' },
  },
}

// Vilka källor varje svar bygger på
export const topicSources: Record<string, string[]> = {
  who: ['cv', 'thesis', 'linkedin'],
  ragnar: ['thesis', 'cv'],
  principles: ['thesis', 'cv', 'site'],
  projects: ['github', 'cv'],
  experience: ['cv', 'linkedin'],
  skills: ['cv', 'github', 'site'],
  background: ['story', 'cv'],
  uxai: ['thesis', 'site'],
  contact: ['linkedin', 'github'],
  match: ['cv'],
  'match-result': ['ad', 'cv', 'thesis'],
  xray: ['site'],
  'about-bot': ['site'],
}
