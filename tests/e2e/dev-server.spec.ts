import { test, expect, Page } from '@playwright/test';

// Runs against `vite` dev mode (React StrictMode mounts twice). A WebGL bug here
// once painted a white sheet over the dark hero, hiding the name — guard it.

async function heroLuminance(page: Page) {
  const png = await page.screenshot({ clip: { x: 560, y: 570, width: 300, height: 110 } });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + b64;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return sum / (d.length / 4);
  }, png.toString('base64'));
}

for (const theme of ['dark', 'light'] as const) {
  test(`dev server: hero background matches the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((t) => {
      localStorage.setItem('theme', t);
      sessionStorage.setItem('intro-seen', '1');
    }, theme);
    await page.goto('/');
    await expect(page.locator('#hero-title')).toBeVisible();
    await page.waitForTimeout(2500); // shader is started when the browser is idle
    const lum = await heroLuminance(page);
    if (theme === 'dark') expect(lum).toBeLessThan(70);
    else expect(lum).toBeGreaterThan(180);
    // The canvas only becomes visible after a real frame, and never with a lost context.
    const state = await page.evaluate(() => {
      const c = document.querySelector<HTMLCanvasElement>('#home canvas');
      if (!c) return { ok: true };
      return { ok: !c.getContext('webgl')?.isContextLost() || getComputedStyle(c).opacity === '0' };
    });
    expect(state.ok).toBe(true);
  });
}
