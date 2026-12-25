import { expect, test } from '@playwright/test'

test.skip(!process.env.VYMPOSTER_API, 'Set VYMPOSTER_API to a running test backend')

test('three guests share a lobby, reconnect and start together', async ({ browser, page }) => {
  async function enter(player, name, code) {
    await player.goto('/')
    const action = code ? 'Join Room' : 'Create Room'
    await player.getByRole('button', { name: action }).click()
    const dialog = player.getByRole('dialog')
    await dialog.getByLabel('Display name').fill(name)
    if (code) await dialog.getByLabel('Room code').fill(code.toLowerCase())
    await dialog.getByRole('button', { name: action }).click()
    await expect(player.getByRole('heading', { name: 'Lobby' })).toBeVisible()
    await expect(player.getByRole('listitem').filter({ hasText: name })).toContainText('You')
  }

  const phone = await browser.newPage({ viewport: { width: 375, height: 812 } })
  const third = await browser.newPage()
  await enter(page, 'Fox')
  const code = page.url().split('/').pop()
  await expect(page.getByRole('button', { name: 'Start match' })).toBeDisabled()
  await enter(phone, 'Owl', code)
  await enter(third, 'Bear', code)
  const start = page.getByRole('button', { name: 'Start match' })
  await expect(start).toBeEnabled()
  await page.getByRole('button', { name: '7', exact: true }).click()
  await expect(phone.getByRole('button', { name: '7', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(phone.getByRole('button', { name: 'Start match' })).toHaveCount(0)
  await phone.reload()
  await expect(phone.getByRole('listitem').filter({ hasText: 'Owl' })).toContainText('You')
  await expect(page.getByRole('listitem')).toHaveCount(3)
  await third.goto('about:blank')
  await expect(page.getByText('Offline')).toBeVisible()
  await expect(start).toBeDisabled()
  await third.goto('/room/' + code)
  await expect(start).toBeEnabled()
  await start.click()
  for (const player of [page, phone, third]) {
    await expect(player.getByRole('heading', { name: 'Match started' })).toBeVisible()
    await expect(player.getByText('7 rounds', { exact: false })).toBeVisible()
    await expect(player.getByRole('listitem')).toHaveCount(0)
  }
  await phone.close()
  await third.close()
})
