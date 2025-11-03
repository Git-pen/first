import { test, expect } from '@playwright/test';

test('landing page has hero content', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /nova cart/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /shop now/i })).toBeVisible();
});
