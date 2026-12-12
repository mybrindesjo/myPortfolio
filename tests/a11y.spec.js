import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Granska sidan mot WCAG 2.2 A och AA med axe
async function audit(page, name) {
  // Scrolla till botten först, så att den flytande "till botten"-knappen inte
  // hamnar ovanpå olika knappar beroende på var sidan råkar stå (gav ostabila resultat)
  const down = page.locator('.to-bottom')
  // (bara om den syns – när ett projekt är öppet finns den kvar men är dold)
  if (await down.isVisible()) {
    await down.click()
    await expect(down).toHaveCount(0)
  }
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze()
  const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  expect(summary, `Tillgänglighetsfel i läget "${name}"`).toEqual([])
}

const ask = async (page, text) => {
  const input = page.locator('#ask-input')
  await input.fill(text)
  await input.press('Enter')
  // Fältet töms när frågan tas emot; vänta sedan på just det svaret, inte förra svarets rad (#201)
  await expect(input).toHaveValue('')
  await expect(page.locator('.exchange').last().locator('.actions-row')).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  // Turen för nya besökare stängs av här och testas för sig
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem('tour', 'done') })
  await page.reload()
  await expect(page.locator('#ask-input')).toBeVisible()
})

test('startsidan', async ({ page, isMobile }) => {
  await expect(page.locator('.chat-title')).toHaveText('Ny chatt')
  // Samma logga i välkomstvyn på desktop och mobil (#99)
  await expect(page.locator('.welcome-logo .duo-icon')).toBeVisible()
  await expect(page.locator('.welcome-mark')).toHaveCount(0)
  // Prickarna syns även med tvingade färger, i både ljust och mörkt tema
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ forcedColors: 'active', colorScheme })
    const [bubble, dots] = await page.locator('.welcome-logo').evaluate((el) =>
      ['.duo-my', '.duo-my-dots'].map((s) => getComputedStyle(el.querySelector(s)).fill))
    expect(dots).not.toBe(bubble)
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light' })
  await expect(page.locator('.chat-title')).toBeVisible()
  // Assistentens namn högst upp i sidopanelen (#90); på mobil ligger sidopanelen i menyn
  if (!isMobile) {
    const brand = page.locator('#sidebar').getByRole('link', { name: 'My AI-assistent' })
    await expect(brand).toBeVisible()
    await page.goto('./#/agenter')
    await brand.click()
    await expect(page).toHaveURL(/#\/$/)
    // Fokus hamnar i skrivfältet, som efter Ny chatt
    await expect(page.locator('#ask-input')).toBeFocused()
    // Ett pågående samtal nollställs och sparas i historiken, precis som Ny chatt (#140)
    await ask(page, 'Var har hon jobbat?')
    await brand.click()
    await expect(page.locator('.welcome-logo')).toBeVisible()
    await expect(page.locator('.exchange')).toHaveCount(0)
    await expect(page.locator('#sidebar').getByRole('button', { name: /Var har hon jobbat/ }).first()).toBeVisible()
  }
  // Sidopanelen är dold på mobil, där kontrolleras loggan i testet för mobilmenyn
  // Loggan i sidopanelen är borttagen (#80) – Ny chatt finns som egen knapp
  await expect(page.locator('.brand')).toHaveCount(0)
  if (!isMobile) await expect(page.locator('#sidebar').getByRole('button', { name: 'Ny chatt' })).toBeVisible()
  await audit(page, 'startsidan')
})

test('mörkt läge', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('theme', 'dark'))
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await audit(page, 'mörkt läge')
  await ask(page, 'Var har hon jobbat?')
  await audit(page, 'mörkt läge med svar')
})

// Varje accentfärg granskas i båda temana, med ett svar och ett öppet projekt (där accenten syns mest)
for (const accent of ['moss', 'blue', 'purple', 'pink', 'red', 'orange', 'yellow', 'green', 'graphite']) {
  for (const theme of ['light', 'dark']) {
    test(`accentfärg ${accent} i ${theme === 'dark' ? 'mörkt' : 'ljust'} tema`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'färgerna är desamma på mobil')
      await page.evaluate(([a, t]) => { localStorage.setItem('accent', a); localStorage.setItem('theme', t) }, [accent, theme])
      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('data-accent', accent)
      await ask(page, 'Var har du jobbat?')
      await audit(page, `${accent}/${theme} med svar`)
      await page.goto('/#/projekt/buildboard')
      await expect(page.locator('#canvas-title')).toHaveText('BuildBoard')
      await audit(page, `${accent}/${theme} med projekt`)
    })
  }
}

// Inställningarna öppnas från profilknappen på desktop och från fliken Inställningar på mobil (#85)
const openSettings = (page, isMobile) => isMobile
  ? page.getByRole('button', { name: 'Inställningar', exact: true }).click()
  : page.locator('.profile-btn').click()

test('accentfärgen väljs i inställningarna och sparas', async ({ page, isMobile }) => {
  await openSettings(page, isMobile)
  const group = page.getByRole('group', { name: 'Accentfärg' })
  await expect(group.getByRole('radio')).toHaveCount(9)
  await expect(group.getByRole('radio', { name: 'Mossgrön' })).toBeChecked()
  // Med tangentbord: piltangenten flyttar valet i radiogruppen
  await group.getByRole('radio', { name: 'Mossgrön' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(group.getByRole('radio', { name: 'Blå' })).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'blue')
  await expect(page.locator('.accent-name')).toHaveText('Blå')
  await group.locator('label', { has: page.getByRole('radio', { name: 'Lila' }) }).click()
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'purple')
  await expect(page.locator('.accent-name')).toHaveText('Lila')
  await audit(page, 'inställningar med lila')
  // Valet finns kvar efter omladdning, utan att sidan först visar standardfärgen
  await page.reload()
  expect(await page.evaluate(() => document.documentElement.dataset.accent)).toBe('purple')
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim())).toBe('#6b45a3')
})

test('Tabb från profilknappen leder in i inställningsmenyn i visuell ordning', async ({ page, isMobile }) => {
  test.skip(isMobile, 'på mobil finns inställningarna under fliken, inte i menyn (#85)')
  const profile = page.locator('.profile-btn')
  await profile.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#settings')).toBeVisible()
  // En radiogrupp är ett tabbstopp (det valda alternativet), sedan nästa grupp
  const order = [
    page.getByRole('radio', { name: 'System' }), // det valda temat från början (#108)
    page.getByRole('radio', { name: 'Mossgrön' }),
    page.getByRole('radio', { name: 'Svenska' }),
    page.getByRole('radio', { name: 'Enter', exact: true }),
    page.getByRole('button', { name: 'Visa introduktionen' }),
  ]
  for (const el of order) {
    await page.keyboard.press('Tab')
    await expect(el).toBeFocused()
  }
  // Shift+Tabb hela vägen tillbaka landar på profilknappen
  for (let i = 0; i < order.length; i++) await page.keyboard.press('Shift+Tab')
  await expect(profile).toBeFocused()
  // Esc stänger och lämnar fokus på knappen, som förut
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await expect(page.locator('#settings')).toHaveCount(0)
  await expect(profile).toBeFocused()

  // Fokus som lämnar menyn åt något håll stänger den, så att den inte döljer det som får fokus
  await page.keyboard.press('Enter')
  await expect(page.locator('#settings')).toBeVisible()
  await page.keyboard.press('Shift+Tab')
  await expect(page.locator('#settings')).toHaveCount(0)
  await expect(profile).toHaveAttribute('aria-expanded', 'false')
  // Tabb förbi sista valet: på desktop går fokus vidare i sidan och menyn stängs.
  // I mobilmenyn är sidan bakom inert, så där lämnar fokus till webbläsaren och menyn får vara kvar.
  if (!isMobile) {
    await profile.focus()
    await page.keyboard.press('Enter')
    for (let i = 0; i <= order.length; i++) await page.keyboard.press('Tab')
    await expect(page.locator('#settings')).toHaveCount(0)
  }
  // Ett klick inne i menyn (på en färgprick) stänger den inte
  await profile.click()
  await page.locator('.accent-opt', { has: page.getByRole('radio', { name: 'Blå' }) }).click()
  await expect(page.locator('#settings')).toBeVisible()
  await page.locator('.settings-pop legend').first().click()
  await expect(page.locator('#settings')).toBeVisible()
})

test('den öppna mobilmenyn håller kvar fokus och stänger tillbaka till menyknappen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobilmenyn finns bara i smala fönster')
  const toggle = page.getByRole('button', { name: 'Öppna meny' })
  const sidebar = page.locator('#sidebar')
  const inSidebar = () => page.evaluate(() => !!document.activeElement?.closest('#sidebar'))

  // Öppna: fokus flyttas in i menyn, och sidan bakom är inert
  await toggle.click()
  await expect(page.getByRole('button', { name: 'Stäng meny' })).toBeFocused()
  await expect(page.locator('.app-main')).toHaveAttribute('inert', '')
  // Tabba förbi sista elementet: fokus hamnar aldrig bakom menyn
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const inside = await inSidebar()
    const onBody = await page.evaluate(() => document.activeElement === document.body)
    expect(inside || onBody, `Tabb ${i + 1} hamnade utanför menyn`).toBe(true)
  }
  await audit(page, 'öppen mobilmeny')

  // Esc, bakgrunden och stängknappen stänger och lämnar fokus på menyknappen
  await page.keyboard.press('Escape')
  await expect(sidebar).not.toHaveClass(/is-open/)
  await expect(toggle).toBeFocused()
  await expect(page.locator('.app-main')).not.toHaveAttribute('inert')

  // Bakgrunden syns till höger om menyn
  const box = page.viewportSize()
  await toggle.click()
  await page.mouse.click(box.width - 10, box.height / 2)
  await expect(sidebar).not.toHaveClass(/is-open/)
  await expect(toggle).toBeFocused()

  await toggle.click()
  await page.getByRole('button', { name: 'Stäng meny' }).click()
  await expect(toggle).toBeFocused()

  // En länk i menyn stänger den och öppnar sidan som vanligt
  await toggle.click()
  await page.locator('.side-list a', { hasText: 'AI för alla' }).click()
  await expect(page.locator('#canvas-title')).toHaveText('AI för alla')
  await expect(page.locator('.app-main')).not.toHaveAttribute('inert')
})

test.describe('mobilmenyn med animationer på', () => {
  // Resten av testerna kör med reducerad rörelse; här syns om övergången stoppar fokusflytten
  test.use({ reducedMotion: 'no-preference' })

  test('fokus flyttas in i menyn och menyn stängs vid sidbyte och bred skärm', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobilmenyn finns bara i smala fönster')
    const toggle = page.getByRole('button', { name: 'Öppna meny' })
    await toggle.click()
    await expect(page.getByRole('button', { name: 'Stäng meny' })).toBeFocused()

    // Agenter: menyn stängs och fokus går till sidans rubrik
    await page.locator('.side-action', { hasText: 'Agenter' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Agenter' })).toBeFocused()
    await expect(page.locator('#sidebar')).not.toHaveClass(/is-open/)

    // Bredare fönster stänger menyn, så att den inte öppnas igen när fönstret blir smalt
    await toggle.click()
    await expect(page.locator('#sidebar')).toHaveClass(/is-open/)
    const size = page.viewportSize()
    await page.setViewportSize({ width: 1200, height: size.height })
    await expect(page.locator('.app-main')).not.toHaveAttribute('inert')
    await page.setViewportSize(size)
    await expect(page.locator('#sidebar')).not.toHaveClass(/is-open/)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
})

test.describe('mobilens startsida (#80)', () => {
  test('flikraden, frågechips och kort presentation', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'gäller bara mobil')
    const tabs = page.getByRole('navigation', { name: 'Snabbval' })
    await expect(tabs.getByRole('link', { name: 'Chatt' })).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('.intro-short')).toBeVisible()
    await expect(page.locator('.intro-long')).toBeHidden()
    // Frågorna ligger i en lodrät lista direkt ovanför skrivfältet (#184), och alla syns utan att scrolla i sidled
    const chips = page.locator('.prompt-card')
    const first = await chips.first().boundingBox()
    const second = await chips.nth(1).boundingBox()
    expect(second.y).toBeGreaterThan(first.y + first.height - 2)
    expect(Math.abs(first.x - second.x)).toBeLessThan(2)
    const last = await chips.last().boundingBox()
    expect(last.y + last.height).toBeLessThanOrEqual((await page.locator('.composer').boundingBox()).y)
    for (const chip of await chips.all()) await expect(chip).toBeInViewport({ ratio: 1 })
    await audit(page, 'mobil startsida')

    // Projekt ställer frågan i chatten, Agenter öppnar sidan
    await tabs.getByRole('button', { name: 'Projekt' }).click()
    await expect(page.locator('.chat-title')).toHaveText('Visa dina projekt')
    await tabs.getByRole('link', { name: 'Agenter' }).click()
    await expect(page).toHaveURL(/#\/agenter$/)
    await expect(tabs.getByRole('link', { name: 'Agenter' })).toHaveAttribute('aria-current', 'page')
    await audit(page, 'agenter med flikrad')
  })

  test('fliken Inställningar öppnar inställningarna och lämnar tillbaka fokus', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'gäller bara mobil')
    const tab = page.getByRole('button', { name: 'Inställningar', exact: true })
    // Inställningarna är ett eget blad (dialog), inte en del av menyn (#85)
    await tab.click()
    const sheet = page.getByRole('dialog', { name: 'Inställningar' })
    await expect(sheet).toBeVisible()
    // Fokus på det valda temat, som från början är System (#108)
    await expect(sheet.getByRole('radio', { name: 'System' })).toBeFocused()
    await expect(page.locator('#sidebar')).not.toHaveClass(/is-open/)
    await audit(page, 'inställningsbladet')
    // Ett Esc stänger och lämnar fokus på fliken (#83)
    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()
    await expect(tab).toBeFocused()
    // Stäng-knappen och klick bredvid bladet gör samma sak
    await tab.click()
    await sheet.getByRole('button', { name: 'Stäng inställningarna' }).click()
    await expect(tab).toBeFocused()
    await tab.click()
    await page.mouse.click(200, 40)
    await expect(sheet).toBeHidden()
    await expect(tab).toBeFocused()
    // Valen fungerar i bladet
    await tab.click()
    await sheet.getByText('Mörkt').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    // Blir fönstret brett stängs bladet, och fokus hamnar på profilknappen i stället för på den dolda fliken
    const size = page.viewportSize()
    await page.setViewportSize({ width: 1200, height: size.height })
    await expect(sheet).toBeHidden()
    await expect(page.locator('.profile-btn')).toBeFocused()
    await page.setViewportSize(size)
  })

  test('mobilmenyn har inga inställningar', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'gäller bara mobil')
    await page.getByRole('button', { name: 'Öppna meny' }).click()
    await expect(page.locator('.profile-btn')).toBeHidden()
  })

  test('+ bifogar en fil direkt', async ({ page }) => {
    // Inga preferenser och ingen meny: + öppnar filväljaren (#94, #118)
    await expect(page.locator('.prefs-btn, .attach-btn, #plus-menu, .prefs-panel')).toHaveCount(0)
    const plus = page.getByRole('button', { name: 'Bifoga fil', exact: true })
    await expect(plus).toBeVisible()
    await expect(plus).not.toHaveAttribute('aria-expanded')
    // Tabb följer den visuella ordningen: + till vänster om textfältet
    await plus.focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('#ask-input')).toBeFocused()
    const [px, ix] = await Promise.all([plus.boundingBox(), page.locator('#ask-input').boundingBox()])
    expect(px.x).toBeLessThan(ix.x)
    // En rad i alla storlekar: +, mikrofon och skicka på samma höjd och ett lågt skrivfält (#123)
    const send = await page.getByRole('button', { name: 'Skicka', exact: true }).boundingBox()
    expect(Math.abs((send.y + send.height / 2) - (px.y + px.height / 2))).toBeLessThan(2)
    expect((await page.locator('.composer').boundingBox()).height).toBeLessThan(60)
    const chooser = page.waitForEvent('filechooser')
    await plus.click()
    await (await chooser).setFiles({ name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') })
    await expect(page.getByRole('list', { name: 'Bifogade filer' })).toContainText('cv.pdf')
    await audit(page, 'bifogad fil')
  })
})

test('fokus hamnar aldrig dolt bakom skrivfältet eller flikraden', async ({ page }) => {
  await ask(page, 'Vem är du?')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.locator('.chat-title').focus().catch(() => {})
  for (let i = 0; i < 45; i++) {
    await page.keyboard.press('Tab')
    const hidden = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body || el.closest('.composer-wrap, .tabbar, #sidebar, .topbar')) return null
      const r = el.getBoundingClientRect()
      const cover = Math.min(...['.composer-wrap', '.tabbar'].map((s) => document.querySelector(s)).filter((n) => n && n.offsetParent).map((n) => n.getBoundingClientRect().top))
      return r.top >= cover ? `${el.tagName}.${el.className} (${Math.round(r.top)} ≥ ${Math.round(cover)})` : null
    })
    expect(hidden, `Tabb ${i + 1}`).toBeNull()
  }
})

test('fokus hamnar inte bakom ett skrivfält som har vuxit', async ({ page, isMobile }) => {
  // Lång text och två bifogade filer gör skrivfältet högre; scroll-padding följer med (#95)
  const sizes = isMobile ? [null, { width: 320, height: 568 }] : [null, { width: 740, height: 360 }]
  for (const size of sizes) {
    if (size) await page.setViewportSize(size)
    await page.goto('./')
    await ask(page, 'Vem är du?')
    await page.locator('input[type="file"]').setInputFiles([
      { name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') },
      { name: 'annons.txt', mimeType: 'text/plain', buffer: Buffer.from('x') },
    ])
    await page.locator('#ask-input').fill('En lång fråga '.repeat(40))
    await expect.poll(() => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--composer-h')))).toBeGreaterThan(0)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.locator('.chat-title').focus().catch(() => {})
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      const hidden = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body || el.closest('.composer-wrap, .tabbar, #sidebar, .topbar')) return null
        const r = el.getBoundingClientRect()
        const cover = Math.min(...['.composer-wrap', '.tabbar'].map((s) => document.querySelector(s)).filter((n) => n && n.offsetParent).map((n) => n.getBoundingClientRect().top))
        return r.bottom > cover ? `${el.tagName}.${el.className} (${Math.round(r.bottom)} > ${Math.round(cover)})` : null
      })
      expect(hidden, `${size ? `${size.width}×${size.height}` : 'standard'}, Tabb ${i + 1}`).toBeNull()
    }
    // Knappen till senaste svaret ligger ovanför skrivfältet och nedanför toppraden
    await page.evaluate(() => window.scrollTo(0, 0))
    const toBottom = page.locator('.to-bottom')
    if (await toBottom.isVisible()) {
      const [b, c, top] = await Promise.all([toBottom.boundingBox(), page.locator('.composer').boundingBox(), page.locator('.topbar').boundingBox()])
      expect(b.y + b.height).toBeLessThanOrEqual(c.y)
      expect(b.y).toBeGreaterThanOrEqual(top.y + top.height)
    }
  }
})

test('källorna är en enkel textrad med tillräckligt stora klickytor', async ({ page }) => {
  await ask(page, 'Vem är du?')
  const list = page.getByRole('list', { name: 'Källor till svaret' }).first()
  await expect(list.getByRole('listitem')).not.toHaveCount(0)
  for (const src of await list.locator('.source').all()) {
    const style = await src.evaluate((el) => {
      const cs = getComputedStyle(el)
      return { border: cs.borderTopWidth, bg: cs.backgroundColor }
    })
    expect(style.border).toBe('0px')
    expect(style.bg).toBe('rgba(0, 0, 0, 0)')
    const box = await src.boundingBox()
    expect(box.height, 'klickytan är minst 24 px hög (2.5.8)').toBeGreaterThanOrEqual(24)
  }
  // Skiljetecknet läses inte upp, och namnen får inget blanksteg före kommat
  const first = list.locator('.source').first()
  await expect(first).toHaveAccessibleName(/^CV, /)
  await expect(first).not.toHaveAccessibleName(/·/)
  // Klickbara källor är understrukna även utan hover
  expect(await first.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('underline')
})

for (const [width, height] of [[740, 360], [900, 400]]) {
  test(`kompakt skrivfält i lågt fönster ${width}×${height}`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'fönsterstorleken sätts i testet')
    await page.setViewportSize({ width, height })
    await ask(page, 'Vem är du?')
    // Skrivfältet i en rad tar högst en tredjedel av höjden, och ingen flikrad tar mer plats
    const wrap = await page.locator('.composer-wrap').boundingBox()
    expect(wrap.height, `skrivfältet är ${Math.round(wrap.height)} px högt`).toBeLessThanOrEqual(height / 3)
    await expect(page.locator('.tabbar')).toBeHidden()
    await expect(page.locator('.tokenbar')).toBeHidden()
    // + för att bifoga syns i skrivfältet
    await expect(page.getByRole('button', { name: 'Bifoga fil', exact: true })).toBeInViewport()
    // Fokus hamnar aldrig dolt bakom skrivfältet
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.locator('.chat-title').focus().catch(() => {})
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab')
      const hidden = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body || el.closest('.composer-wrap, #sidebar, .topbar')) return null
        const r = el.getBoundingClientRect()
        const cover = document.querySelector('.composer-wrap').getBoundingClientRect().top
        return r.top >= cover ? `${el.tagName}.${el.className} (${Math.round(r.top)} ≥ ${Math.round(cover)})` : null
      })
      expect(hidden, `Tabb ${i + 1}`).toBeNull()
    }
  })
}

test('ingen betamärkning, och knapparna i toppraden får plats (#167)', async ({ page }) => {
  await expect(page.locator('.beta-badge, .beta-note')).toHaveCount(0)
  await expect(page.getByText('Beta', { exact: true })).toHaveCount(0)
  await ask(page, 'Vem är du?')
  const width = page.viewportSize().width
  for (const b of await page.locator('.topbar button:visible').all()) {
    const box = await b.boundingBox()
    expect(box.x + box.width).toBeLessThanOrEqual(width)
  }
})

test('toppraden och fliktiteln visar Agenter på sidan Agenter', async ({ page, isMobile }) => {
  await ask(page, 'Vem är du?')
  const title = page.locator('.chat-title')
  await expect(title).toHaveText('Vem är du?')
  await page.goto('./#/agenter')
  await expect(page.getByRole('heading', { level: 1, name: 'Agenter' })).toBeVisible()
  await expect(title).toHaveText('Agenter')
  await expect(page).toHaveTitle('Agenter – My Brindesjö')
  // Dela delar en chatt och visas bara där chatten syns
  await expect(page.getByRole('button', { name: 'Dela' })).toHaveCount(0)
  await page.goto('./#/')
  await expect(title).toHaveText('Vem är du?')
  await expect(page).toHaveTitle('Vem är du? – My Brindesjö')
  // Titeln är vänsterställd, och bakgrunden bakom toppraden blurras (även efter byggsteget)
  expect(await title.evaluate((el) => getComputedStyle(el).textAlign)).toMatch(/left|start/)
  // På mobil har toppraden en tät bakgrund utan oskärpa, som är tung under scroll (#132)
  expect(await page.locator('.topbar').evaluate((el) => getComputedStyle(el).backdropFilter)).toBe(isMobile ? 'none' : 'blur(10px)')  // En sida som inte finns får en egen titel
  await page.goto('./#/finns-inte')
  await expect(page).toHaveTitle('Sidan finns inte – My Brindesjö')
})

test('Esc stänger röntgenläget och lämnar fokus på Röntgen-knappen', async ({ page }) => {
  const btn = page.getByRole('button', { name: 'Röntgen' })
  const panel = page.locator('.xray-panel')
  // Fokus på knappen
  await btn.click()
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(btn).toBeFocused()
  await expect(btn).toHaveAttribute('aria-pressed', 'false')
  // Fokus inne i panelen, som försvinner: fokus tillbaka till knappen
  await btn.click()
  await panel.locator('.reader-play').focus()
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(btn).toBeFocused()
  // Samma sak med stängknappen
  await btn.click()
  await panel.getByRole('button', { name: 'Stäng röntgenläget' }).click()
  await expect(panel).toHaveCount(0)
  await expect(btn).toBeFocused()
})

test('Esc stänger ett lager i taget: först menyn eller projektet, sedan röntgenläget', async ({ page }) => {
  const panel = page.locator('.xray-panel')
  await page.getByRole('button', { name: 'Röntgen' }).click()
  // Projektpanelen
  await page.goto('./#/projekt/stalltid')
  await expect(page.locator('.canvas')).toBeVisible()
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.canvas')).toHaveCount(0)
  await expect(panel).toBeVisible()
  // En utfälld bubbla är inget lager: Esc stänger fortfarande röntgenläget
  await page.locator('#ask-input').fill('Lång annons. '.repeat(40))
  await page.keyboard.press('Enter')
  const more = page.getByRole('button', { name: 'Visa hela' })
  await more.click()
  await expect(page.getByRole('button', { name: 'Visa mindre' })).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
})

test('Esc stänger kommandopaletten före röntgenläget', async ({ page, isMobile }) => {
  test.skip(isMobile, 'kortkommandot testas på desktop')
  await page.getByRole('button', { name: 'Röntgen' }).click()
  await page.locator('#ask-input').focus()
  await page.keyboard.press('ControlOrMeta+k')
  const dialog = page.locator('dialog[open]')
  await expect(dialog).toBeVisible()
  await page.keyboard.type('röntgen')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.locator('.xray-panel')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.xray-panel')).toHaveCount(0)
})

test('röntgenpanelen går inte att nå när mobilmenyn är öppen', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobilmenyn finns bara i smala fönster')
  await page.getByRole('button', { name: 'Röntgen' }).click()
  const panel = page.locator('.xray-panel')
  await expect(panel).toBeVisible()
  // Uppläsningen i gång när menyn öppnas
  const play = panel.locator('.reader-play')
  await play.click()
  await expect(play).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Öppna meny' }).click()
  await expect(panel).toBeHidden()
  await expect(panel).toHaveAttribute('inert', '')
  // Markeringarna för den inerta sidan ritas inte över menyn, och rösten pausas
  await expect(page.locator('.xray')).toBeHidden()
  await expect(play).toHaveAttribute('aria-pressed', 'false')
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab')
    const inPanel = await page.evaluate(() => !!document.activeElement?.closest('.xray-panel'))
    expect(inPanel, `Tabb ${i + 1} hamnade i röntgenpanelen`).toBe(false)
  }
  // Stängs menyn är panelen tillbaka och går att använda
  await page.keyboard.press('Escape')
  await expect(panel).toBeVisible()
  await expect(panel).not.toHaveAttribute('inert')
  await expect(page.locator('.xray')).toBeVisible()
  await expect(play).toHaveText('Fortsätt')
  await panel.getByRole('button', { name: 'Stäng röntgenläget' }).click()
  await expect(panel).toHaveCount(0)
})

test('inställningarna får plats i ett lågt fönster', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mobilmenyn testas för sig')
  await page.setViewportSize({ width: 1024, height: 500 })
  await page.locator('.profile-btn').click()
  const first = page.getByRole('radio', { name: 'Ljust' })
  await first.focus()
  const box = await page.locator('label', { has: first }).boundingBox()
  expect(box.y).toBeGreaterThanOrEqual(0)
  await expect(page.locator('#settings')).toBeInViewport()
})

test('accentfärgen går att byta från kommandopaletten', async ({ page, isMobile }) => {
  test.skip(isMobile, 'kortkommandot testas på desktop')
  await page.locator('#ask-input').focus()
  await page.keyboard.press('ControlOrMeta+k')
  await page.keyboard.type('grafit')
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'graphite')
  await expect(page.locator('#ask-input')).toBeFocused()
})

test('svar med tabeller, listor och kod', async ({ page }) => {
  await ask(page, 'Var har hon jobbat och studerat?')
  await ask(page, 'Vilka tekniker kan hon?')
  await expect(page.locator('.code-block')).toBeVisible()
  await expect(page.getByRole('list', { name: 'Källor till svaret' }).last()).toBeVisible()
  await expect(page.locator('.msg-bot .avatar')).toHaveCount(0)
  await audit(page, 'svar')
})

test('berättelsen från stallet nås från presentationen', async ({ page }) => {
  await ask(page, 'Vem är My?')
  await page.locator('.follow-ups').getByRole('button', { name: 'Vad har hästar med UX att göra?' }).click()
  await expect(page.locator('.actions-row')).toHaveCount(2)
  const lessons = page.locator('.lessons > li')
  await expect(lessons).toHaveCount(4)
  await expect(lessons.first().getByRole('heading', { level: 4 })).toHaveText('Planera in i minsta detalj')
  await audit(page, 'berättelsen från stallet')
})

test('stämningsbilder visas under svaren som dekorativa och märkta som AI', async ({ page }) => {
  for (const [question, count] of [
    ['Vad har hästar med UX att göra?', 2], ['Hur arbetar du med tillgänglighet?', 2], ['Vad är UX för AI?', 2],
    ['Vad har du gjort på Jordbruksverket?', 1], ['Vilka tekniker kan du?', 2], ['Var har du jobbat och studerat?', 1],
    ['Matcha mot en jobbannons', 1], ['Hur är sidan byggd?', 1],
  ]) {
    await ask(page, question)
    const images = page.locator('.mood-images').last().locator('img')
    await expect(images).toHaveCount(count)
    // Hästsvaret har ett äkta foto bredvid illustrationen, och märkningen håller isär dem (#146)
    const horse = question.startsWith('Vad har hästar')
    await expect(page.locator('.mood').last()).toContainText(horse ? 'Illustrationen är AI-genererad, fotot är äkta' : 'Illustrationer: AI-genererade')
    if (count > 1) {
      // Flera bilder: samma storlek, på samma rad, och raden går att scrolla i sidled med tangentbordet (#136)
      const row = page.locator('.mood-images').last()
      await expect(row).toHaveAttribute('role', 'group')
      // Alla på en gång, så att en pågående scrollning inte ger olika lägen
      const boxes = await row.evaluate((el) => [...el.querySelectorAll('img')].map((i) => { const r = i.getBoundingClientRect(); return { y: r.top, width: r.width, height: r.height } }))
      for (const box of boxes) {
        expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(1)
        expect(Math.abs(box.height - boxes[0].height)).toBeLessThan(1)
        expect(Math.abs(box.y - boxes[0].y)).toBeLessThan(1)
      }
      expect(Math.round(boxes[0].width / boxes[0].height * 10) / 10).toBe(1.5)
      if (await row.evaluate((el) => el.scrollWidth > el.clientWidth)) {
        // Bilderna är knappar (#144): den sista rullas fram helt när den får fokus
        const last = row.locator('.mood-open').last()
        await last.focus()
        await expect.poll(() => row.evaluate((el) => {
          const r = el.getBoundingClientRect(); const x = el.querySelector('.mood-open:last-child').getBoundingClientRect()
          return x.left >= r.left - 1 && x.right <= r.right + 1
        })).toBe(true)
        await row.evaluate((el) => { el.scrollLeft = 0 })
      }
    }
    if (horse) {
      // Fotots beskrivning står i knappen som förstorar det (#144)
      await expect(page.locator('.mood-open').last()).toHaveAccessibleName('Förstora bild: Jag med en häst i en hage')
      await expect(page.locator('.mood-images').last()).toHaveAttribute('aria-label', 'Bilder')
    }
    for (const [i, image] of (await images.all()).entries()) {
      if (horse && i === 1) continue // fotot har ingen mindre version; dess beskrivning kontrolleras ovan
      await image.scrollIntoViewIfNeeded()
      await expect(image).toHaveAttribute('alt', '')
      await expect.poll(() => image.evaluate((el) => el.complete && el.naturalWidth)).toBeGreaterThan(0)
      // Bilderna visas smalt, så både desktop och mobil (Pixel 7) ska hämta den mindre versionen
      await expect(image).toHaveAttribute('srcset', /-600\.webp 600w, .+\.webp 1200w/)
      expect(await image.evaluate((el) => el.currentSrc)).toMatch(/-600\.webp$/)
    }
  }
  // Tillbaka längst ner, så att knappen "Till senaste meddelandet" hinner försvinna före granskningen
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(page.locator('.to-bottom')).toHaveCount(0)
  await audit(page, 'stämningsbilder')
})

test('bilderna under svaren går att förstora och bläddra i', async ({ page }) => {
  await ask(page, 'Vad är UX för AI?')
  const buttons = page.locator('.mood-open')
  await expect(buttons).toHaveCount(2)
  await expect(buttons.first()).toHaveAccessibleName('Förstora bild 1 av 2')
  await buttons.first().click()
  const box = page.getByRole('dialog', { name: 'Bild 1 av 2' })
  await expect(box).toBeVisible()
  await expect(box.locator('img')).toHaveAttribute('src', /wireframes\.webp$/)
  // Pilar med tangentbordet och knapparna bläddrar mellan bilderna i samma svar
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('dialog', { name: 'Bild 2 av 2' })).toBeVisible()
  await expect(page.locator('.lightbox img')).toHaveAttribute('src', /kundresa\.webp$/)
  await page.getByRole('button', { name: 'Föregående' }).click()
  await expect(page.getByRole('dialog', { name: 'Bild 1 av 2' })).toBeVisible()
  await audit(page, 'förstorad bild')
  // Esc stänger och fokus går tillbaka till bilden som öppnades. Musen flyttas bort först: en
  // tooltip under pekaren stängs annars av det första Esc-trycket (avsiktligt, #93)
  await page.mouse.move(0, 0)
  await expect(page.locator('.tooltip')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('.lightbox[open]')).toHaveCount(0)
  await expect(buttons.first()).toBeFocused()
  // Öppnad med tangentbordet: fokus på Stäng, och ett Esc stänger
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Stäng' })).toBeFocused()
  await expect(page.locator('.lightbox [aria-live]')).toHaveText('Bild 1 av 2')
  await page.keyboard.press('Escape')
  await expect(page.locator('.lightbox[open]')).toHaveCount(0)
  // Ett äkta foto visas med sin beskrivning
  await ask(page, 'Vad har hästar med UX att göra?')
  await page.getByRole('button', { name: 'Förstora bild: Jag med en häst i en hage' }).click()
  await expect(page.getByRole('dialog', { name: 'Jag med en häst i en hage' }).locator('img')).toHaveAttribute('alt', 'Jag med en häst i en hage')
  await page.getByRole('button', { name: 'Stäng' }).click()
  await expect(page.locator('.lightbox[open]')).toHaveCount(0)
})

test('stämningsbilderna hämtas i full storlek när en smal skärm med hög upplösning behöver det', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'egen viewport och DPR')
  const context = await browser.newContext({ viewport: { width: 320, height: 700 }, deviceScaleFactor: 3, reducedMotion: 'reduce', baseURL: 'http://localhost:4173' })
  const page = await context.newPage()
  await page.goto('/')
  await ask(page, 'Var har hon jobbat och studerat?')
  const image = page.locator('.mood-images img').first()
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate((el) => el.complete && el.naturalWidth)).toBeGreaterThan(0)
  expect(await image.evaluate((el) => el.currentSrc)).not.toMatch(/-600\.webp$/)
  await context.close()
})

test('caset om AI-assistenten har inget prova själv-tips', async ({ page }) => {
  await ask(page, 'Vad har hon gjort på Jordbruksverket?')
  await expect(page.locator('.bot-body').last()).toContainText('Tekniker:')
  await expect(page.getByText('Prova själv')).toHaveCount(0)
})

test('knapparna under svaret ligger till höger och står still', async ({ page }) => {
  await ask(page, 'Vem är My?')
  const row = page.locator('.actions-row').last()
  const body = await page.locator('.bot-body').last().boundingBox()
  const copy = row.getByRole('button', { name: 'Kopiera' })
  const before = await copy.boundingBox()
  // Sista knappen slutar vid svarets högerkant (±8 px för den optiska marginalen)
  const last = await row.getByRole('button').last().boundingBox()
  expect(Math.abs(last.x + last.width - (body.x + body.width))).toBeLessThanOrEqual(8)
  // Statustexten får inte flytta knapparna
  await row.getByRole('button', { name: 'Bra svar' }).click()
  await expect(row.getByRole('status')).toHaveText('Tack för feedbacken!')
  expect((await copy.boundingBox()).x).toBeCloseTo(before.x, 0)
})

test('kopieringsknappen under svaret säger till om det lyckas eller misslyckas', async ({ page, context }) => {
  // #162: meddelandet visas också när urklippet är spärrat, och ett nytt klick annonseras igen
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await ask(page, 'Vem är My?')
  const row = page.locator('.actions-row').last()
  const status = row.getByRole('status')
  await row.getByRole('button', { name: 'Kopiera' }).click()
  await expect(status).toHaveText('Svaret är kopierat')
  await row.getByRole('button', { name: 'Kopierat' }).click()
  await expect(status).toHaveText('')
  await expect(status).toHaveText('Svaret är kopierat')
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('nekad')) })
  await row.getByRole('button', { name: 'Kopierat' }).click()
  await expect(status).toHaveText('Det gick inte att kopiera. Markera texten och kopiera själv.')
  await expect(row.getByRole('button', { name: 'Kopiera' })).toBeVisible()
  await audit(page, 'kopiering misslyckades')
})

test('tacket för feedback kommer inte tillbaka efter en kopiering', async ({ page, context }) => {
  // #164: statusraden visar bara meddelandet från den senaste handlingen
  await page.clock.install()
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await ask(page, 'Vem är My?')
  const row = page.locator('.actions-row').last()
  const status = row.getByRole('status')
  const good = row.getByRole('button', { name: 'Bra svar' })
  await good.click()
  await page.clock.runFor(100)
  await expect(status).toHaveText('Tack för feedbacken!')
  await page.clock.runFor(4000)
  await expect(status).toHaveText('')
  await expect(good).toHaveAttribute('aria-pressed', 'true')
  await row.getByRole('button', { name: 'Kopiera' }).click()
  await page.clock.runFor(100)
  await expect(status).toHaveText('Svaret är kopierat')
  await page.clock.runFor(4000)
  await expect(status).toHaveText('')
  // Inget tack när man tar bort sitt betyg, och tacket försvinner då direkt
  await good.click()
  await page.clock.runFor(100)
  await expect(status).toHaveText('')
  await expect(good).toHaveAttribute('aria-pressed', 'false')
  await row.getByRole('button', { name: 'Dåligt svar' }).click()
  await page.clock.runFor(100)
  await expect(status).toHaveText('Tack för feedbacken!')
  await row.getByRole('button', { name: 'Dåligt svar' }).click()
  await page.clock.runFor(100)
  await expect(status).toHaveText('')
  // Ett betyg som ångras direkt ger inget tack
  await good.click()
  await good.click()
  await page.clock.runFor(200)
  await expect(good).toHaveAttribute('aria-pressed', 'false')
  await expect(status).toHaveText('')
})

test('knapparna står still på smal skärm på engelska', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.reload()
  await ask(page, 'Who is My?')
  const row = page.locator('.actions-row').last()
  const good = row.getByRole('button', { name: 'Good answer' })
  // Knapparnas läge i förhållande till raden – sidan kan scrolla när man klickar
  const positions = () => row.evaluate((r) => {
    const top = r.getBoundingClientRect()
    return [...r.querySelectorAll('button')].map((b) => {
      const box = b.getBoundingClientRect()
      return [Math.round(box.x - top.x), Math.round(box.y - top.y)]
    })
  })
  const before = await positions()
  await good.click()
  await expect(row.getByRole('status')).toHaveText('Thanks for the feedback!')
  expect(await positions()).toEqual(before)
  // Det längsta meddelandet, kopieringsfelet, flyttar inte heller knapparna
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('nekad')) })
  await row.getByRole('button', { name: 'Copy' }).click()
  await expect(row.getByRole('status')).toHaveText('Couldn’t copy. Select the text and copy it yourself.')
  expect(await positions()).toEqual(before)
})

test('matchning mot jobbannons', async ({ page }) => {
  await page.locator('.prompt-card', { hasText: 'Matcha' }).click()
  await page.getByRole('button', { name: 'Prova med en exempelannons' }).click()
  await expect(page.locator('.badge').first()).toBeVisible()
  await audit(page, 'matchning')
})

test('matchningen kan kopieras som sammanfattning och skrivas ut', async ({ page, context }) => {
  // Kopiera sammanfattning: matchande krav, luckor och kontakt som ren text (#4)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.locator('.prompt-card', { hasText: 'Matcha' }).click()
  await page.getByRole('button', { name: 'Prova med en exempelannons' }).click()
  const match = page.locator('.match')
  await match.getByRole('button', { name: 'Kopiera sammanfattning' }).click()
  await expect(match.getByRole('status')).toHaveText('Sammanfattningen är kopierad')
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toMatch(/^Matchning mot jobbannons – My Brindesjö/)
  expect(text).toMatch(/\d+ av \d+ kompetenser matchar helt\./)
  expect(text).toContain('Matchar helt:\n- ')
  expect(text).toContain('Kontakt:\nMejl: my.brindesjo@gmail.com\nLinkedIn: https://www.linkedin.com/in/mybrindesjo/\nGitHub: https://github.com/mybrindesjo')
  // Rubriken och kontaktlistan för utskriften syns inte på skärmen
  await expect(match.locator('.match-head')).toBeHidden()
  await expect(match.locator('.match-contact')).toBeHidden()
  await audit(page, 'matchning med knappar')

  // Utskrift: bara matchningen, i ljust tema, även när sidan är mörk
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; window.print = () => {} })
  await match.getByRole('button', { name: 'Skriv ut eller spara som PDF' }).click()
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(match.locator('table')).toBeVisible()
  await expect(match.locator('.match-head')).toBeVisible()
  await expect(match.locator('.match-contact')).toContainText('my.brindesjo@gmail.com')
  await expect(match.getByRole('button', { name: 'Kopiera sammanfattning' })).toBeHidden()
  for (const sel of ['.composer', '.sidebar', '.follow-ups', '.actions-row', '.bubble']) {
    for (const el of await page.locator(sel).all()) await expect(el).toBeHidden()
  }
  // När utskriftsdialogen stängs blir allt som förut
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  await page.emulateMedia({ media: 'screen' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('html')).not.toHaveClass(/print-match/)
  await expect(match.locator('.match-head')).toBeHidden()
})

test('matchningen säger till när kopieringen misslyckas', async ({ page }) => {
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('nekad')) })
  await page.locator('.prompt-card', { hasText: 'Matcha' }).click()
  await page.getByRole('button', { name: 'Prova med en exempelannons' }).click()
  const match = page.locator('.match')
  await match.getByRole('button', { name: 'Kopiera sammanfattning' }).click()
  await expect(match.getByRole('status')).toHaveText('Det gick inte att kopiera. Markera texten och kopiera själv.')
})

test('mobilmeny', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Menyknappen finns bara på mobil')
  await page.getByRole('button', { name: 'Öppna meny' }).click()
  await expect(page.getByRole('button', { name: 'Ny chatt', exact: true })).toBeVisible()
  await audit(page, 'mobilmeny')
})

test('tokenbaren visar bara totalen', async ({ page }) => {
  await ask(page, 'Vem är My?')
  await expect(page.locator('.token-total')).toHaveText(/^[\d\s]+ \/ 4\s000 tokens \(\d+ %\)$/)
  await expect(page.locator('.token-legend')).not.toContainText(/Meddelanden|Svar/)
  await expect(page.locator('.token-track .token-seg')).toHaveCount(1)
})

test('tid, tokens och följdfrågor visas alltid utan preferenser', async ({ page }) => {
  // Preferenserna är borttagna; standardvalen gäller alltid (#118)
  await ask(page, 'Vem är du?')
  await expect(page.locator('.msg-meta').last()).toContainText('tokens')
  await expect(page.locator('.follow-ups').last()).toBeVisible()
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+K' : 'Control+K')
  await page.getByRole('combobox').fill('läs upp')
  await expect(page.getByRole('option', { name: /Läs upp svaren/ })).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('prefs'))).toBeNull()
})

test('projekt i canvas', async ({ page }) => {
  await ask(page, 'Visa dina projekt')
  await page.locator('.attachment').first().click()
  await expect(page.locator('#canvas-title')).toBeFocused()
  await audit(page, 'canvas')
  await page.keyboard.press('Escape')
  await expect(page.locator('.canvas')).toHaveCount(0)
})

test('skolprojekten är märkta på korten och i projektet, på båda språken', async ({ page }) => {
  await ask(page, 'Visa dina projekt')
  const cards = page.locator('.attachment')
  await expect(cards).toHaveCount(6)
  // Examensarbetet och jobbet först, sedan de fyra skolprojekten (#125)
  await expect(cards.nth(0).locator('.attachment-context')).toHaveText('Examensarbete · Jordbruksverket')
  await expect(cards.nth(1).locator('.attachment-context')).toHaveText('Arbete · AI-labbet')
  const school = cards.filter({ hasText: 'Skolprojekt' })
  await expect(school).toHaveCount(4)
  for (const card of await school.all()) {
    await expect(card.locator('.attachment-context')).toHaveText('Skolprojekt · Chas Academy')
  }
  await page.locator('summary', { hasText: 'Tidigare projekt' }).click()
  await school.first().click()
  await expect(page.locator('.case-context')).toHaveText('Skolprojekt · Chas Academy')
  await audit(page, 'skolprojekt')

  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.goto('/#/projekt/stalltid')
  await page.reload()
  await expect(page.locator('.case-context')).toHaveText('School project · Chas Academy')
})

test('skolprojekten ligger hopfällda under Tidigare projekt, i svaret och i sidopanelen (#170)', async ({ page, isMobile }) => {
  await ask(page, 'Visa dina projekt')
  const body = page.locator('.bot-body').last()
  await expect(body.locator('.attachment:visible')).toHaveCount(2)
  const earlier = ['BuildBoard', 'Stalltid', 'Todo App', 'First portfolio']
  await expect(body.locator('.attachment', { hasText: 'Todo App' })).toBeHidden()
  // Rubriken fälls ut med tangentbordet
  await body.locator('summary', { hasText: 'Tidigare projekt' }).focus()
  await page.keyboard.press('Enter')
  for (const name of earlier) await expect(body.locator('.attachment', { hasText: name })).toBeVisible()
  await audit(page, 'tidigare projekt')
  // Sidopanelen: Projekt visar de två starkaste, Tidigare projekt är hopfällt tills det fälls ut
  if (!isMobile) {
    const side = page.locator('#sidebar')
    await expect(side.locator('#side-projects-list a')).toHaveCount(2)
    const toggle = side.getByRole('button', { name: 'Tidigare projekt', exact: true })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(side.getByRole('link', { name: 'Todo App' })).toBeHidden()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    for (const name of earlier) await expect(side.getByRole('link', { name })).toBeVisible()
    // På ett tidigare projekt är avsnittet utfällt, även efter omladdning
    await toggle.click()
    await page.goto('/#/projekt/stalltid')
    await page.reload()
    await expect(side.getByRole('link', { name: 'Stalltid' })).toHaveAttribute('aria-current', 'page')
    // Där gör rubriken inget, så den är bara text
    await expect(side.getByRole('button', { name: 'Tidigare projekt', exact: true })).toHaveCount(0)
    await expect(side.getByRole('heading', { name: 'Tidigare projekt' })).toBeVisible()
  }
  // Översikten skriver ut alla projekt, även de hopfällda
  await page.goto('/#/oversikt')
  await expect(page.locator('.overview .attachment:visible')).toHaveCount(2)
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')))
  await expect(page.locator('.overview .attachment:visible')).toHaveCount(6)
})

test('varje kompetens visar var den har använts (#171)', async ({ page }) => {
  await ask(page, 'Vilka tekniker kan du?')
  const body = page.locator('.bot-body').last()
  const table = body.getByRole('region', { name: 'Kompetenser' }).getByRole('table')
  await expect(table.getByRole('columnheader', { name: 'Används i' })).toBeVisible()
  // Varje kompetensrad har minst ett bevis som länk
  const rows = table.locator('tr[data-row]')
  for (const row of await rows.all()) expect(await row.getByRole('link').count()).toBeGreaterThan(0)
  const react = table.getByRole('row', { name: /^React / })
  await expect(react.getByRole('link', { name: 'Todo App' })).toHaveAttribute('href', '#/projekt/todoapp')
  await expect(react.getByRole('link', { name: 'den här sidans kod' })).toHaveAttribute('href', 'https://github.com/mybrindesjo/myPortfolio')
  // Kompetenser utan case samlas för sig, utan länkar
  const more = body.locator('p', { hasText: 'Fler kompetenser i mitt CV' })
  await expect(more).toContainText('React Native')
  await expect(more.getByRole('link')).toHaveCount(0)
  await react.getByRole('link', { name: 'Todo App' }).click()
  await expect(page.locator('#canvas-title')).toHaveText('Todo App')
  await audit(page, 'kompetenser')
})

test('märkningen på projektkorten syns hel på smal skärm på engelska', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.reload()
  await ask(page, 'Show your projects')
  const labels = page.locator('.attachment-context')
  await expect(labels).toHaveCount(6)
  await expect(labels.filter({ hasText: 'School project · Chas Academy' })).toHaveCount(4)
  for (const label of await labels.all()) {
    expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('examensarbetet och arbetet på AI-labbet finns som projekt, utan skärmdumpar', async ({ page }) => {
  // Inga skärmdumpar från Ragnar (#125). Examensarbetet har Ragnars logotyp (#197), jobbet
  // Jordbruksverkets (#134)
  await ask(page, 'Vad har du gjort på Jordbruksverket?')
  await page.getByRole('link', { name: 'Läs om mitt examensarbete' }).click()
  await expect(page.locator('#canvas-title')).toHaveText('AI för alla')
  await expect(page.locator('#canvas-title')).toBeFocused()
  await expect(page.locator('.case-section img')).toHaveCount(0)
  await expect(page.locator('.case-cover img')).toHaveAttribute('src', /Ragnar\/logo\.webp$/)
  await expect(page.getByRole('heading', { level: 3, name: /Frågeställningar/ })).toBeVisible()
  await audit(page, 'examensarbetet som projekt')
  await page.goto('/#/projekt/ai-labbet')
  await expect(page.locator('#canvas-title')).toHaveText('Jordbruksverkets AI-labb')
  // Vad Ragnar är, för den som inte känner till den (#199)
  await expect(page.locator('.canvas')).toContainText('Den lanserades i oktober 2025 och körs på myndighetens egna servrar')
  await expect(page.locator('.case-section img')).toHaveCount(0)
  await expect(page.locator('.case-cover img')).toHaveAttribute('src', /jordbruksverket\.webp$/)
  await audit(page, 'AI-labbet som projekt')
  // Namnen följer språket, även i sidopanelens lista
  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.goto('/#/projekt/ai-for-alla')
  await page.reload()
  await expect(page.locator('#canvas-title')).toHaveText('AI for everyone')
})

test('projektens färger visas som text och färgrutor i stället för bilder', async ({ page }) => {
  await page.goto('/#/projekt/buildboard')
  await page.reload()
  const colors = page.locator('.colors')
  await expect(colors.getByRole('heading', { level: 4, name: 'Varumärkesfärger' })).toBeVisible()
  await expect(colors).toContainText('Lila')
  await expect(colors).toContainText('#AD45D3')
  await expect(colors.locator('.swatch')).toHaveCount(10)
  await expect(page.locator('img[src*="color.webp"]')).toHaveCount(0)
  await expect(colors.getByRole('list')).toHaveCount(3)
  await audit(page, 'palett')
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
  await audit(page, 'palett i mörkt läge')

  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.goto('/#/projekt/stalltid')
  await page.reload()
  await expect(page.locator('.colors')).toContainText('Brand colours')
  await expect(page.locator('.colors')).toContainText('Beige')
})

test('projektkorten öppnar projektet även om musen rör sig lite under klicket', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'musrörelse')
  const dragClick = async (locator, dx, at = 'start') => {
    // Mät tills kortet står still – bilder som laddas kan annars flytta det efter mätningen
    let box = null
    for (let i = 0; i < 20; i++) {
      await locator.scrollIntoViewIfNeeded()
      const now = await locator.boundingBox()
      if (box && now && box.x === now.x && box.y === now.y) break
      box = now
      await page.waitForTimeout(100)
    }
    const x = at === 'start' ? box.x + 30 : box.x + box.width - 30
    const y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + dx, y + 1, { steps: 3 })
    await page.mouse.up()
  }
  // Nästa projekt i panelen, både på logotypen och på texten
  await page.goto('/#/projekt/buildboard')
  await dragClick(page.locator('.next-project .project-item'), 6)
  await expect(page.locator('#canvas-title')).toHaveText('Stalltid')
  await dragClick(page.locator('.next-project .project-item'), 6, 'end')
  await expect(page.locator('#canvas-title')).toHaveText('Todo App')

  // Sidopanelens projektlista och länken Agenter
  await dragClick(page.locator('.side-list a', { hasText: 'AI för alla' }), 6)
  await expect(page.locator('#canvas-title')).toHaveText('AI för alla')
  await dragClick(page.locator('.side-action', { hasText: 'Agenter' }), 6)
  await expect(page).toHaveURL(/#\/agenter$/)

  // Projektkorten under svaret
  await page.goto('/')
  await ask(page, 'Visa dina projekt')
  await dragClick(page.locator('.attachment').first(), 6)
  await expect(page.locator('#canvas-title')).toHaveText('AI för alla')

  // Knappen på sidan som inte finns
  await page.goto('/#/finns-inte')
  await dragClick(page.getByRole('link', { name: 'Till startsidan' }), 6)
  await expect(page.locator('#ask-input')).toBeVisible()
})

test('projekten går att prova i en förhandsvisning som laddas vid klick', async ({ page, isMobile }) => {
  await page.goto('/#/projekt/todoapp')
  await page.reload()
  const section = page.locator('.has-preview')
  if (isMobile) {
    // På smal skärm visas skärmdumparna i stället för förhandsvisningen
    await expect(section.locator('.preview-stage')).toBeHidden()
    await expect(section.getByRole('link', { name: 'Öppna appen' })).toBeVisible()
    await expect(section.locator('.gallery-item')).toHaveCount(4)
    return
  }
  await expect(page.locator('iframe')).toHaveCount(0)
  await expect(section.locator('.gallery')).toBeHidden()
  await audit(page, 'förhandsvisning före klick')
  await expect(page.getByRole('button', { name: 'Starta förhandsvisningen' })).toHaveAccessibleDescription(/hämtas från mytodapp\.netlify\.app/)

  await expect(section.getByRole('heading', { level: 3, name: 'Prova appen' })).toBeVisible()
  await expect(section.locator('.preview-bar').getByRole('link', { name: 'Öppna appen' })).toBeVisible()
  await page.getByRole('button', { name: 'Starta förhandsvisningen' }).click()
  const frame = page.locator('iframe[title="Förhandsvisning av Todo App"]')
  await expect(frame).toHaveAttribute('src', 'https://mytodapp.netlify.app')
  await expect(frame).toBeFocused()
  await expect(page.locator('.preview-frame')).toHaveCSS('outline-style', 'solid')

  await page.getByRole('button', { name: 'Mobil' }).click()
  await expect(page.getByRole('button', { name: 'Mobil' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.preview-frame')).toHaveClass(/is-mobile/)
  await expect(page.locator('iframe')).toHaveAttribute('title', 'Förhandsvisning av Todo App (mobil)')
  // Den externa sidan granskas inte här – bara ramen runt den
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .exclude('.preview-frame')
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])

  // Stäng laddar ur förhandsvisningen och ger fokus tillbaka till startknappen
  await page.getByRole('button', { name: 'Stäng förhandsvisningen' }).click()
  await expect(page.locator('iframe')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Starta förhandsvisningen' })).toBeFocused()

  // Figma-prototyper bäddas in via Figmas inbäddning, och skärmdumparna ligger kvar
  await page.goto('/#/projekt/stalltid')
  await page.getByRole('button', { name: 'Starta förhandsvisningen' }).click()
  await expect(page.locator('iframe')).toHaveAttribute('src', /^https:\/\/www\.figma\.com\/embed\?embed_host=share&url=/)
  await expect(page.locator('.has-preview .gallery')).toBeVisible()
})

test('agenter', async ({ page }) => {
  await page.goto('/#/agenter')
  await expect(page.getByRole('heading', { level: 1, name: 'Agenter' })).toBeVisible()
  await audit(page, 'agentvyn')
  await page.locator('.agent-card', { hasText: 'Rekryteraren' }).getByRole('button', { name: 'Använd' }).click()
  await expect(page.locator('.welcome-agent')).toContainText('Rekryteraren')
  await expect(page.locator('#ask-input')).toBeFocused()
  // Agenten får en egen rad ovanför, så textfältet behåller sin bredd även vid 320 px (#123)
  const size = page.viewportSize()
  await page.setViewportSize({ width: 320, height: 640 })
  const [chip, input] = await Promise.all([page.locator('.agent-chip').boundingBox(), page.locator('#ask-input').boundingBox()])
  expect(chip.y + chip.height).toBeLessThanOrEqual(input.y + 1)
  expect(input.width).toBeGreaterThan(96)
  await page.setViewportSize(size)
  await page.locator('.prompt-card').first().click()
  await expect(page.locator('.lens')).toBeVisible()
  await audit(page, 'svar från agent')
})

test('röntgenläge', async ({ page }) => {
  await page.getByRole('button', { name: /Röntgen/ }).click()
  await expect(page.locator('.xray-panel')).toBeVisible()
  await audit(page, 'röntgenläge')

  // Synsimulering och bara tangentbord
  await page.getByLabel('Syn').selectOption('deut')
  await expect(page.locator('html')).toHaveAttribute('data-sim', 'deut')
  await page.getByLabel('Bara tangentbord').check()
  await expect(page.locator('html')).toHaveAttribute('data-keyboard-only', '')
  await audit(page, 'röntgenläge med simulering')

  // Skärmläsarvyn går igenom sidan i läsordning
  await page.getByRole('button', { name: 'Nästa' }).click()
  await expect(page.locator('.reader-now')).toContainText('1/')
  await expect(page.locator('.xr-reader')).toBeVisible()

  // Stängs röntgenläget försvinner simuleringarna
  await page.getByRole('button', { name: 'Stäng röntgenläget' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-sim')
  await expect(page.locator('html')).not.toHaveAttribute('data-keyboard-only')
})

test('skärmläsarvyn läser metaraden i en flexrad som en del', async ({ page }) => {
  await ask(page, 'Vem är My?')
  await page.getByRole('button', { name: /Röntgen/ }).click()
  const now = page.locator('.reader-now')
  const next = page.getByRole('button', { name: 'Nästa' })
  for (let i = 0; i < 60 && !(await now.innerText()).includes('tokens'); i++) await next.click()
  await expect(now, 'metaraden hittades inte inom 60 steg').toContainText('tokens')
  // Datum och tokenantal i samma del
  await expect(now).toHaveText(/\d+\/\d+ \S.*\d{2}:\d{2} · \d+ tokens$/)
  // ...men rubriken efter metaraden är en egen del
  await next.click()
  await expect(now).toHaveText(/^\d+\/\d+ Du skrev, rubrik nivå 2$/)
})

test('långt chattnamn kortas av utan att trycka ihop knapparna', async ({ page }) => {
  await ask(page, 'Kan du berätta mer om vilka projekt hon har gjort och hur hon arbetar med tillgänglighet i dem?')
  const title = page.locator('.chat-title')
  await expect(title).toContainText('Kan du berätta mer')
  for (const button of await page.locator('.topbar button:visible').all()) {
    const box = await button.boundingBox()
    expect(box.width, await button.innerText()).toBeGreaterThanOrEqual(36)
  }
})

test.describe('guidad tur', () => {
  const firstVisit = async (page) => {
    await page.evaluate(() => localStorage.removeItem('tour'))
    await page.reload()
  }

  test('visas första besöket, går att stega igenom och visas inte igen', async ({ page, isMobile }) => {
    await firstVisit(page)
    const step1 = page.getByRole('dialog', { name: /Steg 1 av 3/ })
    await expect(step1).toBeVisible()
    await expect(step1).toBeFocused()
    await expect(page.locator('.composer')).toHaveAttribute('data-tour-target', '')
    await audit(page, 'guidad tur')
    // Ljusytan följer målets rundade hörn och ligger runt målet (#145)
    const spotMatches = (selector) => page.evaluate((sel) => {
      const el = document.querySelector(sel)
      const spot = document.querySelector('.tour-spot')
      const t = el.getBoundingClientRect()
      const s = spot.getBoundingClientRect()
      const own = parseFloat(getComputedStyle(el).borderTopLeftRadius)
      const want = Math.min(own + 8, s.width / 2, s.height / 2)
      return own > 0 && Math.abs(parseFloat(spot.style.borderRadius) - want) < 1
        && s.left <= t.left && s.top <= t.top && s.right >= t.right && s.bottom >= t.bottom
    }, selector)
    await expect.poll(() => spotMatches('.composer')).toBe(true)

    await step1.getByRole('button', { name: 'Nästa' }).click()
    const step2 = page.getByRole('dialog', { name: /Steg 2 av 3/ })
    await expect(step2).toBeFocused()
    // Agenterna nås via menyn på mobil och via sidopanelen på desktop
    // På mobil pekar turen på Agenter i flikraden (#80)
    await expect(page.locator(isMobile ? '.tabbar [data-tour="agents-tab"]' : '.sidebar a[href$="agenter"]')).toHaveAttribute('data-tour-target', '')

    await step2.getByRole('button', { name: 'Nästa' }).click()
    const step3 = page.getByRole('dialog', { name: /Steg 3 av 3/ })
    await expect(step3).toBeFocused()
    await expect(page.locator('.xray-btn')).toHaveAttribute('data-tour-target', '')
    await expect.poll(() => spotMatches('.xray-btn')).toBe(true)
    await expect(step3.getByRole('button', { name: 'Hoppa över' })).toHaveCount(0)
    await step3.getByRole('button', { name: 'Tillbaka' }).click()
    await expect(page.getByRole('dialog', { name: /Steg 2 av 3/ })).toBeFocused()
    await page.getByRole('button', { name: 'Nästa' }).click()
    await page.getByRole('button', { name: 'Klar' }).click()

    await expect(page.locator('.tour')).toHaveCount(0)
    await expect(page.locator('[data-tour-target]')).toHaveCount(0)
    if (!isMobile) await expect(page.locator('#ask-input')).toBeFocused()

    await page.reload()
    await expect(page.locator('#ask-input')).toBeVisible()
    await page.waitForTimeout(700)
    await expect(page.locator('.tour')).toHaveCount(0)
  })

  test('pekar på knappen som visar sidopanelen när den är hopfälld', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Sidopanelen fälls bara ihop på desktop')
    await page.evaluate(() => { localStorage.setItem('sidebar', 'collapsed'); localStorage.removeItem('tour') })
    await page.reload()
    await page.getByRole('dialog', { name: /Steg 1 av 3/ }).getByRole('button', { name: 'Nästa' }).click()
    const step2 = page.getByRole('dialog', { name: /Steg 2 av 3/ })
    await expect(step2).toContainText('Visa sidopanelen med den här knappen')
    await expect(page.locator('[data-tour="expand"]')).toHaveAttribute('data-tour-target', '')
  })

  test('är modal och får plats även vid 400 % zoom', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 })
    await firstVisit(page)
    const tour = page.locator('.tour')
    await expect(tour).toBeVisible()
    expect(await tour.evaluate((el) => el.matches(':modal'))).toBe(true)
    for (const n of [1, 2, 3]) {
      const box = await tour.boundingBox()
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(256)
      const next = tour.getByRole('button', { name: n < 3 ? 'Nästa' : 'Klar' })
      await next.scrollIntoViewIfNeeded()
      await next.click()
    }
    await expect(tour).toHaveCount(0)
  })

  test('Esc och Hoppa över stänger turen', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Esc testas med tangentbord på desktop')
    await firstVisit(page)
    await expect(page.locator('.tour')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.tour')).toHaveCount(0)
    await expect(page.locator('#ask-input')).toBeFocused()
  })

  test('kan startas igen från inställningarna', async ({ page, isMobile }) => {
    await openSettings(page, isMobile)
    await page.getByRole('button', { name: 'Visa introduktionen' }).click()
    const step1 = page.getByRole('dialog', { name: /Steg 1 av 3/ })
    await expect(step1).toBeFocused()
    await step1.getByRole('button', { name: 'Hoppa över' }).click()
    await expect(page.locator('.tour')).toHaveCount(0)
    if (!isMobile) await expect(page.locator('.profile-btn')).toBeFocused()
  })

  test('kan startas från kommandopaletten', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Kortkommandot testas på desktop')
    await page.locator('#ask-input').focus()
    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('introduktion')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog', { name: /Steg 1 av 3/ })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('#ask-input')).toBeFocused()
  })

  test('visas inte för den som kommer via en delad fråga', async ({ page }) => {
    await page.evaluate(() => localStorage.removeItem('tour'))
    await page.goto('/#/?q=skills')
    await page.reload()
    await expect(page.locator('.actions-row').last()).toBeVisible()
    await page.waitForTimeout(700)
    await expect(page.locator('.tour')).toHaveCount(0)
  })
})

test.describe('tangentbord', () => {
  test.skip(({ isMobile }) => isMobile, 'Tangentbordstester körs på desktop')

  test('hoppa-länken leder till skrivfältet', async ({ page }) => {
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Hoppa till skrivfältet' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#ask-input')).toBeFocused()
  })

  test('"/" fokuserar skrivfältet och Enter skickar', async ({ page }) => {
    await page.locator('body').press('/')
    await expect(page.locator('#ask-input')).toBeFocused()
    await page.keyboard.type('Vem är My?')
    await page.keyboard.press('Enter')
    await expect(page.locator('.exchange')).toHaveCount(1)
    await expect(page.locator('.chat-title')).toHaveText('Vem är My?')
  })

  test('Esc stänger menyer och fokus går tillbaka', async ({ page }) => {
    const profile = page.locator('.profile-btn')
    await profile.click()
    await page.keyboard.press('Escape')
    await expect(page.locator('#settings')).toHaveCount(0)
    await expect(profile).toBeFocused()
  })

  test('kommandopaletten öppnas med Ctrl/⌘+K och styrs med pilar, Enter och Esc', async ({ page }) => {
    const input = page.locator('#ask-input')
    await input.focus()
    await page.keyboard.press('ControlOrMeta+k')
    const palette = page.getByRole('dialog', { name: 'Sök och kommandon' })
    const combo = palette.getByRole('combobox')
    await expect(palette).toBeVisible()
    await expect(combo).toBeFocused()
    await audit(page, 'kommandopalett')

    // Pilarna flyttar det aktiva alternativet, fokus stannar i sökfältet
    const first = await combo.getAttribute('aria-activedescendant')
    await page.keyboard.press('ArrowDown')
    await expect(combo).not.toHaveAttribute('aria-activedescendant', first)
    await expect(palette.locator('[aria-selected="true"]')).toHaveCount(1)
    await expect(combo).toBeFocused()

    // Esc stänger och fokus går tillbaka dit det var
    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
    await expect(input).toBeFocused()

    // Sök och kör en fråga med Enter
    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('vem är')
    await expect(palette.getByRole('option')).toHaveCount(1)
    await page.keyboard.press('Enter')
    await expect(palette).toBeHidden()
    await expect(page.locator('.chat-title')).toHaveText('Vem är du?')
    await expect(input).toBeFocused()
  })

  test('kommandopaletten når projekt och inställningar', async ({ page }) => {
    const button = page.getByRole('button', { name: 'Sök och kommandon' })
    await button.click()
    const palette = page.getByRole('dialog', { name: 'Sök och kommandon' })
    await page.keyboard.type('mörkt tema')
    await page.keyboard.press('Enter')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(button).toBeFocused()
    await audit(page, 'mörkt tema via kommandopaletten')

    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('stalltid')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#\/projekt\/stalltid/)
    await expect(palette).toBeHidden()

    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('visa alla agenter')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { level: 1, name: 'Agenter' })).toBeFocused()

    await page.keyboard.press('ControlOrMeta+k')
    await page.keyboard.type('finns inte xyz')
    await expect(palette.getByRole('status')).toHaveText('Inga träffar')
    await expect(palette.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
  })
})

test('kommandopaletten fungerar på mobil via knappen', async ({ page }) => {
  await page.getByRole('button', { name: 'Sök och kommandon' }).click()
  const palette = page.getByRole('dialog', { name: 'Sök och kommandon' })
  await expect(palette).toBeVisible()
  // Stängknappen fungerar utan Esc-tangent, t.ex. på pekskärm
  await palette.getByRole('button', { name: 'Stäng' }).click()
  await expect(palette).toBeHidden()
  await page.getByRole('button', { name: 'Sök och kommandon' }).click()
  await palette.getByRole('option', { name: 'Visa dina projekt' }).click()
  await expect(palette).toBeHidden()
  await expect(page.locator('.chat-title')).toHaveText('Visa dina projekt')
  await audit(page, 'efter kommandopaletten')
})

test('flikikonen är profilbilden', async ({ page }) => {
  // Profilbilden som PNG-ikoner i fliken och på hemskärmen (#107)
  const icons = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((links) =>
    links.map((l) => ({ href: l.href, sizes: l.getAttribute('sizes') })))
  expect(icons.map((i) => i.href.split('/').pop())).toEqual(['favicon-32.png', 'favicon-16.png', 'apple-touch-icon.png'])
  for (const { href } of icons) {
    const size = await page.evaluate(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      return [img.naturalWidth, img.naturalHeight]
    }, href)
    const n = href.endsWith('apple-touch-icon.png') ? 180 : Number(href.match(/favicon-(\d+)/)[1])
    expect(size).toEqual([n, n])
  }
})

test('toppraden och flikraden döljs vid scroll nedåt på mobil', async ({ page, isMobile }) => {
  // Glider undan vid scroll nedåt, kommer tillbaka uppåt och när fokus hamnar i dem (#115)
  test.skip(!isMobile, 'Bara på mobil')
  await page.locator('#ask-input').fill('Var har du jobbat och studerat?')
  await page.keyboard.press('Enter')
  await expect(page.locator('.app')).toHaveClass(/has-messages/)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeGreaterThan(120)
  const moved = (sel) => page.locator(sel).evaluate((el) => getComputedStyle(el).transform !== 'none')
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  // Scrolla och vänta in scrollhändelsen, så att två scrollningar inte slås ihop till en
  const scroll = (y) => page.evaluate((y) => new Promise((done) => {
    if (scrollY === y) return done()
    addEventListener('scroll', () => requestAnimationFrame(() => done()), { once: true })
    scrollTo(0, y)
  }), y)

  await scroll(0)
  await scroll(max)
  await expect(page.locator('html')).toHaveAttribute('data-bars', 'hidden')
  await expect.poll(() => moved('.topbar')).toBe(true)
  await expect.poll(() => moved('.tabbar')).toBe(true)
  // Skrivfältet ligger kvar och går att nå
  await expect(page.locator('#ask-input')).toBeInViewport()

  // Fokus i flikraden visar den igen
  await page.locator('.tabbar a').first().focus()
  await expect.poll(() => moved('.tabbar')).toBe(false)

  // Scroll uppåt visar raderna
  await scroll(max - 40)
  await expect(page.locator('html')).not.toHaveAttribute('data-bars')
  await expect.poll(() => moved('.topbar')).toBe(false)

  // Fokus in i den dolda toppraden visar den utan att sidan hoppar
  await scroll(max)
  await expect(page.locator('html')).toHaveAttribute('data-bars', 'hidden')
  const before = await page.evaluate(() => scrollY)
  await page.locator('.topbar .palette-btn').focus()
  await expect(page.locator('html')).not.toHaveAttribute('data-bars')
  expect(await page.evaluate(() => scrollY)).toBe(before)
})

test('raderna ligger kvar under den guidade turen', async ({ page, isMobile }) => {
  // Turen pekar på flikraden och toppraden, så de får inte glida undan bakom den (#115)
  test.skip(!isMobile, 'Bara på mobil')
  await page.locator('#ask-input').fill('Var har du jobbat och studerat?')
  await page.keyboard.press('Enter')
  await expect(page.locator('.app')).toHaveClass(/has-messages/)
  await page.locator('.tabbar').getByText('Inställningar').click()
  await page.getByRole('button', { name: 'Visa introduktionen' }).click()
  await expect(page.locator('dialog.tour')).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(300)
  await expect(page.locator('html')).not.toHaveAttribute('data-bars')
})

test('ingen flikrad i låga, smala fönster; inställningarna nås via menyn', async ({ page, isMobile }) => {
  // 568×320 (mobilen på tvären): flikraden tar inte höjd, och inställningarna finns i menyn (#96)
  test.skip(!isMobile, 'Bara på mobil')
  await page.setViewportSize({ width: 568, height: 320 })
  await ask(page, 'Vem är du?')
  await expect(page.locator('.tabbar')).toBeHidden()
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('main')).paddingBottom)).toBe('0px')
  const composer = await page.locator('.composer-wrap').boundingBox()
  expect(composer.y + composer.height).toBeGreaterThan(320 - 8)
  // Toppraden glider undan när svaret scrollar fram; en liten scroll uppåt tar tillbaka den
  const scroll = (fromEnd) => page.evaluate((d) => new Promise((done) => {
    const y = document.documentElement.scrollHeight - innerHeight - d
    if (Math.abs(scrollY - y) < 1) return done()
    addEventListener('scroll', () => requestAnimationFrame(() => done()), { once: true })
    scrollTo(0, y)
  }), fromEnd)
  // Vänta tills chattens mjuka scroll till frågan har stannat, annars krockar den med scrollningen nedan
  await page.evaluate(() => new Promise((done) => {
    let last = -1, still = 0
    const tick = () => { still = scrollY === last ? still + 1 : 0; last = scrollY; still >= 5 ? done() : requestAnimationFrame(tick) }
    tick()
  }))
  await scroll(0)
  await scroll(30)
  await expect(page.locator('html')).not.toHaveAttribute('data-bars')
  await page.getByRole('button', { name: 'Öppna meny' }).click()
  const profile = page.locator('.profile-btn')
  await expect(profile).toBeVisible()
  await profile.click()
  await expect(page.locator('#settings')).toBeVisible()
  await audit(page, 'inställningar i menyn, lågt fönster')
  // Vrids mobilen upprätt stängs inställningarna i menyn; menyn är kvar, så fokus går till dess stängknapp
  await page.locator('#settings input:checked').first().focus()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.tabbar')).toBeVisible()
  await expect(page.locator('#settings')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Stäng meny' })).toBeFocused()
  await page.keyboard.press('Escape')
  // Och tvärtom: bladet från fliken stängs när fönstret blir lågt, utan att fokus tappas
  await page.locator('.tab-settings').click()
  await expect(page.getByRole('dialog', { name: 'Inställningar' })).toBeVisible()
  await page.setViewportSize({ width: 568, height: 320 })
  await expect(page.getByRole('dialog', { name: 'Inställningar' })).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY')
})

test('ikonknapparna visar en tooltip vid fokus och hover, som döljs med Esc', async ({ page, isMobile }) => {
  // En enhetlig tooltip i stället för webbläsarens title (#93)
  await expect(page.locator('button[title], label[title]')).toHaveCount(0)
  const tip = page.locator('.tooltip')
  const search = page.getByRole('button', { name: 'Sök och kommandon' })
  await search.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(search).toBeFocused()
  await expect(tip).toHaveText(/^Sök och kommandon/)
  await expect(tip).toHaveAttribute('aria-hidden', 'true')
  // Inom fönstret och med läsbar storlek
  const box = await tip.boundingBox()
  const width = page.viewportSize().width
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(width)
  expect(parseFloat(await tip.evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(12)
  // Följer temat: samma bakgrund och text som sidans ytor, och en kant med minst 3:1 mot bakgrunden (#158)
  const colors = () => tip.evaluate((el) => {
    const lum = (c) => {
      // color-mix ger color(srgb 0–1), övriga färger rgb(0–255)
      const scale = c.startsWith('color(') ? 1 : 255
      const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map((v) => { const x = v / scale; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
    const cs = getComputedStyle(el)
    // Kanten mäts mot sidans bakgrund och mot de ytor som ligger närmast tooltipens egen färg
    const probe = document.createElement('div')
    document.body.append(probe)
    const surfaces = ['--bg', '--side', '--soft', '--hover', '--accent-soft'].map((v) => {
      probe.style.backgroundColor = `var(${v})`
      return getComputedStyle(probe).backgroundColor
    })
    probe.remove()
    const line = Math.min(...surfaces.map((s) => ratio(cs.borderTopColor, s)))
    return { light: lum(cs.backgroundColor) > 0.5, text: ratio(cs.color, cs.backgroundColor), line }
  })
  const light = await colors()
  expect(light.light).toBe(true)
  expect(light.text).toBeGreaterThanOrEqual(4.5)
  expect(light.line).toBeGreaterThanOrEqual(3)
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
  const dark = await colors()
  expect(dark.light).toBe(false)
  expect(dark.text).toBeGreaterThanOrEqual(4.5)
  expect(dark.line).toBeGreaterThanOrEqual(3)
  await audit(page, 'tooltip vid fokus i mörkt läge')
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'))
  await audit(page, 'tooltip vid fokus')
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
  await expect(search).toBeFocused()
  if (isMobile) {
    // Pekskärm: ett tryck ger ingen tooltip som fastnar
    await page.getByRole('button', { name: 'Sök och kommandon' }).tap()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.waitForTimeout(500)
    await expect(tip).toHaveCount(0)
    return
  }
  // Hover med mus: syns efter en kort stund, går att hovra över och försvinner när pekaren lämnar
  await page.getByRole('button', { name: 'Bifoga fil', exact: true }).hover()
  await expect(tip).toHaveText('Bifoga fil')
  await tip.hover()
  await expect(tip).toBeVisible()
  await page.mouse.move(5, 300)
  await expect(tip).toHaveCount(0)
  // Knappar med synlig text visar bara sin kompletterande förklaring
  const xray = page.getByRole('button', { name: /Röntgen/ })
  await xray.hover()
  await expect(tip).toHaveText('Visa hur sidan är byggd')
  await expect(xray).toHaveAccessibleDescription('Visa hur sidan är byggd')
  await page.mouse.move(5, 300)
  await expect(tip).toHaveCount(0)
  // I en dialog: tooltipen ligger i dialogen, och första Esc stänger bara tooltipen
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+K' : 'Control+K')
  const dialog = page.getByRole('dialog')
  await page.keyboard.press('Tab')
  await expect(dialog.locator('.tooltip')).toHaveText('Stäng')
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  // Tooltipen följer knappens namn när det ändras
  await page.locator('#ask-input').fill('Hej')
  const xrayMin = page.locator('.xray-min')
  await page.getByRole('button', { name: /Röntgen/ }).click()
  await xrayMin.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expect(tip).toHaveText('Fäll ihop panelen')
  await page.keyboard.press('Enter')
  await expect(tip).toHaveText('Visa panelen')
})

test('startsidan behåller toppraden och flikraden även om den går att scrolla', async ({ page, isMobile }) => {
  // Startsidan är en skärm med raderna; döljs de blir det tomma band upptill och nedtill (#132)
  test.skip(!isMobile, 'Bara på mobil')
  // Som när texten är förstorad eller skärmen är liten: startsidan blir högre än fönstret
  await page.evaluate(() => {
    const extra = document.createElement('div')
    extra.style.height = '1500px'
    document.querySelector('main').append(extra)
  })
  await page.evaluate(() => new Promise((done) => {
    addEventListener('scroll', () => requestAnimationFrame(() => done()), { once: true })
    scrollTo(0, 600)
  }))
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(80)
  await expect(page.locator('html')).not.toHaveAttribute('data-bars')
  await expect(page.locator('.tabbar')).toBeInViewport()
})

test('temat kan följa systemet, även medan sidan är öppen', async ({ page, isMobile }) => {
  // Valet System följer enhetens inställning live och sparas (#108)
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  // Öppna inställningarna: fliken på mobil, profilknappen på desktop
  if (isMobile) await page.locator('.tabbar').getByText('Inställningar').click()
  else await page.locator('.profile-btn').click()
  const system = page.getByRole('radio', { name: 'System' })
  await expect(system).toBeChecked()
  // Eget val går före systemet
  await page.locator('label.choice', { hasText: 'Ljust' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light')
  // Piltangenten flyttar mellan valen
  await page.getByRole('radio', { name: 'Ljust' }).focus()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(system).toBeChecked()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('system')
  // Följer när enheten byter tema medan sidan är öppen
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffffff')
  await audit(page, 'systemtema')
  // Valet finns kvar efter omladdning och ger rätt tema direkt
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('statusfältet har samma färg som toppraden i ljust och mörkt läge (#192)', async ({ page, isMobile }) => {
  const hex = (rgb) => '#' + rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme)
    const { meta, topbar, html } = await page.evaluate(() => ({
      meta: document.querySelector('meta[name="theme-color"]').content,
      topbar: getComputedStyle(document.querySelector('.topbar')).backgroundColor,
      html: getComputedStyle(document.documentElement).backgroundColor,
    }))
    expect(hex(html)).toBe(meta)
    // På mobil är toppraden tät och når upp under statusfältet (på skrivbord är den 96 % tät)
    if (isMobile) expect(hex(topbar)).toBe(meta)
  }
})

test('en full chatt säger det på tokenraden, och nästa fråga startar en ny chatt (#180, #189)', async ({ page, isMobile }) => {
  const long = 'hej '.repeat(2000)
  await ask(page, long)
  const status = page.locator('#token-status')
  await expect(status).toHaveText('')
  // Från 80 % varnar den först
  await ask(page, 'hej '.repeat(1200))
  await expect(status).toHaveText('Chatten är snart full. När den är full startar nästa fråga en ny chatt.')
  await ask(page, long)
  await expect(status).toHaveText('Chatten är full. Nästa fråga startar en ny chatt. Den här finns kvar i chatthistoriken.')
  // Ingen knapp för att starta om – skrivfältet räcker
  await expect(page.getByRole('button', { name: 'Starta ny chatt' })).toHaveCount(0)
  // Statusen står på samma rad som siffrorna (på desktop, där siffrorna syns)
  if (!isMobile) {
    const [s, total] = await Promise.all([status.boundingBox(), page.locator('.token-total').boundingBox()])
    expect(Math.abs(s.y - total.y)).toBeLessThan(total.height)
    expect(s.x).toBeLessThan(total.x)
  }
  const input = page.locator('#ask-input')
  await expect(input).toHaveAttribute('placeholder', 'Ställ en fråga för att starta en ny chatt')
  await audit(page, 'full chatt')

  await ask(page, 'Vem är du?')
  await expect(status).toHaveText('Chatten var full, så frågan startade en ny chatt. Den förra finns kvar i chatthistoriken.')
  await expect(page.locator('.bubble')).toHaveCount(1)
  await expect(input).toHaveAttribute('placeholder', 'Fråga mig vad som helst')
})

test('ett ämne ur sidopanelen i en full chatt startar en ny chatt och säger det', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sidopanelen är en meny på mobil')
  const long = 'hej '.repeat(2000)
  await ask(page, long)
  await ask(page, long)
  await expect(page.locator('#token-status')).toHaveText(/^Chatten är full/)
  await page.getByRole('complementary').getByRole('button', { name: 'Vem är du?' }).click()
  await expect(page.locator('#token-status')).toHaveText('Chatten var full, så frågan startade en ny chatt. Den förra finns kvar i chatthistoriken.')
  await expect(page.locator('.bubble')).toHaveCount(1)
})


test('Utforska och Projekt i sidopanelen går att fälla ihop, och valet sparas (#184)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sidopanelen ligger i menyn på mobil')
  const side = page.locator('#sidebar')
  for (const [name, item] of [['Utforska', side.getByRole('button', { name: 'Vem är du?' })], ['Projekt', side.getByRole('link', { name: 'AI för alla' })]]) {
    const toggle = side.getByRole('button', { name, exact: true })
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(item).toBeVisible()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(item).toBeHidden()
    // Rubriken finns kvar, så avsnittet hittas fortfarande via rubriker
    await expect(side.getByRole('heading', { name, exact: true })).toBeVisible()
  }
  await audit(page, 'hopfällda avsnitt')
  await page.reload()
  await expect(side.getByRole('button', { name: 'Utforska', exact: true })).toHaveAttribute('aria-expanded', 'false')
  // Tangentbord: Enter fäller ut avsnittet igen
  const explore = side.getByRole('button', { name: 'Utforska', exact: true })
  await explore.focus()
  await page.keyboard.press('Enter')
  await expect(explore).toHaveAttribute('aria-expanded', 'true')
  // En sökning visar träffarna även i ett hopfällt avsnitt, och rubriken är då bara text
  await side.getByRole('searchbox').fill('alla')
  await expect(side.getByRole('link', { name: 'AI för alla' })).toBeVisible()
  await expect(side.getByRole('button', { name: 'Projekt', exact: true })).toHaveCount(0)
  await expect(side.getByRole('heading', { name: 'Projekt', exact: true })).toBeVisible()
})

test('Vem är du? visar yrkesnyckeltal och VM 2023 under Fun fact (#167, #210)', async ({ page }) => {
  await ask(page, 'Vem är du?')
  const answer = page.locator('.bot-body').last()
  const numbers = answer.getByRole('heading', { name: 'I siffror' }).locator('xpath=following-sibling::ul[1]')
  await expect(numbers).toContainText('6 veckor')
  // Ragnars användning, bara som text (#195)
  await expect(numbers).toContainText(/Över 100\s000 – promptar har Ragnar besvarat sedan lanseringen i oktober 2025, enligt Jordbruksverket i april 2026/)
  await expect(numbers).not.toContainText('VM 2023')
  const fun = answer.getByRole('heading', { name: 'Fun fact' }).locator('xpath=following-sibling::ul[1]')
  await expect(fun).toContainText('VM 2023')
})

test('översikten visar det viktigaste på en sida utan chatten (#168)', async ({ page, isMobile }) => {
  // #168: nås från startsidan, har roll, case, kompetenser, projekt, erfarenhet och kontakt
  await page.getByRole('link', { name: 'Hellre en snabb översikt? Se allt om mig på en sida' }).click()
  await expect(page).toHaveURL(/#\/oversikt$/)
  // Fokus följer med till sidans rubrik
  await expect(page.getByRole('heading', { level: 1, name: 'My Brindesjö' })).toBeFocused()
  await expect(page).toHaveTitle('Översikt – My Brindesjö')
  for (const name of ['Utvalt case: AI för alla', 'Kompetenser', 'Projekt', 'Arbetsliv och utbildning', 'Kontakt']) {
    await expect(page.getByRole('main').getByRole('heading', { level: 2, name })).toBeVisible()
  }
  await expect(page.getByRole('link', { name: 'my.brindesjo@gmail.com' })).toBeVisible()
  await audit(page, 'översikten')
  // Projekten öppnas i canvasen som vanligt
  await page.locator('.overview summary', { hasText: 'Tidigare projekt' }).click()
  await page.locator('.overview .attachment', { hasText: 'Stalltid' }).click()
  await expect(page.locator('#canvas-title')).toHaveText('Stalltid')
  // och stängs tillbaka till översikten, med fokus på länken som öppnade projektet
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#\/oversikt$/)
  await expect(page.locator('.overview .attachment', { hasText: 'Stalltid' })).toBeFocused()
  // Från kompetenslistan går fokus tillbaka till länken i samma rad, även om projektet länkas flera gånger (#171)
  const row = page.locator('.overview .skill-list tr', { hasText: 'Dokumentation' })
  await row.getByRole('link', { name: 'Jordbruksverkets AI-labb' }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.overview .skill-list tr', { hasText: 'Dokumentation' }).getByRole('link', { name: 'Jordbruksverkets AI-labb' })).toBeFocused()
  // Sidopanelen (desktop) och kommandopaletten leder också hit
  if (!isMobile) {
    await page.goto('/')
    await page.getByRole('link', { name: 'Översikt', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'My Brindesjö' })).toBeFocused()
  }
  // Utskrift: bara innehållet, utan sidopanel, topprad och chattlänkar
  await page.goto('/#/oversikt')
  await page.emulateMedia({ media: 'print' })
  for (const sel of ['.sidebar', '.topbar', '.tabbar']) {
    for (const el of await page.locator(sel).all()) await expect(el).toBeHidden()
  }
  await expect(page.getByRole('link', { name: 'Hellre chatta? Fråga min AI-assistent på startsidan' })).toBeHidden()
  await expect(page.getByRole('main').getByRole('heading', { level: 2, name: 'Kontakt' })).toBeVisible()
  // Kontaktuppgifterna som tabell med radrubriker; CV-raden skrivs inte ut
  const contactTable = page.getByRole('region', { name: 'Kontaktuppgifter' }).getByRole('table')
  for (const name of ['LinkedIn', 'GitHub', 'E-post']) await expect(contactTable.getByRole('rowheader', { name })).toBeVisible()
  await expect(contactTable.getByRole('rowheader', { name: 'CV' })).toBeHidden()
  await expect(contactTable.getByRole('row', { name: /E-post/ }).getByRole('link')).toHaveAttribute('href', /^mailto:/)
  // Svart text på vitt även i mörkt tema
  await page.emulateMedia({ media: 'print', colorScheme: 'dark' })
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark' })
  expect(await page.locator('.overview h1').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(0, 0, 0)')
  await page.emulateMedia({ media: 'screen' })
  // Engelska
  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.reload()
  await expect(page.getByRole('heading', { level: 2, name: 'Featured case: AI for everyone' })).toBeVisible()
  await expect(page).toHaveTitle('Overview – My Brindesjö')
})

test('hoppa-länken leder till rubriken på sidor utan skrivfält (#168)', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Tangentbordstester körs på desktop')
  await page.goto('/#/oversikt')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Hoppa till innehållet' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'My Brindesjö' })).toBeFocused()
})

test('översikten på smal skärm (#168)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/#/oversikt')
  await expect(page.getByRole('heading', { level: 1, name: 'My Brindesjö' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await audit(page, 'översikten 320 px')
})


test('CV:t går att ladda ner som PDF från översikten, kontaktsvaret och sidopanelen (#169)', async ({ page, isMobile, request }) => {
  const name = 'Ladda ner CV'
  await page.goto('/#/oversikt')
  // Högst upp och i kontaktdelen
  await expect(page.getByRole('main').getByRole('link', { name })).toHaveCount(2)
  const link = page.getByRole('main').getByRole('link', { name }).first()
  await expect(link).toBeVisible()
  const href = await link.getAttribute('href')
  expect(href).toMatch(/cv\/My-Brindesjo-CV-sv\.pdf$/)
  await expect(link).toHaveAttribute('download', '')
  const res = await request.get(href)
  expect(res.status()).toBe(200)
  expect(res.headers()['content-type']).toContain('application/pdf')
  // Kontaktsvaret
  await page.goto('/')
  await ask(page, 'Hur kontaktar jag dig?')
  await expect(page.locator('.bot-body').last().getByRole('link', { name })).toBeVisible()
  // Sidopanelen
  if (!isMobile) await expect(page.locator('#sidebar').getByRole('link', { name })).toBeVisible()
  // Engelska ger den engelska filen
  await page.evaluate(() => localStorage.setItem('language', 'en'))
  await page.goto('/#/oversikt')
  await page.reload()
  await expect(page.getByRole('main').getByRole('link', { name: 'Download CV' }).first()).toHaveAttribute('href', /My-Brindesjo-CV-en\.pdf$/)
})

test('CV-länken i mobilmenyn stänger menyn och lämnar fokus på menyknappen (#169)', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobilmenyn')
  await page.locator('.menu-toggle').click()
  const download = page.waitForEvent('download')
  await page.locator('#sidebar').getByRole('link', { name: 'Ladda ner CV' }).click()
  await (await download).cancel()
  await expect(page.locator('.menu-toggle')).toBeFocused()
})

test('examensarbetet har tre återskapanden från Ragnar som går att använda (#172)', async ({ page }) => {
  await page.goto('/#/projekt/ai-for-alla')
  const demos = page.locator('.canvas .demo')
  await expect(demos).toHaveCount(3)
  // Märkningen som återskapanden står i avsnittets ingress
  await expect(page.locator('.canvas .case-section').filter({ has: page.locator('.demo') })).toContainText('inte Ragnars kod, design eller varumärke')

  // Tokenbaren: en fråga fyller på varje kategori, och "Börja om" nollställer
  const tokens = demos.nth(0)
  const meter = tokens.getByRole('meter', { name: 'Använt kontextfönster' })
  await expect(meter).toHaveAttribute('aria-valuenow', '1500')
  // Ragnars kategorier: meddelanden, bilder, dokument, preferenser och canvas
  for (const name of ['Preferenser', 'Dokument', 'Bilder', 'Meddelanden', 'Svar', 'Canvas']) await expect(tokens.getByText(new RegExp(`^${name}: `))).toBeVisible()
  await tokens.getByRole('button', { name: 'Ställ en fråga' }).click()
  await tokens.getByRole('button', { name: 'Lägg till en bild' }).click()
  await expect(meter).toHaveAttribute('aria-valuenow', '10500')
  await expect(tokens.getByRole('status')).toContainText('10 500 av 90 000 tokens')
  await expect(tokens.getByText('Bilder: 6 000')).toBeVisible()
  // Fokus ligger kvar på knappen när den blir inaktiv (aria-disabled, inte disabled)
  const restart = tokens.getByRole('button', { name: 'Börja om' })
  await restart.click()
  await expect(meter).toHaveAttribute('aria-valuenow', '1500')
  await expect(restart).toBeFocused()
  await expect(restart).toHaveAttribute('aria-disabled', 'true')
  // Fullt: statusen säger varför man inte kan fråga mer
  const askBtn = tokens.getByRole('button', { name: 'Ställ en fråga' })
  for (let i = 0; i < 29; i++) await askBtn.click()
  await expect(askBtn).toHaveAttribute('aria-disabled', 'true')
  await expect(tokens.getByRole('status')).toContainText('börja om för att fråga igen')
  await restart.click()

  // Inkognitorutan: före saknas förklaringen, efter finns den
  const incognito = demos.nth(1)
  await incognito.getByRole('button', { name: 'Inkognito chatt' }).click()
  await expect(incognito.getByRole('button', { name: 'Inkognito chatt' })).toHaveAttribute('aria-pressed', 'true')
  await expect(incognito.getByText('Här kan du dela känslig information')).toBeVisible()
  await incognito.getByRole('radio', { name: 'Före' }).check()
  await expect(incognito.getByRole('button', { name: 'Temporär chatt' })).toBeVisible()
  await expect(incognito.getByText('Här kan du dela känslig information')).toHaveCount(0)

  // Promptbyggaren: två steg blir en kedja, med tangentbordet
  const prompt = demos.nth(2)
  // Exempelkedjor fyller i båda stegen
  const examples = prompt.getByRole('group', { name: 'Exempel:' })
  await expect(examples.getByRole('button', { name: 'Ärende' })).toHaveAttribute('aria-pressed', 'true')
  await examples.getByRole('button', { name: 'Klarspråk' }).click()
  await expect(examples.getByRole('button', { name: 'Klarspråk' })).toHaveAttribute('aria-pressed', 'true')
  await expect(prompt.getByRole('textbox', { name: 'Steg 1', exact: true })).toHaveValue('Hitta svåra ord och krångliga meningar i texten.')
  await expect(prompt.getByRole('textbox', { name: /^Steg 2/ })).toHaveValue('Skriv om texten i klarspråk och byt ut de svåra orden.')
  await expect(prompt.locator('.demo-text')).toContainText('Ansökan ska inkomma senast den 1 maj.')
  // Generera kedjan med tangentbordet: förinspelade svar, och steg 2 bygger på steg 1
  await prompt.getByRole('button', { name: 'Generera kedja' }).focus()
  await page.keyboard.press('Enter')
  await expect(prompt.getByRole('status')).toHaveText('Kedjan är genererad. Svaren står nedanför.')
  const chain = prompt.getByRole('list', { name: 'Promptkedjan' }).getByRole('listitem')
  await expect(chain).toHaveCount(2)
  await expect(chain.nth(0)).toContainText('Svar (förinspelat)')
  await expect(chain.nth(1)).toContainText('Svaret från steg 1 + Skriv om texten i klarspråk')
  await expect(chain.nth(1)).toContainText('Skicka in ansökan senast den 1 maj.')
  // Egen prompt: kedjan visas, men demon säger att svaren bara finns för exemplen
  await prompt.getByRole('textbox', { name: 'Steg 1', exact: true }).fill('Hitta datumen i texten.')
  await expect(examples.getByRole('button', { name: 'Klarspråk' })).toHaveAttribute('aria-pressed', 'false')
  await prompt.getByRole('button', { name: 'Generera kedja' }).click()
  await expect(chain.nth(0)).toContainText('Hitta datumen i texten.')
  await expect(chain.nth(0)).toContainText('bara förinspelade svar till exemplen')
  await expect(prompt.locator('.demo-chain')).toHaveCSS('list-style-type', 'decimal')
  // Egna steg: ett tredje steg bygger på steg 2 och går att ta bort
  await prompt.getByRole('button', { name: 'Lägg till steg' }).click()
  await prompt.getByRole('textbox', { name: 'Steg 3 – använder svaret från steg 2' }).fill('Översätt till engelska.')
  await prompt.getByRole('button', { name: 'Generera kedja' }).click()
  await expect(chain).toHaveCount(3)
  await expect(chain.nth(2)).toContainText('Svaret från steg 2 + Översätt till engelska.')
  await prompt.getByRole('button', { name: 'Ta bort steg 3' }).click()
  await expect(prompt.getByRole('textbox')).toHaveCount(2)
  // Tomt steg: ett meddelande säger vad som saknas
  await prompt.getByRole('textbox', { name: 'Steg 1', exact: true }).fill('')
  await prompt.getByRole('button', { name: 'Generera kedja' }).click()
  await expect(prompt.getByRole('status')).toHaveText('Skriv något i alla steg.')
  await audit(page, 'återskapanden från Ragnar')
})

test('återskapandena ryms på 320 px (#172)', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/#/projekt/ai-for-alla')
  await page.locator('.canvas .demo').first().scrollIntoViewIfNeeded()
  const overflow = await page.locator('.canvas-body').evaluate((el) => el.scrollWidth - el.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
