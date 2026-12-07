// Projekten. Lägg till ett nytt genom att lägga bilder i public/img/<Mapp>/
// och ett nytt objekt i listan nedan – sidan skapas automatiskt.

const stalltidFigma = 'https://www.figma.com/proto/1mlhuHdmKI0ZTOGpLe5vM3/Stalltid-app-v.1.1-(Copy)'
const stalltidFinal = 'https://www.figma.com/proto/8mIqncMmlUloP5YrlgQa56/Projekt%3A-Stalltid'
const buildboardFigma = 'https://www.figma.com/proto/cFL0eoW7QybS4o2u7VCdPo/My-Brindesj%C3%B6---VG-uppgift--Copy-?node-id=28-11209&t=s0hpPlc9p4N1rRH8-1'
// Rubriker för förhandsvisningarna (src/components/Preview.jsx)
const tryPrototype = { sv: 'Prova prototypen', en: 'Try the prototype' }
const trySite = { sv: 'Prova sidan', en: 'Try the site' }
// Märkning för projekten som gjordes under utbildningen
const school = { sv: 'Skolprojekt · Chas Academy', en: 'School project · Chas Academy' }
// Färggrupper som återkommer i flera projekt
const c = (hex, sv, en) => ({ hex, name: { sv, en } })
const brand = { sv: 'Varumärkesfärger', en: 'Brand colours' }
const info = { sv: 'Informationsfärger', en: 'Information colours' }
const neutral = (dark) => ({
  name: { sv: 'Neutrala färger', en: 'Neutral colours' },
  colors: [c(dark, 'Svart', 'Black'), c('#969696', 'Grå', 'Grey'), c('#FFFFFF', 'Vit', 'White')],
})

const range = (folder, from, to, ext = 'webp') =>
  Array.from({ length: to - from + 1 }, (_, i) => `${folder}/photo${from + i}.${ext}`)

export const projects = [
  {
    slug: 'buildboard',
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
