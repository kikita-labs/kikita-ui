import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, viewChild } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach } from 'vitest';

import { KuiSeparator } from '../separator';
import { KuiMenu } from './kui-menu';
import { KuiMenuFor } from './kui-menu-for';
import { KuiMenuHeader } from './kui-menu-header';
import { KuiMenuItem } from './kui-menu-item';

@Component({
  imports: [KuiMenu, KuiMenuFor, KuiMenuHeader, KuiMenuItem, KuiSeparator],
  template: `
    <button type="button" [kuiMenuFor]="menu" id="trigger">Actions</button>
    <kui-menu #menu ariaLabel="Project actions">
      <div kuiMenuHeader>Project</div>
      <button type="button" kuiMenuItem>Rename</button>
      <button type="button" kuiMenuItem disabled>Export</button>
      <hr kuiSeparator spacing="xs" />
      <button type="button" kuiMenuItem appearance="destructive">Delete</button>
    </kui-menu>
    <button type="button" [kuiMenuFor]="wideMenu" id="wide-trigger">Wide actions</button>
    <kui-menu #wideMenu ariaLabel="Wide actions" minWidth="220px">
      <button type="button" kuiMenuItem>Open</button>
    </kui-menu>
    <button type="button" [kuiMenuFor]="undefined" id="no-menu">No menu</button>
    <button type="button" id="after">After</button>
  `,
})
class MenuHost {
  readonly menu = viewChild.required(KuiMenu);
}

describe('KuiMenu', () => {
  afterEach(() => {
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  it('sets menu trigger semantics', () => {
    const fixture = createFixture();
    const trigger = getTrigger(fixture);

    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBeNull();
  });

  it('announces no popup on a trigger without a menu', () => {
    const trigger = createFixture().nativeElement.querySelector('#no-menu') as HTMLElement;

    expect(trigger.hasAttribute('aria-haspopup')).toBe(false);
    expect(trigger.hasAttribute('aria-expanded')).toBe(false);
  });

  it('opens an accessible menu panel and sets aria-controls only while open', () => {
    const fixture = createFixture();
    const trigger = getTrigger(fixture);

    trigger.click();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(fixture.componentInstance.menu().panelId);
    expect(getPanel()?.getAttribute('role')).toBe('menu');
    expect(getPanel()?.getAttribute('aria-label')).toBe('Project actions');
  });

  it('renders item, separator, header, destructive, and disabled semantics', () => {
    const fixture = createFixture();

    getTrigger(fixture).click();
    fixture.detectChanges();

    const panel = getPanel()!;
    const items = panel.querySelectorAll('.kui-menu-item');

    expect(panel.querySelector('.kui-menu-group-header')?.getAttribute('role')).toBe(
      'presentation',
    );
    expect(panel.querySelector('.kui-separator')?.tagName).toBe('HR');
    expect(items[0]?.getAttribute('role')).toBe('menuitem');
    expect(items[1]?.getAttribute('aria-disabled')).toBe('true');
    expect(items[2]?.getAttribute('data-kui-appearance')).toBe('destructive');
  });

  it('applies minWidth to the visible menu panel', () => {
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector('#wide-trigger') as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();

    expect(getPanel()?.style.minInlineSize).toBe('220px');
  });

  it('ArrowDown opens the menu and focuses the first enabled item', () => {
    const fixture = createFixture();
    const trigger = getTrigger(fixture);

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    const firstItem = getPanel()?.querySelector('.kui-menu-item') as HTMLElement;
    expect(document.activeElement).toBe(firstItem);
  });

  it('focuses the next enabled item that starts with a typed letter', () => {
    const fixture = createFixture();
    getTrigger(fixture).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    const press = (key: string): void => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    };
    press('d');
    expect(document.activeElement?.textContent?.trim()).toBe('Delete');
  });

  it('ArrowDown focuses the first enabled item after pointer opening', () => {
    const fixture = createFixture();
    const trigger = getTrigger(fixture);

    trigger.focus();
    trigger.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(trigger);

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    const firstItem = getPanel()?.querySelector('.kui-menu-item') as HTMLElement;
    expect(document.activeElement).toBe(firstItem);
  });

  it('lets Tab continue from the trigger and does not pull the focus back when the menu is gone', () => {
    const fixture = createFixture();
    const trigger = getTrigger(fixture);
    const after = fixture.nativeElement.querySelector('#after') as HTMLButtonElement;

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    const panel = getPanel()!;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(trigger);
    // What the browser's own Tab does next.
    after.focus();
    fixture.detectChanges();
    panel.dispatchEvent(animationEndEvent());
    fixture.detectChanges();

    expect(document.activeElement).toBe(after);
  });

  it('restores focus to the trigger when Escape closes the menu', () => {
    const fixture = createFixture();
    const trigger = getTrigger(fixture);

    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    const panel = getPanel()!;
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    panel.dispatchEvent(animationEndEvent());
    fixture.detectChanges();

    expect(document.activeElement).toBe(trigger);
  });

  it('closes immediately when reduced motion is preferred', () => {
    const view = document.defaultView;
    if (!view) throw new Error('The test document should have a default window.');

    const originalMatchMedia = view.matchMedia;
    Object.defineProperty(view, 'matchMedia', {
      configurable: true,
      value: () => ({ matches: true }) as MediaQueryList,
    });

    try {
      const fixture = createFixture();
      const menu = fixture.componentInstance.menu();
      const trigger = getTrigger(fixture);

      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      fixture.detectChanges();
      expect(menu.isOpen()).toBe(true);

      getPanel()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();

      expect(menu.isOpen()).toBe(false);
      expect(getPanel()).toBeNull();
      expect(document.activeElement).toBe(trigger);
    } finally {
      Object.defineProperty(view, 'matchMedia', {
        configurable: true,
        value: originalMatchMedia,
      });
    }
  });
});

function createFixture(): ComponentFixture<MenuHost> {
  TestBed.configureTestingModule({
    imports: [MenuHost],
  });

  const fixture = TestBed.createComponent(MenuHost);
  fixture.detectChanges();
  return fixture;
}

function getTrigger(fixture: ComponentFixture<MenuHost>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('#trigger') as HTMLButtonElement;
}

function getPanel(): HTMLElement | null {
  return document.querySelector('.kui-menu');
}

function animationEndEvent(): Event {
  const event = new Event('animationend', { bubbles: true });
  Object.defineProperty(event, 'animationName', { value: 'kui-menu-out' });
  return event;
}
