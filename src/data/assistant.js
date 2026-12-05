// Kunskapsbas för chattassistenten "Fråga My".
// Ingen riktig AI: frågan matchas mot nyckelord och ett förskrivet svar visas.
// Lägg till ett ämne genom att lägga till ett objekt i listan.

export const greeting = {
  sv: 'Hej! 👋 Jag är Mys portfolioassistent. Fråga mig om hennes erfarenhet, kompetenser eller bakgrund – eller välj en fråga nedan.',
  en: "Hi! 👋 I'm My's portfolio assistant. Ask me about her experience, skills or background – or pick a question below.",
}

export const topics = [
  {
    id: 'who',
    question: { sv: 'Vem är My?', en: 'Who is My?' },
    keywords: ['vem', 'who', 'om dig', 'about', 'presentera', 'introduce', 'hej', 'hello'],
    answer: {
      sv: 'My är UX/UI-designer och frontendutvecklare med specialisering inom digital tillgänglighet (WCAG) och UX för AI. Hon gillar när saker blir enkla – för alla. Just nu ansvarar hon för frontenden i AI-assistenten Ragnar på Jordbruksverkets AI-labb.',
      en: 'My is a UX/UI designer and frontend developer specialising in digital accessibility (WCAG) and UX for AI. She likes it when things get simple – for everyone. Right now she owns the frontend of the AI assistant Ragnar at the Swedish Board of Agriculture’s AI lab.',
    },
    action: { label: { sv: 'Läs mer om mig', en: 'More about me' }, section: 'om-mig' },
  },
  {
    id: 'ragnar',
    question: { sv: 'Vad gjorde du på Jordbruksverket?', en: 'What did you do at Jordbruksverket?' },
    keywords: ['ragnar', 'jordbruksverket', 'ai-labb', 'ai lab', 'examensarbete', 'degree', 'jobb', 'job', 'arbete', 'work', 'case', 'assistent', 'assistant'],
    answer: {
      sv: 'På AI-labbet designade och byggde My ett nytt gränssnitt för AI-assistenten Ragnar, som cirka 1 800 medarbetare har tillgång till. Hon började med en expertgranskning, designade i Figma och byggde i React och TypeScript. Hon har bland annat gjort en tokenbar i realtid, inkognitoläge, en canvas med diff mellan versioner, ett promptbibliotek och en promptbyggare.',
      en: 'At the AI lab My designed and built a new interface for the AI assistant Ragnar, which about 1,800 employees have access to. She started with an expert review, designed in Figma and built it in React and TypeScript. Among other things she made a real-time token bar, incognito mode, a canvas with diffs between versions, a prompt library and a prompt builder.',
    },
    action: { label: { sv: 'Se caset', en: 'See the case' }, section: 'case' },
  },
  {
    id: 'wcag',
    question: { sv: 'Hur arbetar du med tillgänglighet?', en: 'How do you work with accessibility?' },
    keywords: ['wcag', 'tillgäng', 'accessib', 'a11y', 'skärmläsare', 'screen reader', 'tangentbord', 'keyboard', 'dos', 'inkluder', 'inclusive'],
    answer: {
      sv: 'Tillgängligt först – sedan enkelt, sedan effektivt. My analyserade Ragnar enligt WCAG, tog fram en åtgärdsplan och rättade bristerna själv: tangentbordsnavigering, fokushantering och skärmläsarstöd. Hon har specialiserat sig på WCAG i sin YH-utbildning och gått Axess Labs kurs i inkluderande design.',
      en: 'Accessible first – then simple, then efficient. My audited Ragnar against WCAG, wrote an action plan and fixed the issues herself: keyboard navigation, focus management and screen reader support. She specialised in WCAG during her degree and took Axess Lab’s course in inclusive design.',
    },
  },
  {
    id: 'uxai',
    question: { sv: 'Vad är UX för AI?', en: 'What is UX for AI?' },
    keywords: ['ux för ai', 'ux for ai', 'ai', 'prompt', 'llm', 'chatt', 'chat', 'generativ', 'generative'],
    answer: {
      sv: 'UX för AI handlar om att hjälpa användare förstå vad en AI-assistent kan – och inte kan. My har arbetat med tydliga roller i en agentvy, promptbyggare för promptkedjor och en dashboard som gör ett komplext flöde från fältkontroller till begripliga rådgivningsbrev. Den här chatten är förresten ett litet exempel: den säger ärligt att den bara kan förskrivna svar.',
      en: 'UX for AI is about helping users understand what an AI assistant can – and cannot – do. My has worked on clear roles in an agent view, a prompt builder for prompt chains and a dashboard that turns a complex field inspection flow into clear advisory letters. This chat is a small example, by the way: it honestly tells you it only knows pre-written answers.',
    },
  },
  {
    id: 'skills',
    question: { sv: 'Vilka tekniker kan du?', en: 'Which technologies do you know?' },
    keywords: ['teknik', 'tech', 'kompetens', 'skill', 'react', 'typescript', 'javascript', 'figma', 'kod', 'code', 'verktyg', 'tool', 'stack', 'css', 'html'],
    answer: {
      sv: 'Frontend: HTML, CSS, JavaScript, TypeScript, React, React Native, Tailwind, Vite och Node.js. Design: Figma, Figma Make, UX-research, prototyper och designsystem. AI-verktyg: Copilot, Claude Code och ChatGPT – som hon använder för snabba prototyper men alltid granskar kritiskt.',
      en: 'Frontend: HTML, CSS, JavaScript, TypeScript, React, React Native, Tailwind, Vite and Node.js. Design: Figma, Figma Make, UX research, prototyping and design systems. AI tools: Copilot, Claude Code and ChatGPT – used for fast prototypes but always reviewed critically.',
    },
    action: { label: { sv: 'Alla kompetenser', en: 'All skills' }, section: 'kompetenser' },
  },
  {
    id: 'horse',
    question: { sv: 'Vad har hästar med UX att göra?', en: 'What do horses have to do with UX?' },
    keywords: ['häst', 'horse', 'landslag', 'national team', 'vm', 'sportkörning', 'carriage', 'stall', 'stable', 'bakgrund', 'background'],
    answer: {
      sv: 'Mer än man tror! Som hästskötare i svenska sportkörningslandslaget, på internationella tävlingar och VM 2023, lärde sig My att planera in i minsta detalj, hålla huvudet kallt och ta ansvar för helheten. Samma sätt som hon arbetar i dag – oavsett om det gäller en häst inför start eller ett gränssnitt inför lansering. 🐴',
      en: 'More than you’d think! As a groom for the Swedish carriage driving team, at international competitions and the 2023 World Championships, My learned to plan down to the smallest detail, keep a cool head and own the whole. It’s how she still works – whether it’s a horse before the start or an interface before launch. 🐴',
    },
    action: { label: { sv: 'Från stall till skärm', en: 'From stable to screen' }, section: 'om-mig' },
  },
  {
    id: 'education',
    question: { sv: 'Vilken utbildning har du?', en: 'What is your education?' },
    keywords: ['utbild', 'educat', 'skola', 'school', 'chas', 'yh', 'examen', 'degree', 'kurs', 'course', 'devsecops', 'studer', 'study'],
    answer: {
      sv: 'My har en YH-examen som UX/UI-designer med frontendkompetens från Chas Academy (420 YH-poäng), med specialisering inom digital tillgänglighet. Hon har gått Axess Labs kurs i inkluderande design och läser nu DevSecOps med säkerhetsinriktning på halvfart.',
      en: 'My holds a higher vocational degree as a UX/UI designer with frontend skills from Chas Academy (420 credits), specialising in digital accessibility. She has taken Axess Lab’s course in inclusive design and is now studying DevSecOps part-time.',
    },
    action: { label: { sv: 'Se erfarenhet', en: 'See experience' }, section: 'erfarenhet' },
  },
  {
    id: 'projects',
    question: { sv: 'Vilka projekt har du gjort?', en: 'Which projects have you made?' },
    keywords: ['projekt', 'project', 'portfolio', 'buildboard', 'stalltid', 'todo', 'exempel', 'example'],
    answer: {
      sv: 'Förutom Ragnar finns BuildBoard (ett webbverktyg för teamsamarbete), Stalltid (en app för att boka hästupplevelser med tre färgteman), en Todo-app i React och hennes första portfolio i HTML och CSS.',
      en: 'Besides Ragnar there is BuildBoard (a web tool for team collaboration), Stalltid (an app for booking horse experiences with three colour themes), a Todo app in React and her first portfolio in HTML and CSS.',
    },
    action: { label: { sv: 'Se projekten', en: 'See the projects' }, section: 'projekt' },
  },
  {
    id: 'contact',
    question: { sv: 'Hur kontaktar jag My?', en: 'How do I contact My?' },
    keywords: ['kontakt', 'contact', 'mejl', 'mail', 'e-post', 'email', 'anställ', 'hire', 'rekryt', 'recruit', 'linkedin', 'ring', 'call'],
    answer: {
      sv: 'Enklast via mejl: my.brindesjo@gmail.com. Du hittar henne också på LinkedIn och GitHub. Hon är öppen för nya möjligheter och samarbeten!',
      en: 'Easiest by email: my.brindesjo@gmail.com. You can also find her on LinkedIn and GitHub. She is open to new opportunities and collaborations!',
    },
    action: { label: { sv: 'Till kontakt', en: 'Go to contact' }, section: 'kontakt' },
  },
  {
    id: 'about-bot',
    question: { sv: 'Är du en riktig AI?', en: 'Are you a real AI?' },
    keywords: ['riktig', 'real', 'bot', 'du en ai', 'you an ai', 'gpt', 'claude', 'fungerar', 'how do you work', 'data', 'integritet', 'privacy'],
    answer: {
      sv: 'Nej – och det är med flit! Jag är en förprogrammerad assistent som matchar din fråga mot nyckelord och visar ett svar som My har skrivit. Inget du skriver sparas eller skickas någonstans. Att vara ärlig om vad en AI kan och inte kan är en stor del av UX för AI.',
      en: "No – and that's on purpose! I'm a pre-programmed assistant that matches your question to keywords and shows an answer My has written. Nothing you type is stored or sent anywhere. Being honest about what an AI can and cannot do is a big part of UX for AI.",
    },
  },
]

export const fallback = {
  sv: 'Det vet jag tyvärr inte – jag kan bara svara på frågor om Mys erfarenhet, kompetenser och bakgrund. Prova någon av frågorna nedan, eller mejla My direkt på my.brindesjo@gmail.com.',
  en: "Sorry, I don't know that – I can only answer questions about My's experience, skills and background. Try one of the questions below, or email My directly at my.brindesjo@gmail.com.",
}

// Hitta det ämne som matchar flest nyckelord
export function findTopic(text) {
  const q = text.toLowerCase()
  let best = null
  let score = 0
  for (const topic of topics) {
    const s = topic.keywords.reduce((n, k) => n + (q.includes(k) ? k.length : 0), 0)
    if (s > score) { score = s; best = topic }
  }
  return best
}
