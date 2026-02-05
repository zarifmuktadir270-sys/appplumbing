import { test } from '@playwright/test';

test('preview screenshots', async ({ page }) => {
  // Wait for server
  let retries = 5;
  while (retries > 0) {
    try {
      await page.goto('http://localhost:3000');
      break;
    } catch (e) {
      retries--;
      await new Promise(r => setTimeout(r, 2000));
    }
  }

  await page.waitForSelector('text=OVERVIEW', { timeout: 10000 });
  await page.screenshot({ path: 'preview_dashboard.png' });

  await page.click('nav >> text=Point of Sale');
  await page.waitForSelector('input[placeholder="Search products..."]');
  await page.screenshot({ path: 'preview_pos.png' });

  await page.click('nav >> text=Inventory');
  await page.waitForSelector('text=Add Product');
  await page.screenshot({ path: 'preview_inventory.png' });

  await page.click('nav >> text=Transactions');
  await page.waitForSelector('text=TRANSACTION HISTORY');
  await page.screenshot({ path: 'preview_history.png' });
});
