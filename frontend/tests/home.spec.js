import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('the main controls fit on desktop, tablet and phone screens', async ({ page }) => {
  const sizes = [
    [1440, 810], [1280, 800], [2560, 1080], [768, 1024], [820, 712],
    [390, 844], [320, 568], [844, 390], [667, 375], [640, 360],
    [600, 600], [375, 667], [1024, 850], [414, 896], [941, 1672],
  ]
  await page.evaluate(() => document.fonts.ready)
  const controls = page.getByRole('button')
  await expect(controls).toHaveCount(5)
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const portrait = width <= height
    await expect(page.locator('.portrait-cast')).toHaveCount(portrait ? 1 : 0)
    const layout = await page.evaluate(() => {
      const title = document.querySelector('h1').getBoundingClientRect()
      const tagline = document.querySelector('.tagline').getBoundingClientRect()
      const cast = document.querySelector('.cast').getBoundingClientRect()
      const lineup = document.querySelector('.cast').viewBox.baseVal
      const portrait = document.querySelector('.portrait-cast')
      const utilities = document.querySelector('.utilities').getBoundingClientRect()
      return {
        scrollHeight: document.documentElement.scrollHeight,
        scrollWidth: document.documentElement.scrollWidth,
        titleTop: title.top / innerHeight,
        // The first visible pixels are the glints 19 units into the wordmark.
        logoClearance: title.top + title.height * 19 / 181.25 - utilities.bottom,
        textClearance: cast.top - tagline.bottom,
        // Only the desktop artwork has transparent padding around the lineup.
        leftEdge: portrait ? cast.left : cast.left + (75 / lineup.width) * cast.width,
        rightEdge: portrait ? cast.right : cast.left + (1896 / lineup.width) * cast.width,
      }
    })
    expect(layout.scrollHeight).toBeLessThanOrEqual(height + 1)
    expect(layout.scrollWidth).toBeLessThanOrEqual(width)
    expect(layout.titleTop).toBeGreaterThanOrEqual(portrait ? 0.073 : 0.115)
    if (portrait) expect(layout.logoClearance).toBeGreaterThan(0)
    expect(layout.textClearance).toBeGreaterThan(0)
    expect(layout.leftEdge).toBeGreaterThanOrEqual(0)
    expect(layout.rightEdge).toBeLessThanOrEqual(width)
    for (const control of await controls.all()) {
      await expect(control).toBeInViewport({ ratio: 0.99 })
    }
  }
})

for (const [layout, width, height] of [['desktop', 1280, 800], ['portrait', 390, 844]]) {
  test(`the ${layout} rooftop animates and respects the system and menu motion controls`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.portrait-cast')).toHaveCount(layout === 'portrait' ? 1 : 0)
    await checkMotion(page)
  })
}

async function checkMotion(page) {
  const animations = () => page.evaluate(() => document.getAnimations().map(a => a.animationName))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(animations).toEqual(expect.arrayContaining([
    'signal', 'ponder', 'twinkle', 'bob', 'swish', 'glance',
    'wave', 'antenna', 'beacon', 'jingle',
  ]))

  // Observe one cycle without assuming an order for the randomized blinks.
  const blinks = await page.evaluate(async () => {
    const seen = new Set()
    const start = performance.now()
    const eyelids = document.querySelectorAll('[data-blink]')
    while (seen.size < eyelids.length && performance.now() - start < 6700) {
      for (const lids of eyelids) {
        if (getComputedStyle(lids).opacity === '1') seen.add(lids.dataset.blink)
      }
      await new Promise(resolve => requestAnimationFrame(resolve))
    }
    return [...seen].sort()
  })
  expect(blinks).toEqual(['cat', 'fox', 'frog', 'pigeon', 'robot'])

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(animations).toEqual([])
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(animations).toContain('ponder')
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByLabel('Menu animations').uncheck()
  await expect.poll(animations).toEqual([])
}

async function checkRoomConsole(page, dialog) {
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[1280, 720], [390, 844], [320, 568], [640, 360]]) {
    await page.setViewportSize({ width, height })
    const fits = await dialog.evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)
    expect(fits, `console at ${width} × ${height}`).toBe(true)
    await expect(dialog.getByRole('button', { name: 'Preview Room' })).toBeInViewport({ ratio: .99 })
  }
}

test('the Create Room console fits the viewport and supports keyboard selection', async ({ page }) => {
  const create = page.getByRole('button', { name: 'Create Room' })
  await create.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Create Room' })
  await expect(dialog.getByRole('textbox')).toHaveCount(0)
  await checkRoomConsole(page, dialog)
  await dialog.getByRole('button', { name: 'Close' }).press('Tab')
  await expect(dialog.getByRole('radio', { name: '5' })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.getByRole('radio', { name: '3' })).toBeChecked()
  await page.keyboard.press('Escape')
  await expect(create).toBeFocused()
})

test('the Join Room console keeps the code visible and reserves its outline for keyboard focus', async ({ page }) => {
  await page.getByRole('button', { name: 'Join Room' }).click()
  const dialog = page.getByRole('dialog', { name: 'Join Room' })
  const code = dialog.getByRole('textbox', { name: 'Room code' })
  await code.hover()
  await expect(code).toHaveCSS('outline-style', 'none')
  await code.click()
  await expect(code).toBeFocused()
  await expect(code).toHaveCSS('outline-style', 'none')
  await code.fill('WWWWWWWWWWWW')
  await checkRoomConsole(page, dialog)
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(code).toHaveValue('WWWWWWWWWWWW')
  expect(await code.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await code.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expect(code).toBeFocused()
  await expect(code).toHaveCSS('outline-style', 'solid')
})

test('rotating the phone keeps the active form and switches the lineup', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.portrait-cast')).toBeVisible()
  const create = page.getByRole('button', { name: 'Create Room' })
  const join = page.getByRole('button', { name: 'Join Room' })
  const createBox = await create.boundingBox()
  expect((await join.boundingBox()).y).toBeGreaterThan(createBox.y + createBox.height)
  await create.click()
  const seven = page.getByRole('radio', { name: '7' })
  await page.getByText('7', { exact: true }).click()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.portrait-cast')).toHaveCount(0)
  await expect(seven).toBeChecked()
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.portrait-cast')).toBeVisible()
  await expect(seven).toBeChecked()
})

test('room previews need only a round count or a valid room code', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: 'Create Room' }).click()
  await expect(page.getByRole('radio', { name: '5' })).toBeChecked()
  await page.getByText('7', { exact: true }).click()
  await page.getByRole('button', { name: 'Preview Room' }).click()
  await expect(page.getByRole('status')).toContainText('Host · 7 rounds')
  await expect(page.getByRole('status')).toContainText('random animal name')
  await page.getByRole('button', { name: 'Back to Menu' }).click()

  await page.getByRole('button', { name: 'Join Room' }).click()
  await expect(page.getByRole('textbox')).toHaveCount(1)
  await page.getByLabel('Room code').fill('   ')
  await page.getByRole('button', { name: 'Preview Room' }).click()
  await expect(page.getByLabel('Room code')).toBeVisible()
  await page.getByLabel('Room code').fill('abc123')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('ABC123')
  await expect(page.getByRole('status')).toContainText('random animal name')
  await expect(page.getByRole('status')).toContainText('Local preview')
})

test('help supports keyboard navigation and restores focus', async ({ page }) => {
  const help = page.getByRole('button', { name: 'How to Play' })
  await help.press('Enter')
  await expect(page.getByRole('dialog')).toContainText('Vote')
  await page.keyboard.press('Escape')
  await expect(help).toBeFocused()
})

test('sound and motion preferences survive a refresh', async ({ page }) => {
  await page.getByRole('button', { name: 'Mute sound' }).click()
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByLabel('Menu animations').uncheck()
  await page.getByRole('button', { name: 'Close' }).click()
  await page.reload()
  await page.getByRole('button', { name: 'Unmute sound' }).click()
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page.getByLabel('Menu animations')).not.toBeChecked()
  await expect(page.getByRole('slider')).toHaveValue('50')
})
