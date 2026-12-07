import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('review, edit, approve, persist, and export a caption', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Search projects').fill('valley')
  await expect(page.getByRole('status')).toHaveText('1 of 6 projects')
  await page.getByRole('link', { name: /Field Notes.*Brand stories/ }).click()
  const video = page.locator('video')
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.duration)).toBe(16)
  await video.evaluate((element: HTMLVideoElement) => element.play())
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0)
  await video.evaluate((element: HTMLVideoElement) => element.pause())
  await page.getByRole('button', { name: /^Caption 2,/ }).click()
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBe(4)
  await page.getByRole('button', { name: 'Edit caption 2' }).click()
  await page.getByLabel('Caption 2 text').fill('Following light across the valley.')
  await page.getByRole('button', { name: 'Save caption' }).click()
  await page.getByRole('button', { name: 'Approve captions' }).click()
  await expect(page.getByRole('status')).toHaveText('Project marked approved.')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Approve captions' })).toBeDisabled()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export WebVTT' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('mountain-en.vtt')
  const vtt = await readFile((await download.path())!, 'utf8')
  expect(vtt).toMatch(/^WEBVTT\n/)
  expect(vtt).toContain('00:00:04.000 --> 00:00:08.000\nFollowing light across the valley.')
})

test('queue filters and editor fit phone and tablet viewports', async ({ page }) => {
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/')
    await page.getByLabel('Filter by status').selectOption('Needs edits')
    await expect(page.getByRole('status')).toHaveText('1 of 6 projects')
    await page.getByLabel('Search projects').fill('no matching title')
    await expect(page.getByText('No matching projects')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.getByRole('status')).toHaveText('6 of 6 projects')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('link', { name: /Field Notes.*Brand stories/ }).click()
    await expect(page.getByRole('heading', { name: 'Caption timeline' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
