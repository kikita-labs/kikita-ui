import { expect, test } from '@playwright/test';

/** Every surface has to leave the page after closing, with its exit animation and without any. */
const surfaces = [
  ['dialog', 'Open default', 'dialog'],
  ['drawer', 'Open default', 'dialog'],
  ['popover', 'Open default popover', 'dialog'],
  ['menu', 'Actions', 'menu'],
  ['dropdown', 'Options', 'listbox'],
] as const;

for (const withAnimation of [true, false]) {
  for (const [route, triggerName, role] of surfaces) {
    test(`closes the ${route} ${withAnimation ? 'after its' : 'without an'} exit animation`, async ({
      page,
    }) => {
      await page.goto(`/components/${route}`, { waitUntil: 'networkidle' });
      if (!withAnimation) {
        await page.addStyleTag({ content: '* { animation: none !important; }' });
      }
      const trigger = page
        .getByRole('main')
        .getByRole('button', { name: triggerName, exact: true })
        .first();
      const surface = page.locator('.cdk-overlay-container').getByRole(role);

      await trigger.click();
      await expect(surface).toBeVisible();
      await page.keyboard.press('Escape');

      await expect(surface).toHaveCount(0);
      await expect(trigger).toBeFocused();
    });
  }
}
