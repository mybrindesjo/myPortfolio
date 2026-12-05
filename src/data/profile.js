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
    sv: 'Jag designar och bygger digitala tjänster som alla kan använda. Specialiserad på digital tillgänglighet (WCAG) och UX för AI – från användarbehov och Figma till React och TypeScript.',
    en: 'I design and build digital services that everyone can use. Specialised in digital accessibility (WCAG) and UX for AI – from user needs and Figma to React and TypeScript.',
  },
  now: {
    sv: 'Just nu: frontend för AI-assistenten Ragnar på Jordbruksverkets AI-labb',
    en: 'Right now: frontend for the AI assistant Ragnar at the Swedish Board of Agriculture’s AI lab',
  },
}

export const stats = [
  { value: '1 800', label: { sv: 'medarbetare har tillgång till Ragnar', en: 'employees have access to Ragnar' } },
  { value: 'WCAG', label: { sv: 'granskat, åtgärdsplan och rättat själv', en: 'audited, planned and fixed myself' } },
  { value: 'VM 2023', label: { sv: 'med svenska sportkörningslandslaget', en: 'with the Swedish carriage driving team' } },
]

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
      sv: 'Återanvändbara komponenter och AI-verktyg för snabba prototyper – men jag granskar alltid resultatet kritiskt.',
      en: 'Reusable components and AI tools for fast prototypes – but I always review the result critically.',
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
      sv: 'Tokenbar i realtid, inkognitoläge och integrerad canvas med diff mellan versioner.',
      en: 'Real-time token bar, incognito mode and an integrated canvas with diffs between versions.',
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
      text: { sv: 'Inga funktioner togs bort. I stället gjordes det synligt vad assistenten gör, kan och inte kan.', en: 'No features were removed. Instead it became visible what the assistant does, can and cannot do.' },
    },
    {
      title: { sv: 'Ord formar trygghet', en: 'Words shape trust' },
      text: { sv: '”Temporär chatt” blev ”Inkognito chatt”. Ett ordbyte som säger varför läget finns, inte bara hur det fungerar.', en: '“Temporary chat” became “Incognito chat”. One word that says why the mode exists, not just how it works.' },
    },
    {
      title: { sv: 'Gör det osynliga synligt', en: 'Make the invisible visible' },
      text: { sv: 'Tokenbaren visar hur mycket av kontextfönstret samtalet använder – så att AI:n inte blir en svart låda.', en: 'The token bar shows how much of the context window a conversation uses – so the AI is not a black box.' },
    },
    {
      title: { sv: 'Tillgänglighet från början', en: 'Accessibility from the start' },
      text: { sv: 'Tangentbordsnavigering, fokushantering och skärmläsarstöd byggdes som en egen återanvändbar modul.', en: 'Keyboard navigation, focus management and screen reader support were built as a reusable module of their own.' },
    },
  ],
  quote: {
    text: { sv: 'My kombinerar känsla för design med förmågan att faktiskt bygga.', en: 'My combines a feel for design with the ability to actually build.' },
    by: { sv: 'Anna Miller, AI-strateg, Jordbruksverket', en: 'Anna Miller, AI strategist, Swedish Board of Agriculture' },
  },
  tags: ['React', 'TypeScript', 'Figma', 'WCAG', { sv: 'UX för AI', en: 'UX for AI' }, 'API'],
}

export const socials = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/mybrindesjo/' },
  { name: 'GitHub', href: 'https://github.com/mybrindesjo' },
  { name: 'E-post', nameEn: 'Email', href: 'mailto:my.brindesjo@gmail.com' },
]

export const work = [
  {
    logo: 'CompanyLogo/jordbruksverket.webp',
    name: 'Jordbruksverket, AI-labbet',
    role: { sv: 'UX/UI-designer och frontendutvecklare', en: 'UX/UI designer and frontend developer' },
    date: { sv: 'nov 2025 – nu', en: 'Nov 2025 – present' },
    details: {
      sv: 'LIA och examensarbete, därefter vikariat. Jönköping (hybrid). Handledde praktikanter och bidrog till en öppen källkodsversion av AI-assistenten.',
      en: 'Internship and degree project, then a fixed-term position. Jönköping (hybrid). Supervised interns and contributed to an open-source version of the AI assistant.',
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
    role: { sv: 'Hästskötare, internationella tävlingar och VM 2023', en: 'Groom, international competitions and World Championships 2023' },
    date: { sv: 'apr 2023 – okt 2023', en: 'Apr 2023 – Oct 2023' },
  },
  {
    initials: 'HS',
    name: { sv: 'Hovstallet, Häståkeriet, Ekerö ridskola m.fl.', en: 'Royal Stables, Häståkeriet, Ekerö riding school and more' },
    role: { sv: 'Hästskötare', en: 'Groom' },
    date: { sv: '2020 – 2023', en: '2020 – 2023' },
  },
]

export const education = [
  {
    initials: 'NBI',
    name: 'NBI/Handelsakademin',
    role: { sv: 'DevSecOps med säkerhetsinriktning, halvfart', en: 'DevSecOps with a security focus, part-time' },
    date: { sv: 'nov 2026 – maj 2027', en: 'Nov 2026 – May 2027' },
  },
  {
    logo: 'CompanyLogo/chasacademy.webp',
    name: 'Chas Academy',
    role: { sv: 'UX/UI-designer med frontendkompetens, YH-examen (420 YH-poäng)', en: 'UX/UI designer with frontend skills, HVE degree (420 credits)' },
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
  title: { sv: 'Från stall till skärm', en: 'From stable to screen' },
  paragraphs: [
    {
      sv: 'Min väg in i tech är inte den vanligaste. Som hästskötare i svenska sportkörningslandslaget, under internationella tävlingar och VM 2023, lärde jag mig att planera in i minsta detalj, hålla huvudet kallt och ta ansvar för helheten.',
      en: 'My path into tech is not the most common one. As a groom for the Swedish carriage driving team, at international competitions and the 2023 World Championships, I learned to plan down to the smallest detail, keep a cool head and take responsibility for the whole.',
    },
    {
      sv: 'Det är samma sätt jag arbetar på i dag – oavsett om det gäller en häst inför start eller ett gränssnitt inför lansering.',
      en: 'That is how I still work today – whether it is a horse before the start or an interface before launch.',
    },
  ],
  traits: [
    { sv: 'Noggrann planering', en: 'Careful planning' },
    { sv: 'Lugn under press', en: 'Calm under pressure' },
    { sv: 'Ansvar för helheten', en: 'Owning the whole' },
    { sv: 'Lyhörd för behov', en: 'Attentive to needs' },
  ],
  extras: [
    {
      title: { sv: 'Ledare', en: 'Leader' },
      text: {
        sv: 'Ledare i Scouterna och i Mariefreds Ridklubbs ungdomssektion.',
        en: 'Leader in the Scouts and in Mariefred Riding Club’s youth section.',
      },
    },
    {
      title: { sv: 'Styrelseledamot', en: 'Board member' },
      text: {
        sv: 'Ansvarar för webbplatsen i en sommarstugeförening.',
        en: 'In charge of the website for a summer cottage association.',
      },
    },
    {
      title: { sv: 'Tävlingsinriktad', en: 'Competitive' },
      text: {
        sv: 'Tävlar inom hästsport. Har också förarbevis för traktor och terränghjuling.',
        en: 'Competes in equestrian sports. Also licensed for tractor and ATV.',
      },
    },
  ],
}

export const skillGroups = [
  {
    title: { sv: 'UX & design', en: 'UX & design' },
    items: [
      'UX research',
      { sv: 'Användarbehov', en: 'User needs' },
      { sv: 'Användbarhetstester', en: 'Usability testing' },
      { sv: 'Interaktionsdesign', en: 'Interaction design' },
      'Wireframing',
      { sv: 'Prototyper', en: 'Prototyping' },
      { sv: 'Designsystem', en: 'Design systems' },
      { sv: 'UI & visuell design', en: 'UI & visual design' },
    ],
  },
  {
    title: { sv: 'Tillgänglighet', en: 'Accessibility' },
    items: [
      'WCAG',
      { sv: 'Inkluderande design', en: 'Inclusive design' },
      { sv: 'Tillgänglighetsgranskning', en: 'Accessibility audits' },
      { sv: 'Skärmläsartester', en: 'Screen reader testing' },
      { sv: 'DOS-lagen', en: 'Swedish DOS Act' },
    ],
  },
  {
    title: { sv: 'Frontend', en: 'Frontend' },
    items: [
      'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'React Native', 'Tailwind', 'Vite', 'Node.js',
      { sv: 'Python (grund)', en: 'Python (basic)' },
      { sv: 'Responsiv design', en: 'Responsive design' },
      { sv: 'API-integration', en: 'API integration' },
    ],
  },
  {
    title: { sv: 'Verktyg & AI', en: 'Tools & AI' },
    items: ['Figma', 'Figma Make', 'VS Code', 'Git', 'GitLab', 'GitHub', 'Copilot', 'Claude Code', 'ChatGPT'],
  },
  {
    title: { sv: 'Arbetssätt', en: 'Ways of working' },
    items: [
      { sv: 'Agilt arbete', en: 'Agile' },
      { sv: 'Kravställning', en: 'Requirements' },
      { sv: 'Dokumentation', en: 'Documentation' },
      { sv: 'Tvärfunktionellt samarbete', en: 'Cross-functional teamwork' },
      { sv: 'Handledning', en: 'Mentoring' },
    ],
  },
]

// Orden som rullar i bandet på startsidan
export const marquee = [
  'WCAG', 'UX för AI', 'React', 'TypeScript', 'Figma',
  { sv: 'Inkluderande design', en: 'Inclusive design' },
  { sv: 'Designsystem', en: 'Design systems' },
  { sv: 'Skärmläsartester', en: 'Screen reader testing' },
  { sv: 'Prototyper', en: 'Prototyping' },
]
