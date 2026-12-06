// Kunskapsbas för My-assistenten.
// Ingen riktig AI: frågan matchas mot nyckelord och ett förskrivet svar visas,
// ofta följt av en "vy" (projektkort, tidslinje osv.) från src/components/Views.jsx.

export const topics = [
  {
    id: 'who',
    icon: 'user',
    question: { sv: 'Vem är My?', en: 'Who is My?' },
    keywords: ['vem', 'who', 'om dig', 'about', 'presentera', 'introduce', 'hej', 'hello'],
    answer: {
      sv: 'My Brindesjö är UX/UI-designer och frontendutvecklare med specialisering inom digital tillgänglighet (WCAG) och UX för AI. Hon gillar när saker blir enkla – för alla. Just nu ansvarar hon för frontenden i AI-assistenten Ragnar på Jordbruksverkets AI-labb.',
      en: 'My Brindesjö is a UX/UI designer and frontend developer specialising in digital accessibility (WCAG) and UX for AI. She likes it when things get simple – for everyone. Right now she owns the frontend of the AI assistant Ragnar at the Swedish Board of Agriculture’s AI lab.',
    },
    view: 'profile',
    followUps: ['ragnar', 'principles', 'background', 'contact'],
  },
  {
    id: 'ragnar',
    icon: 'star',
    question: { sv: 'Vad har hon gjort på Jordbruksverket?', en: 'What has she done at Jordbruksverket?' },
    keywords: ['ragnar', 'jordbruksverket', 'ai-labb', 'ai lab', 'examensarbete', 'degree project', 'case', 'assistent', 'assistant', 'nuvarande', 'current'],
    answer: {
      sv: 'Hennes största arbete hittills är AI-assistenten Ragnar, som cirka 1 800 medarbetare har tillgång till. Hon gjorde den begriplig och trygg för medarbetare utan teknisk bakgrund – från expertgranskning och Figma till React, TypeScript och en WCAG-åtgärdsplan.',
      en: 'Her biggest piece of work so far is the AI assistant Ragnar, which about 1,800 employees have access to. She made it understandable and safe for employees without a technical background – from expert review and Figma to React, TypeScript and a WCAG action plan.',
    },
    view: 'case',
    followUps: ['principles', 'uxai', 'projects'],
  },
  {
    id: 'principles',
    icon: 'access',
    question: { sv: 'Hur arbetar hon med tillgänglighet?', en: 'How does she work with accessibility?' },
    keywords: ['wcag', 'tillgäng', 'accessib', 'a11y', 'skärmläsare', 'screen reader', 'tangentbord', 'keyboard', 'dos', 'inkluder', 'inclusive', 'arbetar', 'arbetssätt', 'how do you work', 'how does she work', 'prioriter', 'priorit'],
    answer: {
      sv: 'Hennes prioriteringar är tydliga: tillgängligt först, sedan enkelt, sedan effektivt. På Ragnar analyserade hon tillgängligheten enligt WCAG, tog fram en åtgärdsplan och rättade bristerna själv.',
      en: 'Her priorities are clear: accessible first, then simple, then efficient. On Ragnar she audited accessibility against WCAG, wrote an action plan and fixed the issues herself.',
    },
    view: 'principles',
    images: [
      { src: 'Mood/fokusram.webp', alt: { sv: 'Händer skriver på en laptop med ett formulär där ett fält har en tydlig fokusram. Bredvid ligger en checklista för tillgänglighet.', en: 'Hands typing on a laptop showing a form where one field has a clearly visible focus outline, next to an accessibility checklist.' } },
      { src: 'Mood/punktskrift.webp', alt: { sv: 'En punktskriftsdisplay framför en laptop, med hörlurar bredvid, på ett ljust skrivbord.', en: 'A braille display in front of a laptop, with headphones beside it, on a light desk.' } },
    ],
    followUps: ['ragnar', 'skills'],
  },
  {
    id: 'projects',
    icon: 'folder',
    question: { sv: 'Visa hennes projekt', en: 'Show her projects' },
    keywords: ['projekt', 'project', 'portfolio', 'buildboard', 'stalltid', 'todo', 'exempel', 'example', 'visa', 'show', 'arbeten', 'work samples'],
    answer: {
      sv: 'Här är fler arbeten – från skiss och moodboard till prototyp och kod. Öppna ett projekt för att läsa hela caset.',
      en: 'Here is more work – from sketch and mood board to prototype and code. Open a project to read the full case.',
    },
    view: 'projects',
    followUps: ['skills', 'ragnar'],
  },
  {
    id: 'experience',
    icon: 'briefcase',
    question: { sv: 'Var har hon jobbat och studerat?', en: 'Where has she worked and studied?' },
    keywords: ['erfarenhet', 'experience', 'jobb', 'job', 'jobbat', 'worked', 'utbild', 'educat', 'skola', 'school', 'chas', 'yh', 'examen', 'kurs', 'course', 'devsecops', 'studer', 'stud', 'cv', 'resume', 'skansen'],
    answer: {
      sv: 'My är UX/UI-designer och frontendutvecklare på Jordbruksverkets AI-labb sedan november 2025. Hon har en YH-examen från Chas Academy med specialisering inom tillgänglighet och läser nu DevSecOps på halvfart.',
      en: 'My has been a UX/UI designer and frontend developer at the Swedish Board of Agriculture’s AI lab since November 2025. She holds a higher vocational degree from Chas Academy specialising in accessibility and is now studying DevSecOps part-time.',
    },
    view: 'experience',
    followUps: ['skills', 'background'],
  },
  {
    id: 'skills',
    icon: 'code',
    question: { sv: 'Vilka tekniker kan hon?', en: 'Which technologies does she know?' },
    keywords: ['teknik', 'tech', 'kompetens', 'skill', 'react', 'typescript', 'javascript', 'figma', 'kod', 'code', 'verktyg', 'tool', 'stack', 'css', 'html', 'kan hon', 'kan du'],
    answer: {
      sv: 'Hon rör sig hela vägen från UX-research och Figma till produktionskod i React och TypeScript. AI-verktyg använder hon för snabba prototyper – men granskar alltid resultatet kritiskt.',
      en: 'She covers the whole range from UX research and Figma to production code in React and TypeScript. She uses AI tools for fast prototypes – but always reviews the result critically.',
    },
    view: 'skills',
    followUps: ['projects', 'experience'],
  },
  {
    id: 'background',
    icon: 'leaf',
    question: { sv: 'Vad har hästar med UX att göra?', en: 'What do horses have to do with UX?' },
    keywords: ['häst', 'horse', 'landslag', 'national team', 'vm', 'sportkörning', 'carriage', 'stall', 'stable', 'bakgrund', 'background', 'fritid', 'hobby', 'personlig', 'personal'],
    answer: {
      sv: 'Mer än man tror! My har varit hästmänniska sedan hon var åtta år. Hon har arbetat som hästskötare i flera stall och gjort praktik på Hovstallet. Som lärling och groom i svenska sportkörningslandslaget, på internationella tävlingar och VM 2023, förberedde hon hästar, utrustning och vagnar inför transport och tävling. Hästarna har lärt henne fyra saker som hon använder i UX-arbetet – oavsett om det gäller en häst inför start eller ett gränssnitt inför lansering.',
      en: 'More than you’d think! My has been around horses since she was eight. She has worked in several stables and interned at the Royal Stables. As an apprentice groom with the Swedish carriage driving team, at international competitions and the 2023 World Championships, she prepared horses, equipment and carriages for transport and competition. Horses have taught her four things she uses in her UX work – whether it’s a horse before the start or an interface before launch.',
    },
    view: 'story',
    images: [
      { src: 'Mood/stall.webp', alt: { sv: 'Körsele och tömmar som hänger på krokar i ett stall, med en körvagn i bakgrunden.', en: 'Driving harness and reins hanging on hooks in a stable, with a carriage in the background.' } },
    ],
    followUps: ['principles', 'experience'],
  },
  {
    id: 'uxai',
    icon: 'cpu',
    question: { sv: 'Vad är UX för AI?', en: 'What is UX for AI?' },
    keywords: ['ux för ai', 'ux for ai', 'prompt', 'llm', 'generativ', 'generative', 'agent'],
    answer: {
      sv: 'UX för AI handlar om att hjälpa användare förstå vad en AI-assistent kan – och inte kan. My har arbetat med tydliga roller i en agentvy, en promptbyggare för promptkedjor, en tokenbar i realtid och en dashboard som gör fältkontroller till begripliga rådgivningsbrev. Det här gränssnittet är ett litet exempel: det säger ärligt att det bara kan förskrivna svar.',
      en: 'UX for AI is about helping users understand what an AI assistant can – and cannot – do. My has worked on clear roles in an agent view, a prompt builder for prompt chains, a real-time token bar and a dashboard that turns field inspections into clear advisory letters. This interface is a small example: it honestly says it only knows pre-written answers.',
    },
    images: [
      { src: 'Mood/wireframes.webp', alt: { sv: 'Ett uppslaget skissblock med blyertsskisser av ett chattgränssnitt, omgivet av post-it-lappar och en penna.', en: 'An open sketchbook with pencil wireframes of a chat interface, surrounded by sticky notes and a pencil.' } },
      { src: 'Mood/kundresa.webp', alt: { sv: 'En vägg med post-it-lappar och utskrivna chattskärmar som bildar en kundresa. En hand pekar med en penna.', en: 'A wall of sticky notes and printed chat screens forming a user journey, with a hand pointing with a marker.' } },
    ],
    followUps: ['ragnar', 'about-bot'],
  },
  {
    id: 'contact',
    icon: 'mail',
    question: { sv: 'Hur kontaktar jag henne?', en: 'How do I contact her?' },
    keywords: ['kontakt', 'contact', 'mejl', 'mail', 'e-post', 'email', 'anställ', 'hire', 'rekryt', 'recruit', 'linkedin', 'github', 'ring', 'call', 'nå henne', 'reach'],
    answer: {
      sv: 'Enklast via mejl. Hon är öppen för nya möjligheter och samarbeten!',
      en: 'Easiest by email. She is open to new opportunities and collaborations!',
    },
    view: 'contact',
    followUps: ['who', 'projects'],
  },
  {
    id: 'match',
    icon: 'match',
    question: { sv: 'Matcha mot en jobbannons', en: 'Match against a job ad' },
    keywords: ['matcha', 'match', 'jobbannons', 'annons', 'job ad', 'job posting', 'passar hon', 'is she a fit', 'rekryter', 'recruit'],
    answer: {
      sv: 'Klistra in en jobbannons i skrivfältet, så jämför jag kraven med Mys erfarenhet – med bevis för varje kompetens och ärliga luckor. Allt sker i din webbläsare, inget skickas eller sparas.',
      en: "Paste a job ad into the message field and I'll compare the requirements with My's experience – with evidence for each skill and honest gaps. Everything happens in your browser; nothing is sent or stored.",
    },
    view: 'matchIntro',
    followUps: ['skills', 'contact'],
  },
  {
    id: 'xray',
    icon: 'scan',
    question: { sv: 'Hur är sidan byggd?', en: 'How is this site built?' },
    keywords: ['byggd', 'built', 'röntgen', 'x-ray', 'xray', 'landmärk', 'landmark', 'tabbordning', 'tab order', 'rubrikstruktur', 'heading structure', 'hur är sidan', 'this site'],
    answer: {
      sv: 'Sidan är byggd i React och Vite, med tillgänglighet från början: landmärken, en logisk rubrikstruktur, tydlig tabbordning och skärmläsarstöd. Varje ändring testas automatiskt mot WCAG 2.2 AA med axe, med tangentbordstester och med Lighthouse. Slå på röntgenläget så ser du strukturen ovanpå gränssnittet. Där kan du också simulera färgblindhet och suddig syn, prova att bara använda tangentbordet och höra sidan läsas upp som en skärmläsare gör.',
      en: 'The site is built with React and Vite, with accessibility from the start: landmarks, a logical heading structure, a clear tab order and screen reader support. Every change is tested automatically against WCAG 2.2 AA with axe, with keyboard tests and with Lighthouse. Turn on X-ray mode to see the structure on top of the interface. There you can also simulate colour blindness and blurred vision, try using only the keyboard and hear the page read the way a screen reader does.',
    },
    view: 'xray',
    followUps: ['principles', 'skills'],
  },
  {
    id: 'about-bot',
    icon: 'help',
    question: { sv: 'Är du en riktig AI?', en: 'Are you a real AI?' },
    keywords: ['riktig', 'real', 'bot', 'du en ai', 'you an ai', 'gpt', 'claude', 'fungerar', 'how do you work', 'integritet', 'privacy', 'sparas', 'stored'],
    answer: {
      sv: 'Nej – och det är med flit! Jag matchar din fråga mot nyckelord och visar ett svar som My har skrivit. Inget du skriver sparas eller skickas någonstans. Att vara ärlig om vad en AI kan och inte kan är en stor del av UX för AI.',
      en: "No – and that's on purpose! I match your question to keywords and show an answer My has written. Nothing you type is stored or sent anywhere. Being honest about what an AI can and cannot do is a big part of UX for AI.",
    },
    followUps: ['uxai', 'who'],
  },
]

export const topicById = Object.fromEntries(topics.map((tp) => [tp.id, tp]))

export const fallback = {
  answer: {
    sv: 'Det vet jag tyvärr inte – jag kan bara svara på frågor om Mys erfarenhet, kompetenser och bakgrund. Prova någon av frågorna nedan, eller mejla My direkt på my.brindesjo@gmail.com.',
    en: "Sorry, I don't know that – I can only answer questions about My's experience, skills and background. Try one of the questions below, or email My directly at my.brindesjo@gmail.com.",
  },
  followUps: ['who', 'ragnar', 'contact'],
}

// Svar när någon bifogar en fil. Filen läses aldrig och lämnar inte webbläsaren.
export const attachmentTopic = {
  id: 'attachment',
  answer: {
    sv: 'Tack för filen! Jag är en enkel assistent med förskrivna svar, så jag kan inte läsa bilagor – och filen lämnar aldrig din webbläsare. Vill du att My ska titta på något? Mejla henne gärna.',
    en: "Thanks for the file! I'm a simple assistant with pre-written answers, so I can't read attachments – and the file never leaves your browser. Want My to take a look at something? Feel free to email her.",
  },
  view: 'contact',
  followUps: ['contact', 'about-bot'],
}

// Startsidans förslagskort, med en kort beskrivning
// Kort beskrivning på förslagskorten (vilka kort som visas styrs av vald agent)
export const blurbs = {
  who: { sv: 'En kort presentation', en: 'A short introduction' },
  ragnar: { sv: 'AI-assistenten Ragnar', en: 'The AI assistant Ragnar' },
  match: { sv: 'Passar hon för er tjänst?', en: 'Is she a fit for your role?' },
  projects: { sv: 'Fall från idé till kod', en: 'Cases from idea to code' },
  experience: { sv: 'Arbetsliv och utbildning', en: 'Work and education' },
  contact: { sv: 'Mejl, LinkedIn och GitHub', en: 'Email, LinkedIn and GitHub' },
  principles: { sv: 'WCAG i praktiken', en: 'WCAG in practice' },
  uxai: { sv: 'Begripliga och trygga AI-tjänster', en: 'Understandable, trustworthy AI' },
  skills: { sv: 'Design, frontend och verktyg', en: 'Design, frontend and tools' },
  xray: { sv: 'Se strukturen med röntgenläget', en: 'See the structure in X-ray mode' },
  background: { sv: 'Från stallet till UX', en: 'From the stables to UX' },
}

// Svar på en inklistrad jobbannons (texten räknas ut i src/data/match.js)
export const matchTopic = { id: 'match-result', view: 'match', followUps: ['contact', 'ragnar'] }

// Hitta det ämne som matchar flest (och längst) nyckelord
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
