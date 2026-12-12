// Gemensamma typer för portfolion (#177)

export type Lang = 'sv' | 'en'

// Tvåspråkig text. En ensam sträng (t.ex. 'React') är samma på båda språken.
export type Bilingual = { sv: string; en: string }
export type Text = string | Bilingual

// Översättningsfunktionen: t({ sv, en }) eller t('svensk', 'english')
export type Translate = (sv: Text, en?: string) => string

// En bild: sökväg i public/img, eller med egen alt-text
export type Image = string | { src: string; alt?: Text }

// Ett svar från assistenten: text, en "vy" under svaret, bilder och följdfrågor
export type Reply = {
  id?: string
  answer?: Bilingual
  view?: string
  images?: Image[]
  followUps?: string[]
}

// Ett ämne som besökaren kan fråga om (src/data/assistant.ts)
export type Topic = Reply & {
  id: string
  icon: string
  question: Bilingual
  keywords: string[]
  answer: Bilingual
  followUps: string[]
}

// Matchning mot en jobbannons (src/features/match/match.ts)
export type EvidenceTarget = { project: string; topic?: undefined } | { topic: string; project?: undefined }
export type Competence = {
  id: string
  label: Bilingual
  keywords: string[]
  evidence: Bilingual
  link: EvidenceTarget
  partial?: boolean
}
export type MatchResult = { found: Competence[]; missing: string[]; senior: boolean; answer: Bilingual }

// Chatten
export type Mode = 'pro' | 'mini'
export type ChatFile = { name: string; size: number }
export type MessageStatus = 'thinking' | 'streaming' | 'done'
export type Message = {
  id: number
  question: string
  files: ChatFile[]
  mode: Mode
  agent: string
  status: MessageStatus
  count: number
  at: number
  topic?: Reply | null
  match?: MatchResult
  answer?: Bilingual
}
export type Chat = { id: string; title: string; at: number; messages: Message[] }

// Projekten (src/data/projects.ts)
export type Color = { hex: string; name: Bilingual }
export type ColorGroup = { name: Bilingual; colors: Color[] }
export type ProjectLink = { label: Bilingual; href: string }
export type PreviewInfo = {
  type: 'figma' | 'site'
  url: string
  mobileUrl?: string
  mode?: 'desktop' | 'mobile'
  label: Bilingual
}
export type Section = {
  title: Bilingual
  text: Bilingual[]
  images?: string[]
  links?: ProjectLink[]
  palette?: ColorGroup[]
  preview?: PreviewInfo
  demos?: ('tokens' | 'incognito' | 'prompt')[] // återskapanden från Ragnar (#172)
}
export type Project = {
  slug: string
  name: Text
  logo?: string
  icon?: string
  color?: string
  type: Bilingual
  context?: Bilingual
  earlier?: boolean // visas under Tidigare projekt (#170)
  summary: Bilingual
  intro: Bilingual
  tools: Text[]
  sections: Section[]
}

// Arbetsliv och utbildning (src/data/profile.ts)
export type Entry = {
  name: Text
  role: Bilingual
  date: Bilingual
  logo?: string
  initials?: string
  details?: Bilingual
}

// Agenter (src/data/agents.ts)
export type Agent = {
  id: string
  icon: string
  name: Bilingual
  desc: Bilingual
  tags: Text[]
  intro: Bilingual
  short?: Bilingual
  starters: string[]
  lens: Record<string, Bilingual>
}

// Källor (src/data/sources.ts)
export type Source = {
  label: Bilingual
  detail: Bilingual
  to?: { topic: string } | { project: string } | { href: string }
}
