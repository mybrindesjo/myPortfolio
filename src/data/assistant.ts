import type { Bilingual, Reply, Topic } from '../types.ts'

// Kunskapsbas för assistenten, som svarar som My själv (i jagform).
// Ingen riktig AI: frågan matchas mot nyckelord och ett förskrivet svar visas,
// ofta följt av en "vy" (projektkort, tidslinje osv.) från src/components/views/.

export const topics: Topic[] = [
  {
    id: 'who',
    icon: 'user',
    question: { sv: 'Vem är du?', en: 'Who are you?' },
    keywords: ['vem', 'who', 'om dig', 'about', 'presentera dig', 'yourself', 'presentera', 'introduce', 'hej', 'hello'],
    answer: {
      sv: 'Jag heter My Brindesjö och är UX/UI-designer och frontendutvecklare med specialisering inom digital tillgänglighet (WCAG) och UX för AI. Jag gillar när saker blir enkla – för alla. Just nu ansvarar jag för frontenden i AI-assistenten Ragnar på Jordbruksverkets AI-labb.',
      en: 'I’m My Brindesjö, a UX/UI designer and frontend developer specialising in digital accessibility (WCAG) and UX for AI. I like it when things get simple – for everyone. Right now I own the frontend of the AI assistant Ragnar at the Swedish Board of Agriculture’s AI lab.',
    },
    view: 'profile',
    followUps: ['ragnar', 'principles', 'background', 'contact'],
  },
  {
    id: 'ragnar',
    icon: 'star',
    question: { sv: 'Vad har du gjort på Jordbruksverket?', en: 'What have you done at the Swedish Board of Agriculture?' },
    keywords: ['ragnar', 'jordbruksverket', 'ai-labb', 'ai lab', 'examensarbete', 'degree project', 'case', 'assistent', 'assistant', 'nuvarande', 'current'],
    answer: {
      sv: 'Mitt största arbete hittills är frontenden i AI-assistenten Ragnar, som hela Jordbruksverket har tillgång till. Jag gjorde den begriplig och trygg för användare utan teknisk bakgrund – från expertgranskning och Figma till React, TypeScript och en WCAG-åtgärdsplan.',
      en: 'My biggest piece of work so far is the frontend of the AI assistant Ragnar, which the whole Swedish Board of Agriculture has access to. I made it understandable and safe for people without a technical background – from expert review and Figma to React, TypeScript and a WCAG action plan.',
    },
    view: 'case',
    images: ['Mood/ai-chatt.webp'],
    followUps: ['principles', 'uxai', 'projects'],
  },
  {
    id: 'principles',
    icon: 'access',
    question: { sv: 'Hur arbetar du med tillgänglighet?', en: 'How do you work with accessibility?' },
    keywords: ['wcag', 'tillgäng', 'accessib', 'a11y', 'skärmläsare', 'screen reader', 'tangentbord', 'keyboard', 'dos', 'inkluder', 'inclusive', 'arbetar', 'arbetssätt', 'how do you work', 'how does she work', 'prioriter', 'priorit'],
    answer: {
      sv: 'Mina prioriteringar är tydliga: tillgängligt först, sedan enkelt, sedan effektivt. På Ragnar analyserade jag tillgängligheten enligt WCAG, tog fram en åtgärdsplan och rättade bristerna själv.',
      en: 'My priorities are clear: accessible first, then simple, then efficient. On Ragnar I audited accessibility against WCAG, wrote an action plan and fixed the issues myself.',
    },
    view: 'principles',
    images: [
      'Mood/fokusram.webp',
      'Mood/punktskrift.webp',
    ],
    followUps: ['ragnar', 'skills'],
  },
  {
    id: 'projects',
    icon: 'folder',
    question: { sv: 'Visa dina projekt', en: 'Show your projects' },
    keywords: ['projekt', 'project', 'portfolio', 'buildboard', 'stalltid', 'todo', 'tidigare', 'earlier', 'skolprojekt', 'school project', 'exempel', 'example', 'visa', 'show', 'arbeten', 'work samples'],
    answer: {
      sv: 'Överst ligger examensarbetet, mitt jobb på Jordbruksverkets AI-labb och ett case om hur den här portfolion är byggd. Under Tidigare projekt hittar du mina skolprojekt från Chas Academy. De visar vägen från skiss och moodboard till prototyp och kod. Öppna ett projekt för att läsa hela caset.',
      en: 'At the top are my degree project, my job at the Swedish Board of Agriculture’s AI lab and a case study on how this portfolio is built. Under Earlier projects you’ll find my school projects from Chas Academy. They show the path from sketch and mood board to prototype and code. Open a project to read the full case study.',
    },
    view: 'projects',
    followUps: ['skills', 'ragnar'],
  },
  {
    id: 'experience',
    icon: 'briefcase',
    question: { sv: 'Var har du jobbat och studerat?', en: 'Where have you worked and studied?' },
    keywords: ['erfarenhet', 'experience', 'jobb', 'job', 'jobbat', 'worked', 'utbild', 'educat', 'skola', 'school', 'chas', 'yh', 'examen', 'vocational', 'kurs', 'course', 'devsecops', 'studer', 'stud', 'cv', 'resume', 'skansen'],
    answer: {
      sv: 'Sedan november 2025 är jag UX/UI-designer och frontendutvecklare på Jordbruksverkets AI-labb. Jag har en YH-examen från Chas Academy med specialisering inom tillgänglighet och läser nu DevSecOps på halvfart.',
      en: 'I have been a UX/UI designer and frontend developer at the Swedish Board of Agriculture’s AI lab since November 2025. I hold a higher vocational degree from Chas Academy specialising in accessibility and am now studying DevSecOps part-time.',
    },
    view: 'experience',
    images: ['Mood/studiebord.webp'],
    followUps: ['skills', 'background'],
  },
  {
    id: 'skills',
    icon: 'code',
    question: { sv: 'Vilka tekniker kan du?', en: 'Which technologies do you know?' },
    keywords: ['teknik', 'tech', 'kompetens', 'skill', 'react', 'typescript', 'javascript', 'figma', 'kod', 'code', 'verktyg', 'tool', 'stack', 'css', 'html', 'kan hon', 'kan du'],
    answer: {
      sv: 'Jag rör mig hela vägen från UX-research och Figma till produktionskod i React och TypeScript. AI-verktyg använder jag för snabba prototyper – men jag granskar alltid resultatet kritiskt.',
      en: 'I cover the whole range from UX research and Figma to production code in React and TypeScript. I use AI tools for fast prototypes – but always review the result critically.',
    },
    view: 'skills',
    images: ['Mood/kod.webp', 'Mood/designduk.webp'],
    followUps: ['projects', 'experience'],
  },
  {
    id: 'background',
    icon: 'leaf',
    question: { sv: 'Vad har hästar med UX att göra?', en: 'What do horses have to do with UX?' },
    keywords: ['häst', 'horse', 'landslag', 'national team', 'vm', 'sportkörning', 'carriage', 'stall', 'stable', 'bakgrund', 'background', 'fritid', 'hobby', 'personlig', 'personal'],
    answer: {
      sv: 'Mer än man tror! Jag har varit hästmänniska sedan jag var åtta år och har arbetat i flera stall, bland annat med praktik på Hovstallet. Som lärling, tävlande och hästskötare i svenska sportkörningslandslaget, på internationella tävlingar och VM 2023, förberedde jag hästar, utrustning och vagnar inför transport och tävling. Hästarna har lärt mig fyra saker som jag använder i UX-arbetet – oavsett om det gäller en häst inför start eller ett gränssnitt inför lansering.',
      en: 'More than you’d think! I have been around horses since I was eight. I have worked in several stables and interned at the Royal Stables. As an apprentice, competitor and horse handler with the Swedish carriage driving team, at international competitions and the 2023 World Championships, I prepared horses, equipment and carriages for transport and competition. Horses have taught me four things I use in my UX work – whether it’s a horse before the start or an interface before launch.',
    },
    view: 'story',
    // Stallbilden är en AI-illustration; fotot på mig är äkta och har därför alt-text (#146)
    images: [
      'Mood/stall.webp',
      { src: 'Me/my.webp', alt: { sv: 'Jag med en häst i en hage', en: 'Me with a horse in a paddock' } },
    ],
    followUps: ['principles', 'experience'],
  },
  {
    id: 'uxai',
    icon: 'cpu',
    question: { sv: 'Vad är UX för AI?', en: 'What is UX for AI?' },
    keywords: ['ux för ai', 'ux for ai', 'prompt', 'llm', 'generativ', 'generative', 'agent'],
    answer: {
      sv: 'UX för AI handlar om att hjälpa användare förstå vad en AI-assistent kan – och inte kan. Jag har arbetat med tydliga roller i en agentvy, en promptbyggare för promptkedjor, en tokenbar i realtid och en dashboard som gör fältkontroller till begripliga rådgivningsbrev. Den här sidan är ett litet exempel: den säger ärligt att svaren är förskrivna.',
      en: 'UX for AI is about helping users understand what an AI assistant can – and cannot – do. I have worked on clear roles in an agent view, a prompt builder for prompt chains, a real-time token bar and a dashboard that turns field inspections into clear advisory letters. This site is a small example: it says honestly that the answers are pre-written.',
    },
    images: [
      'Mood/wireframes.webp',
      'Mood/kundresa.webp',
    ],
    followUps: ['ragnar', 'about-bot'],
  },
  {
    id: 'contact',
    icon: 'mail',
    question: { sv: 'Hur kontaktar jag dig?', en: 'How do I contact you?' },
    keywords: ['kontakt', 'contact', 'mejl', 'mail', 'e-post', 'email', 'anställ', 'hire', 'rekryt', 'recruit', 'linkedin', 'github', 'ring', 'call', 'nå henne', 'nå dig', 'reach'],
    answer: {
      sv: 'Enklast via mejl. Jag är öppen för nya möjligheter och samarbeten!',
      en: 'Easiest by email. I’m open to new opportunities and collaborations!',
    },
    view: 'contact',
    followUps: ['who', 'projects'],
  },
  {
    id: 'match',
    icon: 'match',
    question: { sv: 'Matcha mot en jobbannons', en: 'Match against a job ad' },
    keywords: ['matcha', 'match', 'jobbannons', 'annons', 'job ad', 'job posting', 'passar hon', 'passar du', 'is she a fit', 'are you a fit', 'rekryter', 'recruit'],
    answer: {
      sv: 'Klistra in en jobbannons i skrivfältet, så jämför jag kraven med min erfarenhet – med bevis för varje kompetens och ärliga luckor. Allt sker i din webbläsare, inget skickas eller sparas.',
      en: "Paste a job ad into the message field and I'll compare the requirements with my experience – with evidence for each skill and honest gaps. Everything happens in your browser; nothing is sent or stored.",
    },
    view: 'matchIntro',
    images: ['Mood/jobbannons.webp'],
    followUps: ['skills', 'contact'],
  },
  {
    id: 'xray',
    icon: 'scan',
    question: { sv: 'Hur är sidan byggd?', en: 'How is this site built?' },
    keywords: ['byggd', 'built', 'röntgen', 'x-ray', 'xray', 'landmärk', 'landmark', 'tabbordning', 'tab order', 'rubrikstruktur', 'heading structure', 'hur är sidan', 'this site'],
    answer: {
      sv: 'Jag har byggt sidan i React och Vite, med tillgänglighet från början: landmärken, en logisk rubrikstruktur, tydlig tabbordning och skärmläsarstöd. Varje ändring testas automatiskt mot WCAG 2.2 AA med axe, med tangentbordstester och med Lighthouse. Slå på röntgenläget så ser du strukturen ovanpå gränssnittet. Där kan du också simulera färgblindhet och suddig syn, prova att bara använda tangentbordet och höra sidan läsas upp som en skärmläsare gör.',
      en: 'I built this site with React and Vite, with accessibility from the start: landmarks, a logical heading structure, a clear tab order and screen reader support. Every change is tested automatically against WCAG 2.2 AA with axe, with keyboard tests and with Lighthouse. Turn on X-ray mode to see the structure on top of the interface. There you can also simulate colour blindness and blurred vision, try using only the keyboard and hear the page read the way a screen reader does.',
    },
    view: 'xray',
    images: ['Mood/rontgen.webp'],
    followUps: ['principles', 'skills'],
  },
  {
    id: 'about-bot',
    icon: 'help',
    question: { sv: 'Är det här en riktig AI?', en: 'Is this a real AI?' },
    keywords: ['riktig', 'real', 'bot', 'du en ai', 'you an ai', 'gpt', 'claude', 'fungerar', 'how do you work', 'integritet', 'privacy', 'sparas', 'stored'],
    answer: {
      sv: 'Nej – och det är med flit! Det är varken jag eller en AI som svarar just nu: sidan matchar din fråga mot nyckelord och visar ett svar som jag har skrivit i förväg. Inget du skriver sparas eller skickas någonstans. Att vara ärlig om vad en AI kan och inte kan är en stor del av UX för AI.',
      en: "No – and that's on purpose! It isn't me or an AI answering right now: the site matches your question to keywords and shows an answer I wrote in advance. Nothing you type is stored or sent anywhere. Being honest about what an AI can and cannot do is a big part of UX for AI.",
    },
    followUps: ['uxai', 'who'],
  },
]

export const topicById: Record<string, Topic> = Object.fromEntries(topics.map((tp) => [tp.id, tp]))

export const fallback: Reply & { answer: Bilingual } = {
  answer: {
    sv: 'Den frågan har jag inget förskrivet svar på. Här kan jag bara svara på frågor om min erfarenhet, mina kompetenser och min bakgrund. Prova någon av frågorna nedan, eller mejla mig direkt på my.brindesjo@gmail.com.',
    en: "I don't have a pre-written answer to that. Here I can only answer questions about my experience, skills and background. Try one of the questions below, or email me directly at my.brindesjo@gmail.com.",
  },
  followUps: ['who', 'ragnar', 'contact'],
}

// Svar när någon bifogar en fil. Filen läses aldrig och lämnar inte webbläsaren.
export const attachmentTopic: Reply = {
  id: 'attachment',
  answer: {
    sv: 'Tack för filen! Svaren här är förskrivna, så sidan kan inte läsa bilagor – och filen lämnar aldrig din webbläsare. Vill du att jag tittar på något? Mejla mig gärna.',
    en: "Thanks for the file! The answers here are pre-written, so the site can't read attachments – and the file never leaves your browser. Want me to take a look at something? Feel free to email me.",
  },
  view: 'contact',
  followUps: ['contact', 'about-bot'],
}

// Kort beskrivning på förslagskorten (vilka kort som visas styrs av vald agent)
export const blurbs: Record<string, Bilingual> = {
  who: { sv: 'En kort presentation', en: 'A short introduction' },
  ragnar: { sv: 'AI-assistenten Ragnar', en: 'The AI assistant Ragnar' },
  match: { sv: 'Passar jag för er tjänst?', en: 'Am I a fit for your role?' },
  projects: { sv: 'Projekt från idé till kod', en: 'Projects from idea to code' },
  experience: { sv: 'Arbetsliv och utbildning', en: 'Work and education' },
  contact: { sv: 'Mejl, LinkedIn och GitHub', en: 'Email, LinkedIn and GitHub' },
  principles: { sv: 'WCAG i praktiken', en: 'WCAG in practice' },
  uxai: { sv: 'Begripliga och trygga AI-tjänster', en: 'Understandable, safe AI services' },
  skills: { sv: 'Design, frontend och verktyg', en: 'Design, frontend and tools' },
  xray: { sv: 'Se strukturen med röntgenläget', en: 'See the structure in X-ray mode' },
  background: { sv: 'Från stallet till UX', en: 'From the stables to UX' },
}

// Svar på en inklistrad jobbannons (texten räknas ut i src/features/match/match.ts)
export const matchTopic: Reply = { id: 'match-result', view: 'match', followUps: ['contact', 'ragnar'] }

// Hitta det ämne som matchar flest (och längst) nyckelord
export function findTopic(text: string): Topic | null {
  const q = text.toLowerCase()
  let best: Topic | null = null
  let score = 0
  for (const topic of topics) {
    const s = topic.keywords.reduce((n, k) => n + (q.includes(k) ? k.length : 0), 0)
    if (s > score) { score = s; best = topic }
  }
  return best
}
