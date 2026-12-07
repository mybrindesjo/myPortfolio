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
npm install     # installera beroenden (första gången)
npm run dev     # starta utvecklingsserver på http://localhost:5173
npm run lint    # kontrollera koden med ESLint
npm test        # bygg och kör tillgänglighets- och tangentbordstesterna (Playwright + axe)
npm run build   # bygg sidan till dist/
npm run preview # förhandsgranska den byggda sidan
```

Första gången testerna körs behöver Playwright en webbläsare: `npx playwright install chromium`.

## Struktur

```
public/img/                bilder (webp), nås med img('Mapp/fil.webp')
src/
  main.jsx, App.jsx        start och routes (HashRouter)
  pages/
    Home.jsx               chatten: startvy eller samtal + skrivfält
    Agents.jsx             alla agenter
    NotFound.jsx           sidan finns inte
  components/
    Layout.jsx             appskal: sidopanel, toppfält, projektpanel, röntgenläge
    Sidebar.jsx            sidopanel med chatthistorik, sökning, Utforska, projekt och inställningar
    ProjectPanel.jsx       projektet bredvid chatten
    Views.jsx              vyerna under svaren (profil, case, projekt, erfarenhet …)
    CommandPalette.jsx     ⌘K / Ctrl+K
    Tour.jsx               guidad tur för nya besökare
    XRay.jsx               röntgenläget
    Icon.jsx, Logo.jsx     ikoner (Lucide) och logotyp
    Choice, Table, CodeBlock, Gallery   små återanvändbara komponenter
    chat/                  delarna i chatten: Composer, Message, Actions, Sources,
                           Welcome, Conversation, PrefsPanel, TokenBar, Bubble
  context/
    chat.jsx               samtalet: frågor, svar, historik, agent och preferenser
    settings.jsx           tema, språk, röntgenläge, tur – och t() för översättning
  data/
    assistant.js           frågorna (topics), nyckelord och svar
    profile.js             om mig, erfarenhet, utbildning, kompetenser
    projects.js            projekten
    agents.js              agenterna och deras perspektiv
    match.js               matchning mot jobbannonser
    sources.js             källorna som visas under svaren
  hooks/                   useEscape, useDismiss, useGoHome
  lib/                     dom.js (fokus, urklipp …), format.js, reader.js (skärmläsarvyn)
  styles.css               all CSS (färgerna ligger överst)
tests/a11y.spec.js         Playwright-tester med axe, desktop och mobil
```

## Ändra innehåll

All text skrivs på både svenska och engelska, antingen som `{ sv: 'Hej', en: 'Hi' }` i `src/data/` eller som `t('Hej', 'Hi')` i komponenterna.

**Ändra en text:** innehållet (svar, profil, projekt) ligger i `src/data/`. Texter i gränssnittet, som knappar och etiketter, ligger i `src/components/` och `src/pages/`.

**Lägga till en fråga:** lägg till ett objekt i `topics` i `src/data/assistant.js` med `id`, `icon`, `question`, `keywords`, `answer` och gärna en `view` och `followUps`. Frågan blir då sökbar i chatten, sidopanelen och kommandopaletten.

**Lägga till ett projekt:**
1. Lägg bilderna i `public/img/MittProjekt/` (`.webp`, högst cirka 1600 px breda).
2. Lägg till ett objekt i `src/data/projects.js` (kopiera ett befintligt).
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
