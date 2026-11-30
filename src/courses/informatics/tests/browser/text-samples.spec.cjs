const { test, expect } = require('@playwright/test');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const lesson = '#/4a/info/i4a/inf4-12';
const samples = [
  { step: 3, title: 'Квасоля на підвіконні', paragraphs: 3 },
  { step: 6, title: 'Годівниця для синиць', paragraphs: 5 },
];

test.beforeEach(async ({ page }) => {
  page.sampleErrors = [];
  page.on('pageerror', (error) => page.sampleErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') page.sampleErrors.push(message.text());
  });
});
test.afterEach(async ({ page }) => expect(page.sampleErrors).toEqual([]));

for (const offline of [false, true]) {
  test(`lesson 12 projects each original sample and returns to its stage (${offline ? 'file' : 'HTTP'})`, async ({
    page,
  }) => {
    const url = offline
      ? pathToFileURL(path.resolve('dist/index.html')).href
      : '/';
    await page.goto(url + lesson);
    await expect(
      page.getByRole('button', { name: 'На весь екран' }),
    ).toHaveCount(samples.length);
    for (const { step, title, paragraphs } of samples) {
      const stage = page.locator('#inf4-12-' + step);
      const open = stage.getByRole('button', { name: 'На весь екран' });
      const [, inlineTitle, ...source] = (
        await stage.locator('.inf-say').innerText()
      ).split('\n');
      expect(inlineTitle).toBe(title);
      expect(source).toHaveLength(paragraphs);
      await open.scrollIntoViewIfNeeded();
      const scrollY = await page.evaluate(() => window.scrollY);
      await open.click();
      const dialog = page.getByRole('dialog', { name: title });
      await expect(dialog.getByRole('heading', { name: title })).toBeVisible();
      await expect(dialog.locator('p')).toHaveText(source);
      await expect
        .poll(() => page.evaluate(() => document.fullscreenElement?.className))
        .toBe('inf-sample-screen');
      if (step === 3)
        await dialog.getByRole('button', { name: 'Закрити показ' }).click();
      else if (offline) await page.keyboard.press('Escape');
      else await page.evaluate(() => document.exitFullscreen());
      await expect(dialog).toHaveCount(0);
      await expect(open).toBeFocused();
      await expect
        .poll(() => page.evaluate(() => document.fullscreenElement))
        .toBe(null);
      expect(
        Math.abs((await page.evaluate(() => window.scrollY)) - scrollY),
      ).toBeLessThan(5);
    }
  });
}

test('a narrow screen can read and dismiss a sample when native fullscreen is unavailable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.addInitScript(() => {
    Element.prototype.requestFullscreen = () =>
      Promise.reject(new Error('Unavailable'));
  });
  await page.goto('/' + lesson + '-6');
  const open = page
    .locator('#inf4-12-6')
    .getByRole('button', { name: 'На весь екран' });
  await open.click();
  const dialog = page.getByRole('dialog', { name: samples[1].title });
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  expect(box).toEqual({ x: 0, y: 0, width: 360, height: 640 });
  expect(
    await dialog
      .locator('.inf-sample-screen')
      .evaluate((el) => el.scrollWidth === el.clientWidth),
  ).toBe(true);
  await dialog.locator('p').last().scrollIntoViewIfNeeded();
  await expect(dialog.locator('p').last()).toBeInViewport();
  await expect(
    dialog.getByRole('button', { name: 'Закрити показ' }),
  ).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(open).toBeFocused();
});
