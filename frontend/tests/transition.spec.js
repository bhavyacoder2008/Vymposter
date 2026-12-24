import { expect, test } from '@playwright/test'

test('the standalone reveal keeps Fox through a repeating countdown', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') })
  await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await page.goto('/transition')
  const timer = page.getByRole('timer', { name: 'Game starting in' })
  await expect(timer).toHaveText('3')
  for (const value of ['2', '1', '3']) {
    await page.clock.runFor(1000)
    await expect(timer).toHaveText(value)
    await expect(page.getByRole('heading')).toHaveText('You are Fox')
  }
})

test('each preview name loads its matching portrait and unknown names fall back to Fox', async ({ page }) => {
  for (const animal of ['Bear', 'Cat', 'Fox', 'Frog', 'Owl', 'Panda', 'Pigeon', 'Rabbit', 'Sheep']) {
    const name = animal.toLowerCase()
    await page.goto('/transition?animal=' + name)
    await expect(page.getByRole('heading')).toHaveText('You are ' + animal)
    const portrait = page.locator('main img')
    await expect(portrait).toHaveAttribute('src', new RegExp('/' + name + '[-.]'))
    await portrait.evaluate(img => img.decode())
  }
  await page.goto('/transition?animal=unknown')
  await expect(page.getByRole('heading')).toHaveText('You are Fox')
})

test('the reveal fits small phones, tablets and desktops', async ({ page }) => {
  await page.goto('/transition?animal=pigeon')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1672, 941]]) {
    await page.setViewportSize({ width, height })
    for (const element of [page.locator('.reveal-portrait'), page.getByRole('heading'), page.getByRole('timer')]) {
      await expect(element).toBeInViewport({ ratio: 0.99 })
    }
  }
})

test('the sky and countdown respect both motion preferences', async ({ page }) => {
  const animations = () => page.evaluate(() => document.getAnimations().map(a => a.animationName))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/transition')
  await expect.poll(animations).toEqual(expect.arrayContaining(['twinkle', 'reveal-drift', 'drain']))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(animations).toEqual([])
  await page.evaluate(() => localStorage.setItem('vymposter.settings', JSON.stringify({ motion: false })))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await expect(page.getByRole('timer')).toBeVisible()
  expect(await animations()).toEqual([])
})
