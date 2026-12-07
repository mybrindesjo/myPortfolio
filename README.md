# My Brindesjö – Portfolio

Min portfolio, byggd med [Vite](https://vite.dev) och [React](https://react.dev).

## Kom igång

```bash
npm install     # installera beroenden (första gången)
npm run dev     # starta utvecklingsserver på http://localhost:5173
npm run build   # bygg sajten till dist/
npm run preview # förhandsgranska den byggda sajten
```

## Struktur

```
public/img/              bilder (webp), nås med img('Mapp/fil.webp')
src/
  data/profile.js        om mig, erfarenhet, utbildning, kompetenser
  data/projects.js       alla projekt – varje projekt får en egen sida
  pages/Home.jsx         startsidan (hero, om mig, projekt, erfarenhet, kontakt)
  components/ProjectPanel.jsx  projektpanelen bredvid chatten
  components/            header, footer, galleri, projektkort ...
  settings.jsx           ljust/mörkt läge och svenska/engelska
  styles.css             all CSS (färgerna ligger överst)
```

### Ändra texter

All text ligger i `src/data/`. Texter skrivs på båda språken: `{ sv: 'Hej', en: 'Hi' }`.

### Lägga till ett projekt

1. Lägg bilderna i `public/img/MittProjekt/` (gärna `.webp`, max ca 1600 px breda).
2. Lägg till ett nytt objekt i `src/data/projects.js` (kopiera ett befintligt).
3. Klart – kortet på startsidan och projektsidan skapas automatiskt.

## Publicering

Vid push till `main` bygger GitHub Actions sajten och publicerar den på GitHub Pages
(`.github/workflows/deploy.yml`). I repots **Settings → Pages** ska **Source** vara **GitHub Actions**.
