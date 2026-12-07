// Agenter: samma kunskap, olika perspektiv – inspirerat av agentvyn i Ragnar.
// Varje agent har en tydlig roll, så att besökaren vet vad den är bra på innan samtalet börjar.
// "lens" är ett tillägg till svaret för vissa ämnen. Allt bygger på Mys CV och examensarbete.
// Det är My själv som talar, i jagform – agenterna är olika perspektiv på henne.

export const agents = [
  {
    id: 'general',
    icon: 'star',
    name: { sv: 'Generell', en: 'General' },
    desc: { sv: 'Brett om mig – erfarenhet, projekt och bakgrund.', en: 'Broadly about me – experience, projects and background.' },
    tags: [{ sv: 'Överblick', en: 'Overview' }, { sv: 'Projekt', en: 'Projects' }, { sv: 'Bakgrund', en: 'Background' }],
    intro: {
      sv: 'Hej, jag heter My Brindesjö – UX/UI-designer och frontendutvecklare med fokus på tillgänglighet och UX för AI. Fråga mig om min erfarenhet, mina projekt och min bakgrund.',
      en: 'Hi, I’m My Brindesjö – UX/UI designer and frontend developer focused on accessibility and UX for AI. Ask me about my experience, projects and background.',
    },
    // Kortare variant för mobilens startsida
    short: {
      sv: 'Hej, jag heter My Brindesjö – UX/UI-designer och frontendutvecklare med fokus på tillgänglighet och UX för AI.',
      en: 'Hi, I’m My Brindesjö – UX/UI designer and frontend developer focused on accessibility and UX for AI.',
    },
    starters: ['who', 'ragnar', 'match', 'projects'],
    lens: {},
  },
  {
    id: 'recruiter',
    icon: 'briefcase',
    name: { sv: 'Rekryteraren', en: 'The recruiter' },
    desc: { sv: 'Snabb överblick för dig som anställer: roll, erfarenhet, matchning och kontakt.', en: 'A quick overview for hiring: role, experience, fit and contact.' },
    tags: [{ sv: 'Överblick', en: 'Overview' }, { sv: 'Matchning', en: 'Job fit' }, { sv: 'Kontakt', en: 'Contact' }],
    intro: {
      sv: 'Jag heter My Brindesjö. Här får du det viktigaste om mig för en rekrytering – kort och konkret. Klistra gärna in er jobbannons.',
      en: 'I’m My Brindesjö. Here is what matters about me for a hiring decision – short and concrete. Feel free to paste your job ad.',
    },
    starters: ['who', 'match', 'experience', 'contact'],
    lens: {
      who: { sv: 'Kort sagt: jag kan både designa och bygga, med WCAG och UX för AI som specialitet. Jag är anställd på Jordbruksverkets AI-labb sedan november 2025.', en: 'In short: I can both design and build, specialising in WCAG and UX for AI. I have been employed at the Swedish Board of Agriculture’s AI lab since November 2025.' },
      ragnar: { sv: 'Relevant för er: jag har tagit ett verkligt AI-gränssnitt från analys till kod. Det är i drift och cirka 1 800 medarbetare har tillgång till det.', en: 'Relevant for you: I have taken a real AI interface from analysis to code. It is live and about 1,800 employees have access to it.' },
      experience: { sv: 'I korthet: YH-examen 2026, UX/UI-designer och frontendutvecklare sedan november 2025 och DevSecOps på halvfart. Mina tidigare jobb har gett mig vana vid ansvar och högt tempo.', en: 'In brief: higher vocational degree in 2026, UX/UI designer and frontend developer since November 2025, and DevSecOps part-time. My earlier jobs got me used to responsibility and a fast pace.' },
      skills: { sv: 'Tips: klistra in er jobbannons i skrivfältet så ser du direkt vilka krav som matchar.', en: 'Tip: paste your job ad into the message field to see right away which requirements match.' },
      projects: { sv: 'Börja med Ragnar-caset – det är mitt största och mest aktuella arbete.', en: 'Start with the Ragnar case – it is my biggest and most recent work.' },
    },
  },
  {
    id: 'designer',
    icon: 'edit',
    name: { sv: 'Designern', en: 'The designer' },
    desc: { sv: 'Process, metoder, tillgänglighet och UX för AI – hur och varför jag designar som jag gör.', en: 'Process, methods, accessibility and UX for AI – how and why I design the way I do.' },
    tags: ['UX', 'WCAG', { sv: 'UX för AI', en: 'UX for AI' }],
    intro: {
      sv: 'Jag heter My Brindesjö och berättar här om min designprocess – från expertgranskning och prototyper till tillgänglighet och UX för AI.',
      en: 'I’m My Brindesjö, and here I talk about my design process – from expert reviews and prototypes to accessibility and UX for AI.',
    },
    starters: ['ragnar', 'principles', 'uxai', 'projects'],
    lens: {
      who: { sv: 'Designfokus: användarbehov, interaktionsdesign och designsystem – med tillgänglighet som utgångspunkt.', en: 'Design focus: user needs, interaction design and design systems – with accessibility as the starting point.' },
      ragnar: { sv: 'Min process: en expertgranskning mot användbarhetsprinciper, fyra prioriterade förbättringsområden och iterativ design i Figma och kod. Min princip var att visa och vägleda snarare än att dölja.', en: 'My process: an expert review against usability principles, four prioritised areas for improvement and iterative design in Figma and code. My principle was to show and guide rather than hide.' },
      principles: { sv: 'Lärdomen från Ragnar: tillgänglighet måste finnas i komponentstrukturen från början, inte läggas på i efterhand.', en: 'The lesson from Ragnar: accessibility must be part of the component structure from the start, not added afterwards.' },
      uxai: { sv: 'Exempel från Ragnar: tokenbaren gör kontextfönstret synligt, och namnbytet till ”Inkognito chatt” förklarar varför läget finns.', en: 'Examples from Ragnar: the token bar makes the context window visible, and the new name “Incognito chat” explains why the mode exists.' },
      projects: { sv: 'BuildBoard och Stalltid visar processen från wireframes till prototyp i Figma.', en: 'BuildBoard and Stalltid show the process from wireframes to prototype in Figma.' },
    },
  },
  {
    id: 'developer',
    icon: 'code',
    name: { sv: 'Utvecklaren', en: 'The developer' },
    desc: { sv: 'Teknikval, kodstruktur och tillgänglighet i kod – och hur den här sidan är byggd.', en: 'Tech choices, code structure and accessibility in code – and how this site is built.' },
    tags: ['React', 'TypeScript', { sv: 'Tester', en: 'Testing' }],
    intro: {
      sv: 'Jag heter My Brindesjö och fokuserar här på det tekniska: min stack, hur jag strukturerar kod och hur jag bygger in tillgänglighet.',
      en: 'I’m My Brindesjö, and here I focus on the technical side: my stack, how I structure code and how I build in accessibility.',
    },
    starters: ['skills', 'xray', 'ragnar', 'projects'],
    lens: {
      who: { sv: 'Tekniskt fokus: HTML, CSS, JavaScript, TypeScript och React, med tillgänglighet inbyggd.', en: 'Technical focus: HTML, CSS, JavaScript, TypeScript and React, with accessibility built in.' },
      ragnar: { sv: 'Tekniskt: React och TypeScript. Jag strukturerade om kodbasen: döpte om hooks enligt use-konventionen och samlade komponenter i tydligare moduler, bland annat en egen modul för tangentbordsnavigering.', en: 'Technically: React and TypeScript. I restructured the codebase: renamed hooks to follow the use convention and grouped components into clearer modules, including a dedicated keyboard navigation module.' },
      skills: { sv: 'Jag har byggt den här sidan i React och Vite utan UI-bibliotek, och den testas automatiskt med Playwright, axe och Lighthouse.', en: 'I built this site with React and Vite without a UI library, and it is tested automatically with Playwright, axe and Lighthouse.' },
      principles: { sv: 'I kod: semantisk HTML först, ARIA bara där det behövs, synlig fokus och fokushantering i menyer och paneler.', en: 'In code: semantic HTML first, ARIA only where needed, visible focus and focus management in menus and panels.' },
      projects: { sv: 'Todo App och min första portfolio visar min kod – från HTML och CSS till React.', en: 'Todo App and my first portfolio show my code – from HTML and CSS to React.' },
    },
  },
]

export const agentById = Object.fromEntries(agents.map((a) => [a.id, a]))
