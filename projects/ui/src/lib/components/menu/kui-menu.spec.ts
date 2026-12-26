import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal, viewChild } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach, vi } from 'vitest';

import { KuiSeparator } from '../separator';
import { KuiMenu } from './kui-menu';
import type { KuiMenuAlign } from './kui-menu-align.type';
import { KuiMenuFor } from './kui-menu-for';
import { KuiMenuHeader } from './kui-menu-header';
import { KuiMenuItem } from './kui-menu-item';
import type { KuiMenuPlacement } from './kui-menu-placement.type';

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

@Component({
  imports: [KuiMenu, KuiMenuFor, KuiMenuItem],
  template: `
    <button type="button" [kuiMenuFor]="menu">Actions</button>
    <kui-menu #menu [placement]="placement()" [menuAlign]="align()">
      <button type="button" kuiMenuItem>Rename</button>
    </kui-menu>
  `,
})
class PlacedMenuHost {
  readonly placement = signal<KuiMenuPlacement>('bottom');
  readonly align = signal<KuiMenuAlign>('start');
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

  describe('[(open)]', () => {
    @Component({
      imports: [KuiMenu, KuiMenuFor, KuiMenuItem],
      template: `
        <button type="button" [kuiMenuFor]="menu" id="trigger">Actions</button>
        <button type="button" [kuiMenuFor]="menu" id="second">More</button>
        <kui-menu #menu [open]="open()" (openChange)="changes.push($event); open.set($event)">
          <button type="button" kuiMenuItem>Rename</button>
        </kui-menu>
      `,
    })
    class ControlledHost {
      readonly menu = viewChild.required(KuiMenu);
      readonly open = signal(false);
      readonly changes: boolean[] = [];
    }

    function create(open = false): ComponentFixture<ControlledHost> {
      const fixture = TestBed.createComponent(ControlledHost);
      fixture.componentInstance.open.set(open);
      fixture.detectChanges();
      return fixture;
    }

    function endExit(fixture: ComponentFixture<unknown>): void {
      fixture.detectChanges();
      getPanel()?.dispatchEvent(animationEndEvent());
      fixture.detectChanges();
    }

    it('follows a value written from outside, also from the start', () => {
      const fixture = create(true);
      const { open, changes } = fixture.componentInstance;
      fixture.detectChanges();
      expect(getPanel()).not.toBeNull();

      open.set(false);
      fixture.detectChanges();
      expect(getPanel()?.classList).toContain('kui-menu--closing');

      open.set(true);
      fixture.detectChanges();
      expect(getPanel()?.classList).not.toContain('kui-menu--closing');

      open.set(false);
      endExit(fixture);
      expect(getPanel()).toBeNull();
      expect(changes).toEqual([]);
    });

    it('reports true on open, also for another trigger, and false after the exit animation', () => {
      const fixture = create();
      const { menu, changes } = fixture.componentInstance;
      const second = fixture.nativeElement.querySelector('#second') as HTMLElement;

      fixture.nativeElement.querySelector('#trigger').click();
      fixture.detectChanges();
      menu().openFor(second);
      fixture.detectChanges();
      expect(changes).toEqual([true]);

      menu().close();
      fixture.detectChanges();
      expect(changes).toEqual([true]);
      endExit(fixture);
      expect(changes).toEqual([true, false]);
    });

    it('stays closed when it closes before the opening was rendered', () => {
      const fixture = create();
      fixture.nativeElement.querySelector('#trigger').click();
      fixture.componentInstance.menu().close();
      fixture.detectChanges();
      expect(getPanel()?.classList).toContain('kui-menu--closing');
      endExit(fixture);
      expect(getPanel()).toBeNull();
    });

    it('opens again with a press on the trigger during the exit animation', () => {
      const fixture = create();
      const trigger = fixture.nativeElement.querySelector('#trigger') as HTMLElement;
      trigger.click();
      fixture.detectChanges();
      trigger.click();
      fixture.detectChanges();
      expect(getPanel()?.classList).toContain('kui-menu--closing');

      trigger.click();
      fixture.detectChanges();
      expect(getPanel()?.classList).not.toContain('kui-menu--closing');
      expect(fixture.componentInstance.open()).toBe(true);
    });

    it('opens at the trigger used last and otherwise at the first one', () => {
      const fixture = create();
      const { menu, open } = fixture.componentInstance;
      const openFor = vi.spyOn(menu(), 'openFor');
      const second = fixture.nativeElement.querySelector('#second') as HTMLElement;

      open.set(true);
      fixture.detectChanges();
      expect(openFor).toHaveBeenLastCalledWith(fixture.nativeElement.querySelector('#trigger'));

      menu().openFor(second);
      open.set(false);
      endExit(fixture);
      openFor.mockClear();
      open.set(true);
      fixture.detectChanges();
      expect(openFor).toHaveBeenLastCalledWith(second);
    });

    it.each([
      ['returns focus to the trigger when it is still in the menu', false],
      ['leaves focus where the user moved it', true],
    ])('%s', (_, movesFocus) => {
      const fixture = create();
      const trigger = fixture.nativeElement.querySelector('#trigger') as HTMLElement;
      const second = fixture.nativeElement.querySelector('#second') as HTMLElement;

      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
      fixture.detectChanges();
      if (movesFocus) second.focus();
      fixture.componentInstance.open.set(false);
      endExit(fixture);

      expect(document.activeElement).toBe(movesFocus ? second : trigger);
    });
  });

  describe('on a narrow screen', () => {
    afterEach(() => vi.restoreAllMocks());

    it.each([
      ['bottom', 'start', 'none', 40, 50],
      ['bottom', 'end', 'none', 40, 50],
      ['top', 'end', 'none', 40, 50],
      ['bottom', 'end', 'translateX(-100%)', 200, 50],
      ['bottom', 'start', 'translateX(-100%)', 260, 50],
      ['left', 'start', 'none', 100, 120],
    ] as const)(
      'moves a %s %s panel by %s at a trigger from %i, %i wide',
      (placement, align, transform, left, width) => {
        const fixture = TestBed.createComponent(PlacedMenuHost);
        fixture.componentInstance.placement.set(placement);
        fixture.componentInstance.align.set(align);
        fixture.detectChanges();
        const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
        mockNarrowScreen(trigger, left, width);

        trigger.click();
        TestBed.tick();

        expect(getPanel()?.parentElement?.style.transform || 'none').toBe(transform);
      },
    );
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

/** Lays out a trigger and a 160px wide panel on a screen of 320 by 600 pixels. */
function mockNarrowScreen(trigger: HTMLElement, left: number, width: number): void {
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(320);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this === trigger ? new DOMRect(left, 100, width, 20) : new DOMRect(0, 0, 160, 40);
  });
}

function animationEndEvent(): Event {
  const event = new Event('animationend', { bubbles: true });
  Object.defineProperty(event, 'animationName', { value: 'kui-menu-out' });
  return event;
}
