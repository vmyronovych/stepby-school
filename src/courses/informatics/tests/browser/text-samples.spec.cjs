const { test, expect } = require('@playwright/test');
const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function downloadFile(page, stage, format) {
  const pending = page.waitForEvent('download');
  await stage.getByRole('link', { name: 'Завантажити ' + format }).click();
  const download = await pending;
  return {
    name: download.suggestedFilename(),
    bytes: await readFile(await download.path()),
  };
}

async function project(page, stage, title) {
  await stage.getByRole('button', { name: 'На весь екран' }).click();
  const dialog = page.getByRole('dialog', { name: title });
  await expect(dialog).toBeVisible();
  return dialog;
}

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
      page
        .locator('.inf-lesson')
        .filter({ has: page.locator('#inf4-12') })
        .getByRole('button', { name: 'На весь екран' }),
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

for (const offline of [false, true]) {
  test(`lesson 14 practice files can be projected and downloaded (${offline ? 'file' : 'HTTP'})`, async ({
    page,
  }) => {
    const url = offline
      ? pathToFileURL(path.resolve('dist/index.html')).href
      : '/';
    if (offline) {
      await page.context().setOffline(true);
      await page.setViewportSize({ width: 390, height: 844 });
    }
    await page.goto(url + '#/3a/info/i3a/inf3-14-5');
    const material = page.locator('#inf3-14-5');
    const original = await downloadFile(page, material, 'TXT');
    expect(original.name).toBe('Білка_в_парку.txt');
    const before = await project(page, material, 'Текст із помилками');
    const lines = await before.locator('p').allTextContents();
    expect(lines).toHaveLength(5);
    expect(original.bytes.toString('utf8')).toBe(
      '\uFEFF' + lines.join('\r\n') + '\r\n',
    );
    expect(lines.join('\n').match(/ {2}/g)).toHaveLength(2);
    await expect(before.locator('p').first()).toHaveCSS(
      'white-space',
      'pre-wrap',
    );
    await before.getByRole('button', { name: 'Закрити показ' }).click();
    const after = await project(
      page,
      page.locator('#inf3-14-6'),
      'Виправлений текст',
    );
    const corrected =
      lines
        .join('\n')
        .replaceAll('  ', ' ')
        .replace('Піддубом', 'Під дубом')
        .replace('вона', 'Вона')
        .replace('стрибнулана', 'стрибнула на') + '.\n6';
    expect((await after.locator('p').allTextContents()).join('\n')).toBe(
      corrected,
    );
    await after.getByRole('button', { name: 'Закрити показ' }).click();

    await page.goto(url + '#/4a/info/i4a/inf4-14-5');
    const practice = page.locator('#inf4-14-5');
    const doc = await downloadFile(page, practice, 'DOCX');
    expect(doc.name).toBe('Прізвище_документ.docx');
    expect(
      doc.bytes.equals(
        await readFile(
          'src/courses/informatics/lessons/grade-4/materials/class-rules.docx',
        ),
      ),
    ).toBe(true);
    const rules = await project(page, practice, 'Правила нашого класу');
    const preview = rules.getByRole('img', { name: /Правила нашого класу/ });
    await expect
      .poll(() => preview.evaluate((img) => img.naturalWidth))
      .toBeGreaterThan(1000);
    await expect(preview).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press('Escape');
    await expect(rules).toHaveCount(0);
    await expect(
      practice.getByRole('button', { name: 'На весь екран' }),
    ).toBeFocused();
  });
}

for (const offline of [false, true]) {
  test(`lesson 15 projects and downloads the illustrations and finished work (${offline ? 'file' : 'HTTP'})`, async ({
    page,
  }) => {
    const url = offline
      ? pathToFileURL(path.resolve('dist/index.html')).href
      : '/';
    await page.setViewportSize(
      offline ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    );
    if (offline) await page.context().setOffline(true);
    await page.goto(url + '#/3a/info/i3a/inf3-15-2');
    const plain = await project(
      page,
      page.locator('#inf3-15-2'),
      'Оголошення без малюнка',
    );
    await expect(plain.locator('p')).toHaveText([
      'Гурток оригамі',
      'Для учнів третіх класів',
      'Щосереди о 14:00',
    ]);
    await plain.getByRole('button', { name: 'Закрити показ' }).click();

    for (const [grade, step, title, format, filename] of [
      [3, 5, 'Гурток оригамі', 'DOCX', 'Прізвище_оголошення.docx'],
      [4, 2, 'Книжкова полиця', 'PNG', 'Книжкова_полиця.png'],
      [
        4,
        6,
        'Правила нашого класу з ілюстраціями',
        'DOCX',
        'Прізвище_документ.docx',
      ],
    ]) {
      const id = `inf${grade}-15-${step}`;
      await page.goto(`${url}#/${grade}a/info/i${grade}a/${id}`);
      const stage = page.locator('#' + id);
      const file = await downloadFile(page, stage, format);
      expect(file.name).toBe(filename);
      const expected = await readFile(
        `src/courses/informatics/lessons/grade-${grade}/materials/lesson-15/${filename}`,
      );
      expect(file.bytes.equals(expected)).toBe(true);
      const dialog = await project(page, stage, title);
      const image = dialog.getByRole('img');
      await expect
        .poll(() => image.evaluate((el) => el.naturalWidth))
        .toBeGreaterThan(600);
      await expect(image).toBeInViewport({ ratio: 0.99 });
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(
        stage.getByRole('button', { name: 'На весь екран' }),
      ).toBeFocused();
    }
  });
}
