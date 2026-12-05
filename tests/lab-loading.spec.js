const { test, expect } = require('@playwright/test');

test('the homepage and case studies load only their initial lab', async ({ page }) => {
  const requested = new Set();
  page.on('request', request => {
    const name = new URL(request.url()).pathname.split('/').pop();
    if (/^lab-(kaaran|tutor|federated)\.js$/.test(name)) requested.add(name);
  });
  for (const [url, key] of [
    ['index.html', 'kaaran'], ['projects/kaaran.html', 'kaaran'],
    ['projects/tutor.html', 'tutor'], ['projects/federated.html', 'federated'],
  ]) {
    requested.clear();
    await page.goto(url);
    await expect(page.locator('html')).toHaveClass(/enhanced/);
    expect([...requested]).toEqual(['lab-' + key + '.js']);
  }
});

test('a delayed lab cannot replace a more recent selection', async ({ page }) => {
  let allowTutor;
  const gate = new Promise(resolve => { allowTutor = resolve; });
  await page.route('**/js/lab-tutor.js', async route => {
    await gate;
    await route.continue();
  });
  await page.goto('index.html');
  await page.locator('[data-project=tutor]').click();
  await expect(page.locator('[data-bench-live]')).toContainText('Loading Tree rotation bench');
  await expect(page.locator('#lab-kaaran')).toBeVisible();
  await page.locator('[data-project=federated]').click();
  await expect(page.locator('#lab-federated')).toBeVisible();
  allowTutor();
  await expect.poll(() => page.evaluate(() => typeof window.rotationLab)).toBe('function');
  await expect(page).toHaveURL(/#lab\/federated$/);
  await expect(page.locator('[data-project=federated]')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#lab-tutor')).toBeHidden();
});

test('retrying a failed shared lab restores its original settings', async ({ page }) => {
  await page.route('**/js/lab-tutor.js', route => route.abort(), { times: 1 });
  await page.goto('index.html#lab/tutor?moves=R30');
  await expect(page.locator('[data-bench-live]')).toContainText('could not load');
  await page.locator('[data-project=tutor]').click();
  await expect(page.locator('#lab-tutor')).toBeVisible();
  await expect(page).toHaveURL(/#lab\/tutor\?moves=R30$/);
  await expect(page.locator('#lab-tutor [data-undo]')).toBeEnabled();
});

test('an uncommon Latin character can still load its original font', async ({ page }) => {
  const fonts = new Set();
  page.on('request', req => { if (req.resourceType() === 'font') fonts.add(new URL(req.url()).pathname); });
  await page.goto('index.html');
  await page.evaluate(() => document.fonts.ready);
  expect(fonts.has('/assets/fonts/dm-sans-normal-100_1000-common.woff2')).toBe(true);
  expect(fonts.has('/assets/fonts/dm-sans-normal-100_1000-latin.woff2')).toBe(false);
  await page.evaluate(() => document.fonts.load('400 16px "DM Sans"', 'ñ'));
  expect(fonts.has('/assets/fonts/dm-sans-normal-100_1000-latin.woff2')).toBe(true);
});
