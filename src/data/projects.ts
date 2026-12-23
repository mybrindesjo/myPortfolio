import type { Bilingual, Color, ColorGroup, Project } from '../types.ts'

// Projekten. Lägg till ett nytt genom att lägga bilder i public/img/<Mapp>/
// och ett nytt objekt i listan nedan – sidan skapas automatiskt.

const stalltidFigma = 'https://www.figma.com/proto/1mlhuHdmKI0ZTOGpLe5vM3/Stalltid-app-v.1.1-(Copy)'
const stalltidFinal = 'https://www.figma.com/proto/8mIqncMmlUloP5YrlgQa56/Projekt%3A-Stalltid'
const buildboardFigma = 'https://www.figma.com/proto/cFL0eoW7QybS4o2u7VCdPo/My-Brindesj%C3%B6---VG-uppgift--Copy-?node-id=28-11209&t=s0hpPlc9p4N1rRH8-1'
// Rubriker för förhandsvisningarna (src/components/project/Preview.tsx)
const tryPrototype: Bilingual = { sv: 'Prova prototypen', en: 'Try the prototype' }
const trySite = { sv: 'Prova sidan', en: 'Try the site' }
// Märkning för projekten som gjordes under utbildningen
const school = { sv: 'Skolprojekt · Chas Academy', en: 'School project · Chas Academy' }
// Färggrupper som återkommer i flera projekt
const c = (hex: string, sv: string, en: string): Color => ({ hex, name: { sv, en } })
const brand = { sv: 'Varumärkesfärger', en: 'Brand colours' }
const info = { sv: 'Informationsfärger', en: 'Information colours' }
const neutral = (dark: string): ColorGroup => ({
  name: { sv: 'Neutrala färger', en: 'Neutral colours' },
  colors: [c(dark, 'Svart', 'Black'), c('#969696', 'Grå', 'Grey'), c('#FFFFFF', 'Vit', 'White')],
})

const range = (folder: string, from: number, to: number, ext = 'webp') =>
  Array.from({ length: to - from + 1 }, (_, i) => `${folder}/photo${from + i}.${ext}`)

export const projects: Project[] = [
  // Examensarbetet och jobbet: inga skärmdumpar från Ragnar (#125). Examensarbetet visar Ragnars
  // logotyp (Mys bild och beslut, #197) och jobbet Jordbruksverkets, så att det syns var jag har arbetat (#134)
  {
    slug: 'ai-for-alla',
    name: { sv: 'AI för alla', en: 'AI for everyone' },
    icon: 'graduation',
    logo: 'Ragnar/logo.webp',
    color: '#c1ddb2', // logotypens egen bakgrund
    type: { sv: 'Examensarbete · UX/UI och frontend', en: 'Degree project · UX/UI and frontend' },
    context: { sv: 'Examensarbete · Jordbruksverket', en: 'Degree project · Swedish Board of Agriculture' },
    summary: {
      sv: 'Mitt examensarbete om hur gränssnittet i en intern AI-assistent kan göra AI begriplig och trygg.',
      en: 'My degree project on how the interface of an internal AI assistant can make AI understandable and safe.',
    },
    intro: {
      sv: 'Mitt examensarbete på Chas Academy 2026, gjort på sex veckor åt Jordbruksverkets AI-labb. Jag undersökte hur gränssnittet i myndighetens interna AI-assistent Ragnar kan göra AI begriplig, trygg och användbar för medarbetare utan teknisk bakgrund – och byggde förbättringarna själv i React och TypeScript.',
      en: 'My degree project at Chas Academy in 2026, done in six weeks for the Swedish Board of Agriculture’s AI lab. I explored how the interface of the agency’s internal AI assistant Ragnar can make AI understandable, safe and useful for employees without a technical background – and built the improvements myself in React and TypeScript.',
    },
    tools: [{ sv: 'Expertgranskning', en: 'Expert review' }, 'React', 'TypeScript', 'JavaScript', 'HTML & CSS', 'Vite', 'WCAG', { sv: 'UX för AI', en: 'UX for AI' }],
    sections: [
      {
        title: { sv: 'Frågeställningar', en: 'Research questions' },
        text: [
          {
            sv: 'Hur kan gränssnittet i en intern AI-assistent göra AI-funktioner mer begripliga för användare utan teknisk bakgrund?',
            en: 'How can the interface of an internal AI assistant make AI features easier to understand for users without a technical background?',
          },
          {
            sv: 'Hur kan UX/UI-design ge ökad trygghet, bättre orientering och en känsla av kontroll i ett AI-baserat system?',
            en: 'How can UX/UI design create a greater sense of security, better orientation and a sense of control in an AI-based system?',
          },
          {
            sv: 'Hur påverkar frontendens tekniska struktur möjligheten att skapa ett konsekvent och hållbart gränssnitt?',
            en: 'How does the technical structure of the frontend affect the ability to create a consistent and sustainable interface?',
          },
        ],
      },
      {
        title: { sv: 'Metod', en: 'Method' },
        text: [
          {
            sv: 'Jag gjorde en expertgranskning av det befintliga gränssnittet utifrån etablerade principer för användbarhet. Den gav fyra prioriterade områden: återkoppling i chatten, tydligare navigation, enklare promptverktyg och bättre tillgänglighet.',
            en: 'I carried out an expert review of the existing interface based on established usability principles. It pointed to four priority areas: feedback in the chat, clearer navigation, easier prompt tools and better accessibility.',
          },
          {
            sv: 'Sedan arbetade jag iterativt: analys, design, kod och granskning om och om igen. Principen var att visa och vägleda i stället för att dölja – jag tog inte bort några funktioner. Jag gjorde inga fullskaliga användartester, så resultatet visar bättre förutsättningar snarare än uppmätta effekter.',
            en: 'Then I worked iteratively: analysis, design, code and review, again and again. The principle was to show and guide instead of hiding – I didn’t remove any features. I didn’t run full-scale user tests, so the result shows better conditions rather than measured effects.',
          },
        ],
      },
      {
        title: { sv: 'Det här byggde jag', en: 'What I built' },
        text: [
          {
            sv: 'En tokenbar i realtid, uppdelad per kategori, som visar hur mycket av kontextfönstret samtalet använder – och antalet tokens för varje meddelande. Så blir AI:n ingen svart låda.',
            en: 'A real-time token bar, split by category, that shows how much of the context window the conversation uses – plus the number of tokens for each message. That way the AI is not a black box.',
          },
          {
            sv: 'Temporär chatt bytte namn till Inkognito chatt, med en ruta som förklarar vad läget innebär. Ett ord kan ändra hur tryggt det känns.',
            en: 'Temporary chat was renamed Incognito chat, with a box that explains what the mode means. One word can change how safe it feels.',
          },
          {
            sv: 'En canvas som sidopanel för att redigera och förhandsgranska längre texter, preferenser och promptar direkt i skrivfältet och en inställningssida i tre grupper: Utseende, Kommunikation och AI-beteende.',
            en: 'A canvas side panel for editing and previewing longer texts, preferences and prompts right in the input field, and a settings page in three groups: Appearance, Communication and AI behaviour.',
          },
          {
            sv: 'Ett bibliotek som samlar fem verktyg på ett ställe, en promptbyggare för promptkedjor och en agentvy med fem agenter, var och en med en tydlig roll.',
            en: 'A library that gathers five tools in one place, a prompt builder for prompt chains and an agent view with five agents, each with a clear role.',
          },
          {
            sv: 'En egen återanvändbar modul för tangentbordsnavigering, fokushantering och meddelanden till skärmläsare – och en omstrukturerad kodbas med tydligare mappar och enhetliga namn.',
            en: 'A reusable module for keyboard navigation, focus management and screen reader announcements – and a restructured codebase with clearer folders and consistent names.',
          },
        ],
      },
      {
        title: { sv: 'Lärdomar', en: 'Lessons' },
        text: [
          {
            sv: 'Bra design kräver förståelse för det tekniska sammanhanget. Ord är en del av användarupplevelsen. Tillgänglighet måste finnas med från början, inte läggas på i efterhand. Och en välstrukturerad kodbas är också kommunikation – med nästa utvecklare.',
            en: 'Good design requires an understanding of the technical context. Words are part of the user experience. Accessibility has to be there from the start, not added afterwards. And a well-structured codebase is communication too – with the next developer.',
          },
          {
            sv: 'Nästa steg som jag föreslog: användartester med medarbetare från olika delar av organisationen, en fullständig WCAG-granskning och agenter för myndighetens egna verksamhetsområden.',
            en: 'The next steps I suggested: user tests with employees from different parts of the organisation, a full WCAG audit and agents for the agency’s own areas of work.',
          },
        ],
      },
    ],
  },
  {
    slug: 'ai-labbet',
    name: { sv: 'Jordbruksverkets AI-labb', en: 'Swedish Board of Agriculture AI lab' },
    logo: 'CompanyLogo/jordbruksverket.webp',
    color: '#2e6149',
    type: { sv: 'Arbete · UX/UI och frontend', en: 'Work · UX/UI and frontend' },
    context: { sv: 'Arbete · AI-labbet', en: 'Work · AI lab' },
    summary: {
      sv: 'Mitt arbete med frontenden i AI-assistenten Ragnar, som hela Jordbruksverket har tillgång till.',
      en: 'My work on the frontend of the AI assistant Ragnar, which the whole Swedish Board of Agriculture has access to.',
    },
    intro: {
      sv: 'Jag har varit på Jordbruksverkets AI-labb i Jönköping (hybrid) sedan november 2025 – först på LIA och med examensarbetet, sedan på ett vikariat. Där ansvarar jag för frontenden i Ragnar, Jordbruksverkets AI-assistent som alla medarbetare har tillgång till. Den lanserades i oktober 2025 och körs på myndighetens egna servrar, så att även känsliga uppgifter kan hanteras säkert.',
      en: 'I have been at the Swedish Board of Agriculture’s AI lab in Jönköping (hybrid) since November 2025 – first as an intern doing my degree project, then in a fixed-term position. There I own the frontend of Ragnar, the agency’s AI assistant, which every employee has access to. It launched in October 2025 and runs on the agency’s own servers, so even sensitive information can be handled securely.',
    },
    tools: ['React', 'TypeScript', 'JavaScript', 'HTML & CSS', 'Vite', 'GitLab', 'Figma', 'WCAG', { sv: 'UX för AI', en: 'UX for AI' }, 'API'],
    sections: [
      {
        title: { sv: 'Frontend för Ragnar', en: 'Frontend for Ragnar' },
        text: [
          {
            sv: 'Jag bygger vidare på det jag började med i examensarbetet, bland annat en integrerad canvas med diff mellan versioner.',
            en: 'I continue building on what I started in my degree project, including an integrated canvas with diffs between versions.',
          },
          {
            sv: 'Jag analyserade tillgängligheten enligt WCAG, tog fram en åtgärdsplan och rättade bristerna själv.',
            en: 'I audited accessibility against WCAG, wrote an action plan and fixed the issues myself.',
          },
        ],
      },
      {
        title: { sv: 'Rådgivningsbrev med generativ AI', en: 'Advisory letters with generative AI' },
        text: [
          {
            sv: 'Jag har byggt en dashboard för en generativ AI-lösning som gör fältkontroller till begripliga rådgivningsbrev.',
            en: 'I built a dashboard for a generative AI solution that turns field inspections into clear advisory letters.',
          },
        ],
      },
      {
        title: { sv: 'Öppen källkod och handledning av praktikanter', en: 'Open source and supervising interns' },
        text: [
          {
            sv: 'Jag bidrog till en öppen källkodsversion av AI-assistenten och handledde praktikanter.',
            en: 'I contributed to an open-source version of the AI assistant and supervised interns.',
          },
        ],
      },
    ],
  },
  // Sidan själv som case (#174). Ärligt om vad AI-agenterna gör och vad jag gör
  {
    slug: 'portfolio',
    name: { sv: 'Den här portfolion', en: 'This portfolio' },
    icon: 'code',
    type: { sv: 'Eget projekt · Frontend och tillgänglighet', en: 'Personal project · Frontend and accessibility' },
    context: { sv: 'Eget projekt · mybrindesjo.se', en: 'Personal project · mybrindesjo.se' },
    summary: {
      sv: 'Hur den här sidan är byggd: design, teknik, tillgänglighet, kvalitet och mitt arbete med AI-agenter.',
      en: 'How this site is built: design, technology, accessibility, quality and my work with AI agents.',
    },
    intro: {
      sv: 'Portfolion visar hur jag arbetar med frontend och tillgänglighet. Den ser ut som en chatt med en AI-assistent, eftersom UX för AI är det jag arbetar med, och varje ändring testas automatiskt för tillgänglighet innan den når sidan.',
      en: 'This portfolio shows how I work with frontend and accessibility. It looks like a chat with an AI assistant, because UX for AI is what I work with, and every change is tested automatically for accessibility before it reaches the site.',
    },
    tools: ['React', 'TypeScript', 'Vite', 'Playwright', 'axe', 'Lighthouse', 'GitHub Actions', 'Claude Code'],
    sections: [
      {
        title: { sv: 'Idé och design', en: 'Idea and design' },
        text: [
          {
            sv: 'Sidan ser ut som en chatt med en AI-assistent. Svaren är skrivna i förväg och hämtas i webbläsaren, så inget skickas till en språkmodell. Den som hellre vill skumma kan läsa allt på översikten.',
            en: 'The site looks like a chat with an AI assistant. The answers are written in advance and loaded in the browser, so nothing is sent to a language model. Anyone who prefers to skim can read everything on the overview.',
          },
        ],
      },
      {
        title: { sv: 'Teknik', en: 'Technology' },
        text: [
          {
            sv: 'React, TypeScript och Vite, publicerat på GitHub Pages. Allt innehåll finns på svenska och engelska och ligger i egna datafiler, skilt från komponenterna.',
            en: 'React, TypeScript and Vite, published on GitHub Pages. All content is in Swedish and English and lives in its own data files, separate from the components.',
          },
        ],
      },
      {
        title: { sv: 'Tillgänglighet', en: 'Accessibility' },
        text: [
          {
            sv: 'Sidan ska klara WCAG 2.2 AA: allt går att använda med tangentbord, fokus syns alltid och sidan fungerar med skärmläsare, i högkontrastläge och utan animationer. Röntgenläget visar strukturen ovanpå gränssnittet.',
            en: 'The site aims to meet WCAG 2.2 AA: everything works with a keyboard, focus is always visible, and the site works with screen readers, in high contrast mode and with reduced motion. X-ray mode shows the structure on top of the interface.',
          },
        ],
      },
      {
        title: { sv: 'Kvalitet', en: 'Quality' },
        text: [
          {
            sv: 'Drygt 80 automatiska tester i Playwright körs i dator- och mobilvy, med axe för tillgänglighet. Lighthouse kräver full poäng i tillgänglighet. Testerna körs vid varje pull request, och en ändring slås bara ihop när allt är grönt.',
            en: 'More than 80 automated Playwright tests run in desktop and mobile views, with axe for accessibility. Lighthouse requires a perfect accessibility score. The tests run on every pull request, and a change is only merged when everything passes.',
          },
        ],
      },
      {
        title: { sv: 'Arbetssätt med AI-agenter', en: 'Working with AI agents' },
        text: [
          {
            sv: 'Jag beskriver vad jag vill ha, och Claude Code skriver ett issue med beskrivning och checklista. AI-agenter skriver sedan koden på en egen branch, och andra agenter granskar tillgänglighet och text. Jag bestämmer vad som ska göras, granskar resultatet och godkänner varje pull request – inget når sidan utan mitt godkännande.',
            en: 'I describe what I want, and Claude Code writes an issue with a description and a checklist. AI agents then write the code on their own branch, and other agents review accessibility and text. I decide what to do, review the result and approve every pull request – nothing reaches the site without my approval.',
          },
          {
            sv: 'Hittills har det blivit över 100 issues och över 90 pull requests.',
            en: 'So far that adds up to more than 100 issues and more than 90 pull requests.',
          },
        ],
        links: [{ label: { sv: 'Koden på GitHub', en: 'The code on GitHub' }, href: 'https://github.com/mybrindesjo/myPortfolio' }],
      },
    ],
  },
  {
    slug: 'buildboard',
    earlier: true,
    name: 'BuildBoard',
    logo: 'BuildBoard/logo.webp',
    color: '#242424',
    type: { sv: 'UX/UI · Webbverktyg', en: 'UX/UI · Web tool' },
    context: school,
    summary: {
      sv: 'Ett interaktivt webbverktyg som stärker samarbete och självledarskap i team.',
      en: 'An interactive web tool that strengthens collaboration and self-leadership in teams.',
    },
    intro: {
      sv: 'BuildBoard är ett interaktivt och responsivt webbverktyg som är designat för att stärka samarbete och självledarskap inom team. Syftet är att göra teamutveckling mer tillgänglig, engagerande och kontinuerlig – både digitalt och fysiskt.',
      en: 'BuildBoard is an interactive and responsive web tool designed to strengthen collaboration and self-leadership within teams. The purpose is to make team development more accessible, engaging and continuous – both digitally and physically.',
    },
    tools: ['Figma', 'Wireframing', { sv: 'Prototyper', en: 'Prototyping' }, { sv: 'Användartester', en: 'Usability testing' }, { sv: 'Visuell design', en: 'Visual design' }],
    sections: [
      {
        title: { sv: 'Skiss och planering', en: 'Sketch and planning' },
        text: [
          {
            sv: 'Jag började med användartester och lo-fi-skisser för att utforska idéer och förstå användarnas behov. Sedan tog jag fram mid-fi-skisser som jag testade och förbättrade utifrån feedback. Till sist gjorde jag en hi-fi-prototyp i Figma.',
            en: 'I started with user tests and lo-fi sketches to explore ideas and understand user needs. I then made mid-fi sketches, which I tested and improved based on feedback. Finally, I built a hi-fi prototype in Figma.',
          },
        ],
        images: ['BuildBoard/sketch.webp'],
      },
      {
        title: { sv: 'Design', en: 'Design' },
        text: [
          {
            sv: 'Jag gjorde en moodboard för färg och typografi för att hitta rätt stämning. Mjuka, stilrena färger och lättlästa typsnitt ger ett inbjudande och harmoniskt intryck.',
            en: 'I made a colour and typography mood board to find the right mood. Soft, clean colours and readable fonts give an inviting, harmonious impression.',
          },
        ],
        palette: [
          { name: brand, colors: [c('#AD45D3', 'Lila', 'Purple'), c('#B3B9CC', 'Blågrå', 'Blue-grey'), c('#2D2F3D', 'Mörkblå', 'Dark blue')] },
          neutral('#1C1C1E'),
          { name: info, colors: [c('#D1424E', 'Röd', 'Red'), c('#E3C542', 'Gul', 'Yellow'), c('#58C045', 'Grön', 'Green'), c('#396AF6', 'Blå', 'Blue')] },
        ],
      },
      {
        title: { sv: 'Prototyp', en: 'Prototype' },
        text: [
          {
            sv: 'En luftig och modern design där ljusa ytor kombineras med tydlig typografi och mjuka former för en inbjudande, professionell och lättnavigerad upplevelse.',
            en: 'An airy, modern design where light surfaces are combined with clear typography and soft shapes for an inviting, professional and easy-to-navigate experience.',
          },
        ],
        links: [
          { label: { sv: 'Se prototypen i Figma', en: 'View the prototype in Figma' }, href: buildboardFigma },
        ],
        preview: { type: 'figma', url: buildboardFigma, label: tryPrototype },
        images: range('BuildBoard', 1, 3),
      },
    ],
  },
  {
    slug: 'stalltid',
    earlier: true,
    name: 'Stalltid',
    logo: 'Stalltid/logo.webp',
    color: '#133a0d',
    type: { sv: 'UX/UI · App', en: 'UX/UI · App' },
    context: school,
    summary: {
      sv: 'En app för att boka hästupplevelser – från skiss till tre färgteman och en slutgiltig design.',
      en: 'An app for booking horse experiences – from sketch to three colour themes and a final design.',
    },
    intro: {
      sv: 'En fiktiv app för bokning av hästupplevelser. Vem har inte velat fly vardagen och uppleva mysig turridning med våra fyrbenta vänner? Perfekt möjlighet att varva ner, tanka energi och återhämta sig.',
      en: "A fictional app for booking horse experiences. Who hasn't wanted to escape everyday life and enjoy a cosy trail ride with our four-legged friends? A perfect opportunity to unwind, recharge and recover.",
    },
    tools: ['Figma', 'Wireframing', { sv: 'Logotypdesign', en: 'Logo design' }, { sv: 'Grupparbete', en: 'Teamwork' }, { sv: 'Visuell design', en: 'Visual design' }],
    sections: [
      {
        title: { sv: 'Skiss och planering', en: 'Sketch and planning' },
        text: [
          {
            sv: 'Vi började med skisser i Figma för att få en överblick över hur appen skulle se ut. Sedan gjorde vi wireframes för att planera layout och funktioner, med en enkel och tydlig navigering.',
            en: 'We started with sketches in Figma to get an overview of how the app would look. We then made wireframes to plan layout and features, with simple, clear navigation.',
          },
        ],
        images: ['Stalltid/sketchmobile.webp', 'Stalltid/sketchdesktop.webp'],
      },
      {
        title: { sv: 'Färg och typografi', en: 'Colour and typography' },
        text: [
          {
            sv: 'Vi gjorde en moodboard för att hitta rätt stämning. Mjuka, naturnära färger och lättlästa typsnitt ger ett inbjudande och harmoniskt intryck.',
            en: 'We made a mood board to find the right mood. Soft, nature-inspired colours and legible fonts give an inviting, harmonious impression.',
          },
        ],
        palette: [
          { name: brand, colors: [c('#527C57', 'Mossgrön', 'Moss green'), c('#E5C344', 'Gul', 'Yellow'), c('#B58760', 'Brun', 'Brown'), c('#B7A98D', 'Beige', 'Beige')] },
          neutral('#1B1A1D'),
          { name: info, colors: [c('#D1434C', 'Röd', 'Red'), c('#EE883F', 'Orange', 'Orange'), c('#59C145', 'Grön', 'Green'), c('#3868F7', 'Blå', 'Blue')] },
        ],
        images: ['Stalltid/typescript.webp'],
      },
      {
        title: { sv: 'Tema: vit och blå', en: 'Theme: white and blue' },
        text: [
          {
            sv: 'En ren och modern design där vitt och blått ger ett intryck av stabilitet, harmoni och enkelhet. Blått förstärker känslan av trygghet, medan den vita bakgrunden ger tydlighet.',
            en: 'A clean, modern design where white and blue give an impression of stability, harmony and simplicity. Blue reinforces a sense of security, while the white background adds clarity.',
          },
        ],
        links: [{ label: { sv: 'Se prototypen', en: 'View the prototype' }, href: `${stalltidFigma}?page-id=18%3A2&node-id=18-272&p=f&scaling=scale-down&content-scaling=fixed` }],
        images: range('Stalltid', 1, 4),
      },
      {
        title: { sv: 'Tema: grön, gul och beige', en: 'Theme: green, yellow and beige' },
        text: [
          {
            sv: 'Ett färgtema som speglar energi och jordnära lugn. Kombinationen framhäver kopplingen till naturen och förmedlar en varm och välkomnande känsla.',
            en: 'A colour theme reflecting energy and earthy calm. The combination highlights the connection to nature and conveys a warm, welcoming feel.',
          },
        ],
        links: [{ label: { sv: 'Se prototypen', en: 'View the prototype' }, href: `${stalltidFigma}?page-id=150%3A674&node-id=150-1273&p=f&scaling=scale-down&content-scaling=fixed` }],
        images: range('Stalltid', 5, 8),
      },
      {
        title: { sv: 'Tema: grön och gul', en: 'Theme: green and yellow' },
        text: [
          {
            sv: 'Naturliga toner av grönt och gult speglar lugnet och harmonin i hästupplevelser. Designen är lekfull och lättnavigerad, så att det är enkelt att boka.',
            en: 'Natural tones of green and yellow reflect the calm and harmony of horse experiences. The design is playful and easy to navigate, making booking simple.',
          },
        ],
        links: [{ label: { sv: 'Se prototypen', en: 'View the prototype' }, href: `${stalltidFigma}?page-id=126%3A674&node-id=110-795&p=f&scaling=scale-down&content-scaling=fixed` }],
        images: range('Stalltid', 9, 12),
      },
      {
        title: { sv: 'Slutgiltig design', en: 'Final design' },
        text: [],
        links: [
          { label: { sv: 'Prototyp desktop', en: 'Desktop prototype' }, href: `${stalltidFinal}?page-id=0%3A1&node-id=1-664&p=f&scaling=scale-down&content-scaling=fixed` },
          { label: { sv: 'Prototyp mobil', en: 'Mobile prototype' }, href: `${stalltidFinal}?page-id=1%3A1285&node-id=1-1877&p=f&scaling=scale-down&content-scaling=fixed` },
        ],
        preview: {
          type: 'figma',
          url: `${stalltidFinal}?page-id=0%3A1&node-id=1-664&p=f&scaling=scale-down&content-scaling=fixed`,
          mobileUrl: `${stalltidFinal}?page-id=1%3A1285&node-id=1-1877&p=f&scaling=scale-down&content-scaling=fixed`,
          label: tryPrototype,
        },
        images: range('Stalltid', 13, 18),
      },
    ],
  },
  {
    slug: 'todoapp',
    earlier: true,
    name: 'Todo App',
    logo: 'TodoApp/logo.webp',
    color: '#1b1b1b',
    type: { sv: 'Utveckling · React', en: 'Development · React' },
    context: school,
    summary: {
      sv: 'En stilren todo-app byggd i React med mörkt tema och responsiv design.',
      en: 'A sleek todo app built in React with a dark theme and responsive design.',
    },
    intro: {
      sv: 'En stilren och användarvänlig todo-app som jag byggde i React, med fokus på enkelhet och en engagerande upplevelse. Appen har ett mörkt tema med blå, gröna och röda accentfärger.',
      en: 'A sleek, user-friendly todo app I built with React, focusing on simplicity and an engaging experience. The app has a dark theme with blue, green and red accent colours.',
    },
    tools: ['React', 'JavaScript', 'HTML & CSS', 'WCAG', 'Netlify'],
    sections: [
      {
        title: { sv: 'Design', en: 'Design' },
        text: [
          {
            sv: 'Blått symboliserar fokus och pålitlighet, grönt signalerar bekräftelse, medan rött tydligt markerar åtgärder som att radera uppgifter. Tack vare den responsiva designen fungerar appen lika bra på mobil som på dator.',
            en: 'Blue represents focus and reliability, green signals confirmation, while red clearly marks actions such as deleting tasks. Thanks to the responsive design, the app works just as well on mobile as on desktop.',
          },
        ],
        palette: [
          neutral('#1B1A1D'),
          { name: info, colors: [c('#D34150', 'Röd', 'Red'), c('#59C243', 'Grön', 'Green'), c('#386AF7', 'Blå', 'Blue')] },
        ],
      },
      {
        title: { sv: 'Resultat', en: 'Result' },
        text: [],
        links: [{ label: { sv: 'Öppna appen', en: 'Open the app' }, href: 'https://mytodapp.netlify.app' }],
        preview: { type: 'site', url: 'https://mytodapp.netlify.app', label: { sv: 'Prova appen', en: 'Try the app' } },
        images: range('TodoApp', 1, 4),
      },
    ],
  },
  {
    slug: 'first-portfolio',
    earlier: true,
    name: 'First portfolio',
    logo: 'FirstPortfolio/logo.webp',
    color: '#183b0c',
    type: { sv: 'Utveckling · HTML & CSS', en: 'Development · HTML & CSS' },
    context: school,
    summary: {
      sv: 'Min första portfolio, kodad i HTML och CSS med en touch av min passion för hästar.',
      en: 'My first portfolio, coded in HTML and CSS with a touch of my passion for horses.',
    },
    intro: {
      sv: 'En personlig portfolio med fokus på enkelhet, kreativitet och en liten touch av min passion för hästar. Den är kodad i HTML och CSS med färger i grönt, vitt och orange, och har en strukturerad layout med enkel navigering.',
      en: 'A personal portfolio focusing on simplicity, creativity and a touch of my passion for horses. It is coded in HTML and CSS in green, white and orange, with a structured layout and easy navigation.',
    },
    tools: ['HTML & CSS', { sv: 'Responsiv design', en: 'Responsive design' }, 'WCAG', 'GitHub Pages'],
    sections: [
      {
        title: { sv: 'Design', en: 'Design' },
        text: [
          {
            sv: 'Grönt symboliserar natur och balans, vitt står för enkelhet och tydlighet och orange tillför energi och värme. Bilderna speglar min spralliga personlighet och passion för hästar.',
            en: 'Green symbolises nature and balance, white stands for simplicity and clarity, and orange adds energy and warmth. The images reflect my bubbly personality and passion for horses.',
          },
        ],
        palette: [
          { name: brand, colors: [c('#173B0B', 'Mörkgrön', 'Dark green'), c('#E16734', 'Orange', 'Orange')] },
          neutral('#1B1A1D'),
          { name: info, colors: [c('#366AF5', 'Blå', 'Blue')] },
        ],
      },
      {
        title: { sv: 'Resultat', en: 'Result' },
        text: [],
        links: [{ label: { sv: 'Öppna sidan', en: 'Open the site' }, href: 'https://mybrindesjo.github.io/myFirstPortfolio/' }],
        preview: { type: 'site', url: 'https://mybrindesjo.github.io/myFirstPortfolio/', label: trySite },
        images: range('FirstPortfolio', 1, 4),
      },
    ],
  },
]
