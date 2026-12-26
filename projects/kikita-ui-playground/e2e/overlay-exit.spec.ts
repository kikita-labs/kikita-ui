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

/**
 * A press during the exit opens the panel again, and the end of the interrupted exit does not take the
 * new panel away. The exit is slowed down so that every press surely falls into it.
 */
for (const [route, role, name] of [
  ['menu', 'button', 'Actions'],
  ['dropdown', 'button', 'Options'],
  ['select', 'combobox', undefined],
  ['combobox', 'combobox', undefined],
  ['date-picker', 'combobox', undefined],
  ['time-picker', 'combobox', undefined],
] as const) {
  test(`opens the ${route} again with a press during its exit animation`, async ({ page }) => {
    await page.goto(`/components/${route}`, { waitUntil: 'networkidle' });
    await page.addStyleTag({
      content: '[class*="--closing"] { animation-duration: 3s !important; }',
    });
    const trigger = page.getByRole('main').getByRole(role, { name, exact: true }).first();
    const panel = page.locator('.cdk-overlay-container').locator('.kui-dropdown, .kui-menu');
    const closing = page.locator('.kui-dropdown--closing, .kui-menu--closing');

    await trigger.click();
    await expect(panel).toBeVisible();

    for (const press of [
      () => trigger.click(),
      () => trigger.press(role === 'button' ? 'Enter' : 'ArrowDown'),
    ]) {
      await trigger.press('Escape');
      await expect(closing).toHaveCount(1);
      await press();
      await expect(closing).toHaveCount(0);
      await panel.evaluate((element) =>
        Promise.all(element.getAnimations().map((animation) => animation.finished)),
      );
      await expect(panel).toBeVisible();
      await expect(closing).toHaveCount(0);
    }
  });
}
