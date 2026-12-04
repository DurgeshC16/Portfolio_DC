const { test, expect } = require('@playwright/test');

test.describe('mobile work samples', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('@engines work samples remain reachable on phones, on Back and after a resize', async ({ page }) => {
    await page.goto('index.html#evidence');
    const picker = page.getByLabel('Work sample');
    const tiles = page.locator('[data-sample]:visible');
    for (const key of ['brief', 'certificate', 'ranking']) {
      await picker.selectOption(key);
      await expect(tiles).toHaveCount(1);
      await expect(tiles).toHaveAttribute('data-sample', key);
    }
    await tiles.locator('a.tile__hit').click();
    await expect(page).toHaveURL(/notebook\.html#retrieval/);
    await page.goBack();
    await expect(picker).toHaveValue('ranking');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(picker).toBeHidden();
    await expect(tiles).toHaveCount(3);
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(tiles).toHaveAttribute('data-sample', 'ranking');
  });
});

test('a publication link opens its record and copies a source-grounded reference', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.copiedText = text; } } });
  });
  await page.goto('index.html#paper-icnpcv');
  const entry = page.locator('#paper-icnpcv');
  await expect(entry).toHaveJSProperty('open', true);
  await entry.getByRole('button', { name: 'Copy reference' }).click();
  const ref = await page.evaluate(() => window.copiedText);
  expect(ref).toContain('D. Chaudhari');
  expect(ref).toContain('Status: published and presented.');
  expect(ref).toContain('https://doi.org/10.1109/icnpcv69434.2026.11708952');
  await expect(entry.getByRole('status')).toContainText('Copied');
});

test('@engines a delayed search index preserves the query and opens the selected research record', async ({ page }) => {
  let release;
  let requested = false;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route('**/js/palette-index.js', async route => {
    requested = true;
    await gate;
    await route.continue();
  });
  await page.goto('/');
  expect(requested).toBe(false);
  await page.keyboard.press('Control+k');
  const input = page.getByRole('combobox', { name: 'Search the archive' });
  await input.fill('hydroponics');
  await expect.poll(() => requested).toBe(true);
  release();
  await expect(page.locator('#palette').getByRole('option').first()).toContainText('Hydroponics');
  await input.press('Enter');
  await expect(page).toHaveURL(/#patent-hydroponics$/);
  await expect(page.locator('#patent-hydroponics')).toHaveJSProperty('open', true);
  await expect(page.locator('#patent-hydroponics summary')).toBeFocused();
  await page.reload();
  await expect(page.locator('#patent-hydroponics')).toHaveJSProperty('open', true);
});

test('the static archive exposes every sample and native research and credential disclosures', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:8408/index.html#research');
    await expect(page.locator('[data-sample]:visible')).toHaveCount(3);
    await page.locator('#paper-icnpcv summary').click();
    await expect(page.getByRole('link', { name: /DOI/ })).toBeVisible();
    await page.locator('.recog summary').click();
    await expect(page.getByRole('link', { name: 'Deep Learning Specialization' })).toBeVisible();
  } finally { await context.close(); }
});

test('search recovers on the next open after an index request fails', async ({ page }) => {
  await page.route('**/js/palette-index.js', route => route.abort(), { times: 1 });
  await page.goto('index.html');
  await page.keyboard.press('Control+k');
  const dialog = page.locator('#palette');
  await expect(dialog.locator('[data-palette-empty]')).toContainText('Close and reopen');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await dialog.getByRole('combobox').fill('kaaran');
  await expect(dialog.getByRole('option').first()).toContainText('Kaaran');
});
