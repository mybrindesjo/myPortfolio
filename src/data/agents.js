// Agenter: samma kunskap, olika perspektiv – inspirerat av agentvyn i Ragnar.
// Varje agent har en tydlig roll, så att besökaren vet vad den är bra på innan samtalet börjar.
// "lens" är ett tillägg till svaret för vissa ämnen. Allt bygger på Mys CV och examensarbete.

export const agents = [
  {
    id: 'general',
    icon: 'star',
    name: { sv: 'Generell', en: 'General' },
    desc: { sv: 'Svarar brett på frågor om My – erfarenhet, projekt och bakgrund.', en: 'Answers broadly about My – experience, projects and background.' },
    tags: [{ sv: 'Överblick', en: 'Overview' }, { sv: 'Projekt', en: 'Projects' }, { sv: 'Bakgrund', en: 'Background' }],
    intro: {
      sv: 'Jag är en assistent som svarar på frågor om My Brindesjö – UX/UI-designer och frontendutvecklare med fokus på tillgänglighet och UX för AI.',
      en: 'I’m an assistant that answers questions about My Brindesjö – UX/UI designer and frontend developer focused on accessibility and UX for AI.',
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
      sv: 'Jag ger dig det viktigaste om My för en rekrytering – kort och konkret. Klistra gärna in er jobbannons.',
      en: 'I give you what matters about My for a hiring decision – short and concrete. Feel free to paste your job ad.',
    },
    starters: ['who', 'match', 'experience', 'contact'],
    lens: {
      who: { sv: 'Kort sagt: hon kan både designa och bygga, med WCAG och UX för AI som specialitet. Anställd på Jordbruksverkets AI-labb sedan november 2025.', en: 'In short: she can both design and build, specialising in WCAG and UX for AI. Employed at the Swedish Board of Agriculture’s AI lab since November 2025.' },
      ragnar: { sv: 'Relevant för er: hon har tagit ett verkligt AI-gränssnitt från analys till kod, i en produktion som cirka 1 800 medarbetare har tillgång till.', en: 'Relevant for you: she has taken a real AI interface from analysis to code, in production for about 1,800 employees.' },
      experience: { sv: 'I korthet: YH-examen 2026, UX/UI-designer och frontendutvecklare sedan november 2025 och DevSecOps på halvfart. Tidigare jobb har gett vana vid ansvar och högt tempo.', en: 'In brief: higher vocational degree in 2026, UX/UI designer and frontend developer since November 2025, and DevSecOps part-time. Earlier jobs gave her a habit of responsibility and a high pace.' },
      skills: { sv: 'Tips: klistra in er jobbannons i skrivfältet så ser du direkt vilka krav som matchar.', en: 'Tip: paste your job ad into the message field to see right away which requirements match.' },
      projects: { sv: 'Börja med Ragnar-caset – det är hennes största och mest aktuella arbete.', en: 'Start with the Ragnar case – it is her biggest and most recent work.' },
    },
  },
  {
    id: 'designer',
    icon: 'edit',
    name: { sv: 'Designern', en: 'The designer' },
    desc: { sv: 'Process, metoder, tillgänglighet och UX för AI – hur och varför hon designar som hon gör.', en: 'Process, methods, accessibility and UX for AI – how and why she designs the way she does.' },
    tags: ['UX', 'WCAG', { sv: 'UX för AI', en: 'UX for AI' }],
    intro: {
      sv: 'Jag berättar om Mys designprocess – från expertgranskning och prototyper till tillgänglighet och UX för AI.',
      en: 'I talk about My’s design process – from expert reviews and prototypes to accessibility and UX for AI.',
    },
    starters: ['ragnar', 'principles', 'uxai', 'projects'],
    lens: {
      who: { sv: 'Designfokus: användarbehov, interaktionsdesign och designsystem – med tillgänglighet som utgångspunkt.', en: 'Design focus: user needs, interaction design and design systems – with accessibility as the starting point.' },
      ragnar: { sv: 'Processen: expertgranskning mot användbarhetsprinciper, fyra prioriterade förbättringsområden och iterativ design i Figma och kod. Principen var att visa och vägleda snarare än att dölja.', en: 'The process: an expert review against usability principles, four prioritised areas and iterative design in Figma and code. The principle was to show and guide rather than hide.' },
      principles: { sv: 'Lärdomen från Ragnar: tillgänglighet måste finnas i komponentstrukturen från början, inte läggas på i efterhand.', en: 'The lesson from Ragnar: accessibility must be part of the component structure from the start, not added afterwards.' },
      uxai: { sv: 'Exempel från Ragnar: tokenbaren gör kontextfönstret synligt, och namnbytet till ”Inkognito chatt” förklarar varför läget finns.', en: 'Examples from Ragnar: the token bar makes the context window visible, and renaming it “Incognito chat” explains why the mode exists.' },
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
      sv: 'Jag fokuserar på det tekniska: Mys stack, hur hon strukturerar kod och hur tillgänglighet byggs in.',
      en: 'I focus on the technical side: My’s stack, how she structures code and how accessibility is built in.',
    },
    starters: ['skills', 'xray', 'ragnar', 'projects'],
    lens: {
      who: { sv: 'Tekniskt fokus: HTML, CSS, JavaScript, TypeScript och React, med tillgänglighet inbyggd.', en: 'Technical focus: HTML, CSS, JavaScript, TypeScript and React, with accessibility built in.' },
      ragnar: { sv: 'Tekniskt: React och TypeScript. Hon strukturerade om kodbasen – hooks döptes om enligt use-konventionen och komponenter samlades i tydligare moduler, bland annat en egen modul för tangentbordsnavigering.', en: 'Technically: React and TypeScript. She restructured the codebase – hooks were renamed to the use convention and components grouped into clearer modules, including a dedicated keyboard navigation module.' },
      skills: { sv: 'Den här sidan är byggd i React och Vite utan UI-bibliotek och testas automatiskt med Playwright, axe och Lighthouse.', en: 'This site is built with React and Vite without a UI library, and is tested automatically with Playwright, axe and Lighthouse.' },
      principles: { sv: 'I kod: semantisk HTML först, ARIA bara där det behövs, synlig fokus och fokushantering i menyer och paneler.', en: 'In code: semantic HTML first, ARIA only where needed, visible focus and focus management in menus and panels.' },
      projects: { sv: 'Todo App och första portfolion visar hennes kod – från HTML och CSS till React.', en: 'Todo App and her first portfolio show her code – from HTML and CSS to React.' },
    },
  },
]

export const agentById = Object.fromEntries(agents.map((a) => [a.id, a]))
