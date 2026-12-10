# My Brindesjö – Portfolio

Min portfolio som ett chattgränssnitt: besökaren ställer frågor om mig och får svar, projekt och erfarenheter i en samtalsvy.

**Sidan:** https://mybrindesjo.se (gamla adressen https://mybrindesjo.github.io/myPortfolio/ leder dit)

Assistenten är ingen riktig AI. Frågan matchas mot nyckelord och ett förskrivet svar visas, ofta följt av en vy med till exempel projekt, tidslinje eller kompetenser. Sidan säger det öppet. Inget som skrivs eller bifogas sparas eller skickas – samtalen finns bara i minnet och försvinner när fliken stängs. Bara inställningar som tema och språk sparas i webbläsaren.

Andra funktioner:
- **Agenter** som svarar på samma frågor med olika fokus (rekryterare, designer, utvecklare)
- **Matchning** av en inklistrad jobbannons mot min erfarenhet
- **Röntgenläge** som visar landmärken, rubriker och tabbordning, simulerar nedsatt syn och läser upp sidan som en skärmläsare
- **Kommandopalett** (⌘K / Ctrl+K) och en **guidad tur** för nya besökare
- Ljust och mörkt tema, svenska och engelska

Byggd med [React](https://react.dev), [Vite](https://vite.dev), [React Router](https://reactrouter.com) och [Lucide](https://lucide.dev).

## Kom igång

Kräver Node 24 (se `.nvmrc`, till exempel `nvm use`).

```bash
npm install       # installera beroenden (första gången)
npm run dev       # starta utvecklingsserver på http://localhost:5173
npm run lint      # kontrollera koden med ESLint
npm run typecheck # kontrollera typerna med TypeScript (strikt läge)
npm test          # bygg och kör tillgänglighets- och tangentbordstesterna (Playwright + axe)
npm run build     # bygg sidan till dist/
npm run preview   # förhandsgranska den byggda sidan
```

Första gången testerna körs behöver Playwright en webbläsare: `npx playwright install chromium`.

## Struktur

```
public/img/                bilder (webp), nås med img('Mapp/fil.webp')
src/
  main.tsx, App.tsx        start och routes (HashRouter)
  types.ts                 gemensamma typer (Text, Project, Topic, Agent …)
  pages/                   sidorna som nås via routes: Home (chatten), Agents, NotFound
  components/
    layout/                ramen runt sidorna: Layout (appskal), Sidebar, TabBar,
                           SettingsSheet, SettingsFields
    chat/                  delarna i chatten: Composer, Message, Actions, Sources,
                           Welcome, Conversation, TokenBar, Bubble
    views/                 vyerna under svaren, en fil per vy (Profile, Case, Projects,
                           Experience, Skills, Story, Contact …) och index.tsx som väljer vy
    project/               projektet bredvid chatten: ProjectPanel, Preview, Palette, ProjectMark
    ui/                    små återanvändbara byggstenar: Icon, Logo, Tooltip, Table,
                           Gallery, Lightbox, CodeBlock, Choice
  features/                fristående funktioner med egen logik och stil
    match/                 matchning mot jobbannonser (Match, EvidenceLink, match.ts)
    xray/                  röntgenläget (XRay, useReader, reader.ts för skärmläsarvyn)
    tour/                  guidad tur för nya besökare
    command-palette/       ⌘K / Ctrl+K
  context/
    chat.tsx               samtalet: frågor, svar, historik och agent
    settings.tsx           tema, språk, röntgenläge, tur – och t() för översättning
  data/
    assistant.ts           frågorna (topics), nyckelord och svar
    profile.ts             om mig, erfarenhet, utbildning, kompetenser
    projects.ts            projekten
    agents.ts              agenterna och deras perspektiv
    sources.ts             källorna som visas under svaren
  hooks/                   useEscape, useDismiss, useGoHome, useHideOnScroll
  lib/                     dom.ts (fokus, urklipp …), format.ts
  styles/                  gemensamma stilar: tokens.css (färger), base.css, responsive.css,
                           mobile.css, motion.css, high-contrast.css
    index.css              laddar alla stilar i rätt ordning, även de som ligger bredvid
                           sin komponent (t.ex. components/chat/chat.css)
tests/a11y.spec.js         Playwright-tester med axe, desktop och mobil
```

## Ändra innehåll

All text skrivs på både svenska och engelska, antingen som `{ sv: 'Hej', en: 'Hi' }` i `src/data/` eller som `t('Hej', 'Hi')` i komponenterna.

**Ändra en text:** innehållet (svar, profil, projekt) ligger i `src/data/`. Texter i gränssnittet, som knappar och etiketter, ligger i `src/components/` och `src/pages/`.

**Lägga till en fråga:** lägg till ett objekt i `topics` i `src/data/assistant.ts` med `id`, `icon`, `question`, `keywords`, `answer` och gärna en `view` och `followUps`. Frågan blir då sökbar i chatten, sidopanelen och kommandopaletten.

**Lägga till ett projekt:**
1. Lägg bilderna i `public/img/MittProjekt/` (`.webp`, högst cirka 1600 px breda).
2. Lägg till ett objekt i `src/data/projects.ts` (kopiera ett befintligt).
3. Klart. Projektet syns i sidopanelen, i svaret om projekt, i kommandopaletten och som egen projektpanel.

## Tillgänglighet

Sidan ska klara WCAG 2.2 AA:
- allt går att använda med tangentbord, med synlig fokus
- landmärken och en logisk rubrikstruktur
- skärmläsarstöd och ingen information enbart i färg
- reducerad rörelse respekteras
- högkontrastläge (forced colors) stöds

Varje ändring testas automatiskt med axe och tangentbordstester, och mäts med Lighthouse.

## Kvalitet och publicering

- **Kvalitet** (`.github/workflows/quality.yml`) kör lint, testerna och Lighthouse vid varje push och pull request.
- **Deploy to GitHub Pages** (`.github/workflows/deploy.yml`) bygger och publicerar sidan när något slås ihop till `main`. I repots **Settings → Pages** ska **Source** vara **GitHub Actions**.
- `main` är skyddad. Ändringar kommer in via pull request, som kräver ett godkännande och gröna kontroller.
- Nya issues skrivs med mallen i `.github/ISSUE_TEMPLATE/issue.md`.
