import { ComponentPortal } from '@angular/cdk/portal';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { describe, expect, it } from 'vitest';

import { KuiDrawerContainer } from './kui-drawer-container';

@Component({
  template: `
    <div class="kui-drawer-header">
      <h2 class="kui-drawer-title">Legacy drawer</h2>
      <button class="kui-drawer-close" type="button" aria-label="Close">manual</button>
    </div>
  `,
})
class ManualCloseContent {}

@Component({
  template: `<div class="kui-drawer-header"><h2 class="kui-drawer-title">Plain</h2></div>`,
})
class PlainContent {}

@Component({
  template: `@if (loaded()) {
    <h2 class="kui-drawer-title">Ada Lovelace</h2>
  }`,
})
class LateTitleContent {
  readonly loaded = signal(false);
}

describe('KuiDrawerContainer', () => {
  function create(): ComponentFixture<KuiDrawerContainer> {
    return TestBed.createComponent(KuiDrawerContainer);
  }

  it('renders the close button by default', () => {
    const fixture = create();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.kui-drawer-close');
    expect(button).not.toBeNull();
    expect(button.getAttribute('aria-label')).toBe('Close');
  });

  it('hides the close button when _closable is false', () => {
    const fixture = create();
    fixture.componentInstance._closable.set(false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.kui-drawer-close')).toBeNull();
  });

  it('starts the close animation when the close button is clicked', () => {
    const fixture = create();
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.kui-drawer-close');
    button.click();
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector('.kui-drawer');
    expect(panel.classList.contains('kui-drawer--closing')).toBe(true);
  });

  it('does not close when a pointer starts inside the panel and ends on the backdrop', () => {
    const fixture = create();
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-drawer');
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.kui-drawer-backdrop');

    panel.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(panel.classList.contains('kui-drawer--closing')).toBe(false);
  });

  it('closes when a pointer starts on the backdrop', () => {
    const fixture = create();
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-drawer');
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.kui-drawer-backdrop');

    backdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(panel.classList.contains('kui-drawer--closing')).toBe(true);
  });

  it('toggles the close button on a later detectChanges call', () => {
    const fixture = create();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.kui-drawer-close').length).toBe(1);

    fixture.componentInstance._closable.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.kui-drawer-close').length).toBe(0);
  });

  it('still renders the auto close button for plain projected content', () => {
    const fixture = create();
    fixture.detectChanges();

    fixture.componentInstance.attachContent(new ComponentPortal(PlainContent));
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.kui-drawer-close');
    expect(buttons.length).toBe(1);
    expect(buttons[0].getAttribute('aria-label')).toBe('Close');
  });

  it('binds the dialog accessible name to a portal title after it renders', async () => {
    const fixture = create();
    fixture.detectChanges();

    fixture.componentInstance.attachContent(new ComponentPortal(PlainContent));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-drawer');
    const title = panel.querySelector<HTMLElement>('.kui-drawer-title');

    expect(title).not.toBeNull();
    expect(title?.id).toMatch(/^kui-drawer-title-/);
    expect(panel.getAttribute('aria-labelledby')).toBe(title?.id);
    expect(panel.hasAttribute('aria-label')).toBe(false);
  });

  it('skips the auto close button when projected content already has one', () => {
    const fixture = create();
    fixture.detectChanges();

    fixture.componentInstance.attachContent(new ComponentPortal(ManualCloseContent));
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.kui-drawer-close');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent).toContain('manual');
  });

  it('follows a title that is rendered later', async () => {
    const fixture = create();
    fixture.detectChanges();
    const content = fixture.componentInstance.attachContent(new ComponentPortal(LateTitleContent));
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-drawer');
    expect(panel.getAttribute('aria-label')).toBe('Drawer');

    content.instance.loaded.set(true);
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();

    expect(panel.hasAttribute('aria-label')).toBe(false);
    expect(panel.getAttribute('aria-labelledby')).toBe(panel.querySelector('h2')?.id);
  });
});
