import type { Bilingual, Entry, Text } from '../types.ts'

// Allt innehåll om mig. Texter skrivs som { sv, en }.

export const profile = {
  name: 'My Brindesjö',
  email: 'my.brindesjo@gmail.com',
  role: { sv: 'UX/UI-designer & frontendutvecklare', en: 'UX/UI designer & frontend developer' },
  tagline: {
    sv: 'Jag gillar när saker blir enkla – för alla.',
    en: 'I like it when things get simple – for everyone.',
  },
  intro: {
    sv: 'Jag designar och bygger digitala tjänster som alla kan använda. Jag är specialiserad på digital tillgänglighet (WCAG) och UX för AI och arbetar hela vägen från användarbehov och Figma till React och TypeScript.',
    en: 'I design and build digital services that everyone can use. I specialise in digital accessibility (WCAG) and UX for AI, and work all the way from user needs and Figma to React and TypeScript.',
  },
  now: {
    sv: 'Just nu bygger jag frontenden i AI-assistenten Ragnar på Jordbruksverkets AI-labb.',
    en: 'Right now I’m building the frontend of the AI assistant Ragnar at the Swedish Board of Agriculture’s AI lab.',
  },
}

export const stats = [
  { value: { sv: 'Hela Jordbruksverket', en: 'The whole Swedish Board of Agriculture' }, label: { sv: 'har tillgång till Ragnar', en: 'has access to Ragnar' } },
  // Jordbruksverkets egen siffra, ett halvår efter lanseringen (#195). Bara text, ingen logotyp (#157)
  { value: { sv: 'Över 100 000', en: 'Over 100,000' }, label: { sv: 'promptar har Ragnar besvarat sedan lanseringen i oktober 2025, enligt Jordbruksverket i april 2026', en: 'prompts answered by Ragnar since its launch in October 2025, according to the Swedish Board of Agriculture in April 2026' } },
  { value: 'WCAG', label: { sv: 'granskade, planerade och rättade jag själv', en: 'audited, planned and fixed by me' } },
  { value: { sv: '6 veckor', en: '6 weeks' }, label: { sv: 'examensarbete där jag gjorde Ragnar mer begriplig och trygg för medarbetare utan teknisk bakgrund', en: 'a degree project in which I made Ragnar more understandable and safe for employees without a technical background' } },
]

// Fun fact: personligt, utanför yrket (#167). VM 2023 flyttades hit från nyckeltalen
export const funFacts = [
  { sv: 'Jag har varit tävlande och hästskötare i svenska sportkörningslandslaget, bland annat på VM 2023.', en: 'I have been a competitor and horse handler with the Swedish carriage driving team, including at the 2023 World Championships.' },
]

// Sagt om mig (#216, #221): det som andra har sagt om mig, med deras samtycke, samlat i
// flytande text. Citattecknen sätts i Profile.tsx
export const saidAbout = {
  sv: 'My ser inte bara vad som behöver göras, utan ser också till att det blir gjort. Hon väntar inte på färdiga instruktioner, utan tar initiativ och driver arbetet framåt – självgående, utan att tappa förmågan att samarbeta. Hon har en ovanlig kombination av teknisk förståelse, känsla för design och ett genuint intresse för människan bakom tekniken, och hon nöjer sig inte med att designa en lösning – hon har kunskapen och drivkraften att bygga den också. Hon har en förmåga att göra det komplexa begripligt och det svåra användbart, och inte minst när det gäller tillgänglighet och användbarhet har hon ett särskilt öga för detaljer som andra lätt missar. Hon är nyfiken nog att ifrågasätta, modig nog att testa och målmedveten nog att slutföra. Ge henne ett problem, så kommer hon tillbaka med ett förslag på en lösning.',
  en: 'My doesn’t just see what needs to be done, but also makes sure it gets done. She doesn’t wait for ready-made instructions; she takes the initiative and drives the work forward – self-directed, without losing the ability to collaborate. She has an unusual combination of technical understanding, a feel for design and a genuine interest in the human behind the technology, and she isn’t content with designing a solution – she has the knowledge and drive to build it too. She has a way of making the complex understandable and the difficult usable, and not least when it comes to accessibility and usability, she has a particular eye for details that others can easily miss. She is curious enough to question, brave enough to try and determined enough to see things through. Give her a problem and she’ll come back with a suggested solution.',
}

export const principles = [
  {
    title: { sv: 'Tillgängligt först', en: 'Accessible first' },
    text: {
      sv: 'Tangentbord, fokus, skärmläsare och kontrast är inte extra – det är grunden. Jag granskar mot WCAG och rättar det jag hittar.',
      en: 'Keyboard, focus, screen readers and contrast are not extras – they are the foundation. I audit against WCAG and fix what I find.',
    },
  },
  {
    title: { sv: 'Sedan enkelt', en: 'Then simple' },
    text: {
      sv: 'Ett komplext flöde ska kännas självklart. Jag utgår från användarnas behov och skalar bort allt som inte hjälper dem.',
      en: 'A complex flow should feel obvious. I start from user needs and strip away everything that does not help them.',
    },
  },
  {
    title: { sv: 'Sedan effektivt', en: 'Then efficient' },
    text: {
      sv: 'Jag använder återanvändbara komponenter och AI-verktyg för snabba prototyper – men granskar alltid resultatet kritiskt.',
      en: 'I use reusable components and AI tools for fast prototypes – but always review the result critically.',
    },
  },
]

// Utvalt case från Jordbruksverket (text, inga skärmdumpar)
export const featured = {
  eyebrow: { sv: 'Utvalt case · Examensarbete & vikariat', en: 'Featured case · Degree project & position' },
  title: { sv: 'AI för alla', en: 'AI for everyone' },
  subtitle: {
    sv: 'Jag gjorde Jordbruksverkets AI-assistent Ragnar begriplig och trygg för medarbetare utan teknisk bakgrund.',
    en: 'I made the Swedish Board of Agriculture’s AI assistant Ragnar understandable and safe for employees without a technical background.',
  },
  steps: [
    { sv: 'Expertgranskning', en: 'Expert review' },
    { sv: 'Design i Figma', en: 'Design in Figma' },
    { sv: 'React + TypeScript', en: 'React + TypeScript' },
    { sv: 'WCAG-åtgärdsplan', en: 'WCAG action plan' },
  ],
  points: [
    {
      sv: 'Nytt gränssnitt där svaren blev lättare att förstå och tjänsten enklare att navigera.',
      en: 'A new interface where answers became easier to understand and the service easier to navigate.',
    },
    {
      sv: 'UX för AI: användare förstår vad assistenten kan – och inte kan.',
      en: 'UX for AI: users understand what the assistant can – and cannot – do.',
    },
    {
      sv: 'Tokenbar i realtid, Inkognito chatt och integrerad canvas med diff mellan versioner.',
      en: 'Real-time token bar, Incognito chat and an integrated canvas with diffs between versions.',
    },
    {
      sv: 'Promptbibliotek, promptbyggare för promptkedjor och agentvy med tydliga roller.',
      en: 'Prompt library, prompt builder for prompt chains and an agent view with clear roles.',
    },
    {
      sv: 'Tangentbordsnavigering, fokushantering och skärmläsarstöd – plus en omstrukturerad kodbas.',
      en: 'Keyboard navigation, focus management and screen reader support – plus a restructured codebase.',
    },
    {
      sv: 'Dashboard för en generativ AI-lösning som gör fältkontroller till begripliga rådgivningsbrev.',
      en: 'A dashboard for a generative AI solution that turns field inspections into clear advisory letters.',
    },
  ],
  // Från examensarbetet "AI för alla" (Chas Academy 2026)
  question: {
    sv: 'Hur kan gränssnittet i en intern AI-assistent göra AI begriplig, trygg och användbar för medarbetare utan teknisk bakgrund?',
    en: 'How can the interface of an internal AI assistant make AI understandable, safe and useful for employees without a technical background?',
  },
  insights: [
    {
      title: { sv: 'Visa och vägled – dölj inte', en: 'Show and guide – don’t hide' },
      text: { sv: 'Jag tog inte bort några funktioner. I stället gjorde jag det synligt vad assistenten gör, kan och inte kan.', en: 'I didn’t remove any features. Instead I made it visible what the assistant does, can and cannot do.' },
    },
    {
      title: { sv: 'Gör det osynliga synligt', en: 'Make the invisible visible' },
      text: { sv: 'Tokenbaren visar hur mycket av kontextfönstret samtalet använder – så att AI:n inte blir en svart låda.', en: 'The token bar shows how much of the context window a conversation uses – so the AI is not a black box.' },
    },
    {
      title: { sv: 'Tillgänglighet från början', en: 'Accessibility from the start' },
      text: { sv: 'Jag byggde tangentbordsnavigering, fokushantering och skärmläsarstöd som en egen återanvändbar modul.', en: 'I built keyboard navigation, focus management and screen reader support as a reusable module of its own.' },
    },
  ],
  // Designbeslut från examensarbetet (#2): problemet, det jag valde bort och varför
  reasoning: [
    {
      title: { sv: 'Ett samlat bibliotek', en: 'All tools in one library' },
      problem: { sv: 'Fem verktyg låg på olika ställen. Den som inte redan visste vad den letade efter tappade lätt överblicken.', en: 'Five tools were spread out in different places. Anyone who didn’t already know what they were looking for could easily lose their way.' },
      rejected: { sv: 'Att göra menyn kortare genom att ta bort verktyg.', en: 'Making the menu shorter by removing tools.' },
      why: { sv: 'Jag samlade verktygen i ett bibliotek. Målet var överblick, utan att någon förlorar en funktion.', en: 'I gathered the tools in one library. The aim was an overview, without anyone losing a feature.' },
    },
    {
      title: { sv: 'Tokenbar per kategori', en: 'Token bar split by category' },
      problem: { sv: 'Kontextfönstret var osynligt. Det var oklart varför AI:n glömde tidigare delar av samtalet.', en: 'The context window was invisible. It was unclear why the AI forgot earlier parts of the conversation.' },
      rejected: { sv: 'Att låta begränsningen vara osynlig för att gränssnittet skulle se enklare ut.', en: 'Keeping the limit invisible to make the interface look simpler.' },
      why: { sv: 'Jag lät baren visa helheten per kategori och antalet tokens vid varje meddelande, så att det syns vad som tar plats. Målet var att begränsningen skulle bli lättare att förstå, även utan teknisk bakgrund.', en: 'I made the bar show the whole picture by category, plus the number of tokens on each message, so you can see what takes up space. The aim was to make the limit easier to understand, even without a technical background.' },
    },
    {
      title: { sv: 'Agenter med tydliga roller', en: 'Agents with clear roles' },
      problem: { sv: 'Det var svårt att veta vad assistenten var bra på, så det var lätt att förvänta sig fel saker.', en: 'It was hard to know what the assistant was good at, so it was easy to expect the wrong things.' },
      rejected: { sv: 'Att låta användaren upptäcka styrkor och begränsningar medan samtalet pågår.', en: 'Letting users discover strengths and limitations as the conversation goes on.' },
      why: { sv: 'Jag gav fem agenter var sin tydlig roll, så att styrkor och begränsningar syns innan samtalet börjar. Målet var realistiska förväntningar och mer förtroende.', en: 'I gave five agents a clear role each, so strengths and limitations show before the conversation starts. The aim was realistic expectations and more trust.' },
    },
    {
      title: { sv: 'Inställningar i tre grupper', en: 'Settings in three groups' },
      problem: { sv: 'Inställningar för hur AI:n beter sig är svåra att förstå för den som inte är tekniskt insatt.', en: 'Settings for how the AI behaves are hard to make sense of if you’re not familiar with the technology.' },
      rejected: { sv: 'En lista där användaren själv måste lista ut vad varje inställning påverkar.', en: 'A list where users have to work out for themselves what each setting affects.' },
      why: { sv: 'Jag delade in inställningarna i grupperna Utseende, Kommunikation och AI-beteende, så att det syns direkt vad de påverkar.', en: 'I sorted the settings into three groups – Appearance, Communication and AI behaviour – so it’s clear at once what they affect.' },
    },
  ],
  quote: {
    text: { sv: 'My kombinerar känsla för design med förmågan att faktiskt bygga.', en: 'My combines a feel for design with the ability to actually build.' },
    by: { sv: 'AI-strateg, Jordbruksverket', en: 'AI strategist, Swedish Board of Agriculture' },
  },
  tags: ['React', 'TypeScript', 'Figma', 'WCAG', { sv: 'UX för AI', en: 'UX for AI' }, 'API'],
}

export const socials = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/mybrindesjo/' },
  { name: 'GitHub', href: 'https://github.com/mybrindesjo' },
  { name: 'E-post', nameEn: 'Email', href: 'mailto:my.brindesjo@gmail.com' },
]

export const work: Entry[] = [
  {
    name: { sv: 'Jordbruksverket, AI-labbet', en: 'Swedish Board of Agriculture, AI lab' },
    role: { sv: 'UX/UI-designer och frontendutvecklare', en: 'UX/UI designer and frontend developer' },
    date: { sv: 'nov 2025 – nu', en: 'Nov 2025 – present' },
    details: {
      sv: 'LIA och examensarbete, därefter vikariat. Jönköping (hybrid). Jag handledde praktikanter och bidrog till en öppen källkodsversion av AI-assistenten.',
      en: 'Internship and degree project, then a fixed-term position. Jönköping (hybrid). I supervised interns and contributed to an open-source version of the AI assistant.',
    },
  },
  {
    logo: 'CompanyLogo/skansen.webp',
    name: 'Skansen',
    role: { sv: 'Lokalvårdare', en: 'Cleaner' },
    date: { sv: 'okt 2023 – sep 2025', en: 'Oct 2023 – Sep 2025' },
  },
  {
    logo: 'CompanyLogo/strangnaskommun.webp',
    name: 'Strängnäs kommun',
    role: { sv: 'Vårdbiträde', en: 'Care assistant' },
    date: { sv: 'apr 2024 – aug 2024', en: 'Apr 2024 – Aug 2024' },
  },
  {
    initials: 'SE',
    name: { sv: 'Svenska sportkörningslandslaget', en: 'Swedish carriage driving team' },
    role: { sv: 'Tävlande och hästskötare, internationella tävlingar och VM 2023', en: 'Competitor and horse handler, international competitions and the 2023 World Championships' },
    date: { sv: 'apr 2023 – okt 2023', en: 'Apr 2023 – Oct 2023' },
  },
  {
    initials: 'HS',
    name: { sv: 'Hovstallet, Bollerups naturbruksgymnasium, Häståkeriet m.fl.', en: 'The Royal Stables, Bollerup agricultural school, Häståkeriet and more' },
    role: { sv: 'Hästskötare och praktik', en: 'Horse handler and internships' },
    date: { sv: '2020 – 2023', en: '2020 – 2023' },
  },
]

export const education: Entry[] = [
  {
    initials: 'NBI',
    name: 'NBI/Handelsakademin',
    role: { sv: 'DevSecOps med säkerhetsinriktning, halvfart', en: 'DevSecOps with a security focus, part-time' },
    date: { sv: 'nov 2026 – maj 2027', en: 'Nov 2026 – May 2027' },
  },
  {
    logo: 'CompanyLogo/chasacademy.webp',
    name: 'Chas Academy',
    role: { sv: 'UX/UI-designer med frontendkompetens, YH-examen (420 YH-poäng)', en: 'UX/UI designer with frontend skills, Higher Vocational Education diploma (420 credits)' },
    date: { sv: 'sep 2024 – jun 2026', en: 'Sep 2024 – Jun 2026' },
    details: {
      sv: 'Specialisering inom digital tillgänglighet och WCAG. UI-design och grafisk formgivning · Frontendprogrammering · React · Interaktionsdesign · IT Tech and Operations',
      en: 'Specialisation in digital accessibility and WCAG. UI and graphic design · Frontend programming · React · Interaction design · IT Tech and Operations',
    },
  },
  {
    logo: 'CompanyLogo/axesslab.webp',
    name: 'Axess Lab',
    role: { sv: 'Inkluderande design och digital tillgänglighet', en: 'Inclusive design and digital accessibility' },
    date: { sv: 'okt 2025', en: 'Oct 2025' },
  },
  {
    logo: 'CompanyLogo/sodra.webp',
    name: 'Södra Stockholms folkhögskola',
    role: { sv: 'Folkhögskolestudier', en: 'Folk high school studies' },
    date: { sv: 'aug 2023 – maj 2024', en: 'Aug 2023 – May 2024' },
  },
  {
    logo: 'CompanyLogo/bollerup.webp',
    name: 'Bollerups naturbruksgymnasium',
    role: { sv: 'Gymnasieutbildning, inriktning häst', en: 'Upper secondary, equine programme' },
    date: { sv: 'aug 2021 – jun 2023', en: 'Aug 2021 – Jun 2023' },
  },
]

export const story = {
  // Fyra lärdomar från stallet och hur de syns i UX-arbetet i dag (bygger på CV:t)
  lessons: [
    {
      title: { sv: 'Planera in i minsta detalj', en: 'Plan down to the smallest detail' },
      stable: {
        sv: 'Inför varje tävling skulle hästar, utrustning och vagnar vara klara för transport. Det som glöms hemma är svårt att ordna på plats.',
        en: 'Before every competition, horses, equipment and carriages had to be ready for transport. Whatever is left behind is hard to sort out on site.',
      },
      ux: {
        sv: 'Jag delar upp arbetet i tydliga steg och checklistor, till exempel en åtgärdsplan efter en tillgänglighetsgranskning, så att inget missas före lansering.',
        en: 'I break the work into clear steps and checklists, such as an action plan after an accessibility audit, so that nothing is missed before launch.',
      },
    },
    {
      title: { sv: 'Se det som inte sägs', en: 'Notice what goes unsaid' },
      stable: {
        sv: 'En häst berättar inte vad som är fel. Man ser det i hur den rör sig, äter och beter sig – och veterinärbesiktningen på tävling kräver att man märker det i tid.',
        en: 'A horse does not tell you what is wrong. You see it in how it moves, eats and behaves – and the vet inspection at a competition means you have to notice in time.',
      },
      ux: {
        sv: 'Jag tittar på hur människor faktiskt använder ett gränssnitt, inte bara på vad de säger. Och jag testar själv med skärmläsare och bara tangentbord, så att ingen faller bort.',
        en: 'I look at how people actually use an interface, not just what they say. And I do my own testing with a screen reader and keyboard only, so that no one is left out.',
      },
    },
    {
      title: { sv: 'Lugn under press', en: 'Calm under pressure' },
      stable: {
        sv: 'På internationella tävlingar i Europa och VM 2023 fanns inga omtag. Tidsschemat skulle hålla och hästen skulle vara trygg, hur stressigt det än var runt omkring.',
        en: 'At international competitions in Europe and the 2023 World Championships there were no second chances. The schedule had to hold and the horse had to feel safe, however hectic things got around it.',
      },
      ux: {
        sv: 'När en deadline närmar sig prioriterar jag det viktigaste och håller huvudet kallt – tillgängligt först, sedan enkelt, sedan effektivt.',
        en: 'When a deadline approaches, I prioritise what matters most and keep a cool head – accessible first, then simple, then efficient.',
      },
    },
    {
      title: { sv: 'Ett litet steg i taget', en: 'One small step at a time' },
      stable: {
        sv: 'Jag omskolar en av mina egna hästar från travet till ridning och körning. Det går inte att skynda på – man testar, ser hur hästen svarar och justerar.',
        en: 'I am retraining one of my own horses from harness racing to riding and driving. It cannot be rushed – you try something, see how the horse responds and adjust.',
      },
      ux: {
        sv: 'På samma sätt itererar jag en design: skissa, testa, lyssna och förbättra, i stället för att försöka få allt rätt på en gång.',
        en: 'In the same way, I iterate on a design: sketch, test, listen and improve, instead of trying to get everything right at once.',
      },
    },
  ],
  extras: [
    {
      title: { sv: 'Ledare', en: 'Leader' },
      text: {
        sv: 'Jag är ledare i Scouterna och i Mariefreds Ridklubbs ungdomssektion.',
        en: 'I’m a leader in the Scouts and in Mariefred Riding Club’s youth section.',
      },
    },
    {
      title: { sv: 'Styrelseledamot', en: 'Board member' },
      text: {
        sv: 'Jag ansvarar för webbplatsen i en sommarstugeförening.',
        en: 'I’m in charge of the website for a summer cottage association.',
      },
    },
    {
      title: { sv: 'Tävlingsinriktad', en: 'Competitive' },
      text: {
        sv: 'Jag tävlar inom hästsport och har också förarbevis för traktor och terränghjuling.',
        en: 'I compete in equestrian sports and also hold licences for tractor and ATV.',
      },
    },
  ],
}

export const languages = { sv: 'svenska (modersmål), engelska (goda kunskaper)', en: 'Swedish (native), English (proficient)' }

// Kompetenserna med bevis (#171): varje rad visar var jag har använt dem.
// proof är projektets slug, eller 'portfolio' för koden till den här sidan
export const skillGroups: { title: Bilingual; rows: { skills: Text[]; proof: string[] }[] }[] = [
  {
    title: { sv: 'UX & design', en: 'UX & design' },
    rows: [
      { skills: ['UX research', { sv: 'Användarbehov', en: 'User needs' }], proof: ['ai-for-alla', 'buildboard'] },
      { skills: [{ sv: 'Användbarhetstester', en: 'Usability testing' }], proof: ['buildboard'] },
      { skills: [{ sv: 'Interaktionsdesign', en: 'Interaction design' }, 'Wireframing', { sv: 'Prototyper', en: 'Prototyping' }, { sv: 'UI & visuell design', en: 'UI & visual design' }], proof: ['stalltid', 'buildboard'] },
    ],
  },
  {
    title: { sv: 'Tillgänglighet', en: 'Accessibility' },
    rows: [
      { skills: ['WCAG'], proof: ['ai-labbet', 'ai-for-alla', 'portfolio'] },
      { skills: [{ sv: 'Tillgänglighetsgranskning', en: 'Accessibility audits' }], proof: ['ai-labbet'] },
      { skills: [{ sv: 'Inkluderande design', en: 'Inclusive design' }], proof: ['ai-for-alla', 'portfolio'] },
    ],
  },
  {
    title: { sv: 'Frontend', en: 'Frontend' },
    rows: [
      { skills: ['React'], proof: ['ai-for-alla', 'ai-labbet', 'todoapp', 'portfolio'] },
      { skills: ['TypeScript'], proof: ['ai-for-alla', 'ai-labbet', 'portfolio'] },
      { skills: [{ sv: 'API-integration', en: 'API integration' }], proof: ['ai-labbet'] },
      { skills: ['HTML', 'CSS'], proof: ['first-portfolio', 'todoapp', 'portfolio'] },
      { skills: ['JavaScript'], proof: ['todoapp'] },
      { skills: [{ sv: 'Responsiv design', en: 'Responsive design' }], proof: ['first-portfolio', 'todoapp', 'portfolio'] },
      { skills: ['Vite'], proof: ['portfolio'] },
    ],
  },
  {
    title: { sv: 'Verktyg & AI', en: 'Tools & AI' },
    rows: [
      { skills: ['Figma'], proof: ['stalltid', 'buildboard'] },
      { skills: ['Git', 'GitHub', 'Claude Code'], proof: ['portfolio'] },
    ],
  },
  {
    title: { sv: 'Arbetssätt', en: 'Ways of working' },
    rows: [
      {
        skills: [{ sv: 'Dokumentation', en: 'Documentation' }, { sv: 'Handledning', en: 'Supervision' }],
        proof: ['ai-labbet'],
      },
    ],
  },
]

// Kompetenser i mitt CV som inte har något case här (#171)
export const otherSkills: Text[] = [
  { sv: 'Designsystem', en: 'Design systems' }, { sv: 'Skärmläsartester', en: 'Screen reader testing' },
  { sv: 'DOS-lagen', en: 'DOS Act (Swedish web accessibility law)' },
  'React Native', 'Tailwind', 'Node.js', { sv: 'Python (grund)', en: 'Python (basic)' },
  'Figma Make', 'VS Code', 'GitLab', 'Copilot', 'ChatGPT',
  { sv: 'Agilt arbete', en: 'Agile methods' }, { sv: 'Kravställning', en: 'Requirements specification' },
  { sv: 'Tvärfunktionellt samarbete', en: 'Cross-functional collaboration' },
]
