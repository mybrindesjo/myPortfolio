import type { ReactNode } from 'react'
import type { MatchResult } from '../../types.ts'
import ProfileView from './Profile.tsx'
import Case from './Case.tsx'
import Principles from './Principles.tsx'
import Projects from './Projects.tsx'
import Experience from './Experience.tsx'
import Skills from './Skills.tsx'
import Story from './Story.tsx'
import Contact from './Contact.tsx'
import Match from '../../features/match/Match.tsx'
import MatchIntro from '../../features/match/MatchIntro.tsx'
import XRayIntro from '../../features/xray/XRayIntro.tsx'

// Innehåll under assistentens svar, formaterat som ett klassiskt AI-svar:
// rubriker, listor, tabeller, citat och "bilagor".
export default function View({ name, data }: { name: string; data?: MatchResult }) {
  const V = views[name]
  return V ? <div className="view prose"><V data={data} /></div> : null
}

const views: Record<string, (props: { data?: MatchResult }) => ReactNode> = {
  match: Match,
  matchIntro: MatchIntro,
  xray: XRayIntro,
  profile: ProfileView,
  case: Case,
  principles: Principles,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  story: Story,
  contact: Contact,
}
