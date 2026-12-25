import { ComponentPortal } from '@angular/cdk/portal';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { describe, expect, it } from 'vitest';

import { KuiDialogContainer } from './kui-dialog-container';

@Component({
  template: `
    <div class="kui-dialog-header">
      <h2 class="kui-dialog-title">Legacy dialog</h2>
      <button class="kui-dialog-close" type="button" aria-label="Close">manual</button>
    </div>
  `,
})
class ManualCloseContent {}

@Component({
  template: `<div class="kui-dialog-header"><h2 class="kui-dialog-title">Plain</h2></div>`,
})
class PlainContent {}

@Component({
  template: `@if (loaded()) {
    <h2 class="kui-dialog-title">Ada Lovelace</h2>
  }`,
})
class LateTitleContent {
  readonly loaded = signal(false);
}

describe('KuiDialogContainer', () => {
  function create(): ComponentFixture<KuiDialogContainer> {
    return TestBed.createComponent(KuiDialogContainer);
  }

  it('renders the close button by default', () => {
    const fixture = create();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.kui-dialog-close');
    expect(button).not.toBeNull();
    expect(button.getAttribute('aria-label')).toBe('Close');
  });

  it('hides the close button when _closable is false', () => {
    const fixture = create();
    fixture.componentInstance._closable.set(false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.kui-dialog-close')).toBeNull();
  });

  it('starts the close animation when the close button is clicked', () => {
    const fixture = create();
    fixture.detectChanges();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.kui-dialog-close');
    button.click();
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector('.kui-dialog');
    expect(panel.classList.contains('kui-dialog--closing')).toBe(true);
  });

  it('does not close when a pointer starts inside the panel and ends on the backdrop', () => {
    const fixture = create();
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog');
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog-backdrop');

    panel.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(panel.classList.contains('kui-dialog--closing')).toBe(false);
  });

  it('closes when a pointer starts on the backdrop', () => {
    const fixture = create();
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog');
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog-backdrop');

    backdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    expect(panel.classList.contains('kui-dialog--closing')).toBe(true);
  });

  it('toggles the close button on a later detectChanges call', () => {
    const fixture = create();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.kui-dialog-close').length).toBe(1);

    fixture.componentInstance._closable.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.kui-dialog-close').length).toBe(0);
  });

  it('applies the fullscreen size class', () => {
    const fixture = create();
    fixture.componentInstance._size = 'fullscreen';
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector('.kui-dialog');
    expect(panel.classList.contains('kui-dialog--fullscreen')).toBe(true);
  });

  it('still renders the auto close button for plain projected content', () => {
    const fixture = create();
    fixture.detectChanges();

    fixture.componentInstance.attachContent(new ComponentPortal(PlainContent));
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.kui-dialog-close');
    expect(buttons.length).toBe(1);
    expect(buttons[0].getAttribute('aria-label')).toBe('Close');
  });

  it('names the panel from the default message until a title exists, then from the title', async () => {
    const empty = create();
    empty.detectChanges();
    expect(empty.nativeElement.querySelector('.kui-dialog').getAttribute('aria-label')).toBe(
      'Dialog',
    );

    const fixture = create();
    fixture.detectChanges();
    fixture.componentInstance.attachContent(new ComponentPortal(PlainContent));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog');
    const title = panel.querySelector<HTMLElement>('.kui-dialog-title');

    expect(panel.getAttribute('aria-labelledby')).toBe(title?.id);
    expect(panel.hasAttribute('aria-label')).toBe(false);
  });

  it('skips the auto close button when projected content already has one', () => {
    const fixture = create();
    fixture.detectChanges();

    fixture.componentInstance.attachContent(new ComponentPortal(ManualCloseContent));
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.kui-dialog-close');
    expect(buttons.length).toBe(1);
    expect(buttons[0].textContent).toContain('manual');
  });

  it('follows a title that is rendered later', async () => {
    const fixture = create();
    fixture.detectChanges();
    const content = fixture.componentInstance.attachContent(new ComponentPortal(LateTitleContent));
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog');
    expect(panel.getAttribute('aria-label')).toBe('Dialog');

    content.instance.loaded.set(true);
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();

    expect(panel.hasAttribute('aria-label')).toBe(false);
    expect(panel.getAttribute('aria-labelledby')).toBe(panel.querySelector('h2')?.id);
  });
});
