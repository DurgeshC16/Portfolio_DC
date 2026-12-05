const { test, expect } = require('@playwright/test');
const { BASE } = require('./_support');

test('cold mobile homepage transfer and paint profile', async ({ browser }, testInfo) => {
  const results = [];
  for (let run = 1; run <= 2; run++) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
      isMobile: true, hasTouch: true, reducedMotion: 'reduce',
    });
    try {
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750,
      });
      await page.addInitScript(() => {
        const timings = { lcpMs: 0, cls: 0, longestTaskMs: 0 };
        window.archiveStartup = timings;
        for (const type of ['largest-contentful-paint', 'layout-shift', 'longtask']) {
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (type === 'largest-contentful-paint') timings.lcpMs = entry.startTime;
              if (type === 'layout-shift' && !entry.hadRecentInput) timings.cls += entry.value;
              if (type === 'longtask') timings.longestTaskMs = Math.max(timings.longestTaskMs, entry.duration);
            }
          }).observe({ type, buffered: true });
        }
      });
      await page.goto(BASE);
      await page.evaluate(() => document.fonts.ready);
      // Match the measurement window used for the archive's December baseline.
      await page.waitForTimeout(1500);
      const result = await page.evaluate(() => {
        const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')];
        const bytes = items => items.reduce((sum, item) => sum + item.transferSize, 0);
        const blocking = entries.filter(e => e.entryType === 'navigation' || e.renderBlockingStatus === 'blocking');
        return {
          ...window.archiveStartup, transferBytes: bytes(entries), blockingBytes: bytes(blocking),
          requests: entries.map(entry => new URL(entry.name).pathname),
        };
      });
      results.push(result);
      expect(result.lcpMs).toBeGreaterThan(0);
      expect(result.cls).toBeLessThan(0.01);
      expect(result.requests).not.toContain('/js/lab-tutor.js');
      expect(result.requests).not.toContain('/js/lab-federated.js');
      expect(result.requests).not.toContain('/js/palette-index.js');
      expect(result.requests.filter(url => url.endsWith('-latin.woff2'))).toEqual([]);
    } finally { await context.close(); }
  }
  await testInfo.attach('cold-mobile-startup', {
    body: Buffer.from(JSON.stringify(results, null, 2)), contentType: 'application/json',
  });
  console.table(results.map(({ requests, ...sample }) => ({ ...sample, requests: requests.length })));
});
