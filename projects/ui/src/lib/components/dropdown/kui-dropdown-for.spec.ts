import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, viewChild } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach } from 'vitest';

import { KuiDropdown } from './kui-dropdown';
import { KuiDropdownFor } from './kui-dropdown-for';
import { KuiOption } from './kui-option';

@Component({
  imports: [KuiDropdown, KuiDropdownFor, KuiOption],
  template: `
    <button type="button" [kuiDropdownFor]="menu">Actions</button>
    <kui-dropdown #menu>
      <button type="button" kuiOption value="edit">Edit</button>
    </kui-dropdown>
  `,
})
class DropdownForHost {
  readonly menu = viewChild.required(KuiDropdown);
}

describe('KuiDropdownFor', () => {
  afterEach(() => {
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  function createFixture(): ComponentFixture<DropdownForHost> {
    TestBed.configureTestingModule({ imports: [DropdownForHost] });
    const fixture = TestBed.createComponent(DropdownForHost);
    fixture.detectChanges();
    return fixture;
  }

  function trigger(fixture: ComponentFixture<DropdownForHost>): HTMLButtonElement {
    return fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  }

  it('exposes listbox trigger semantics', () => {
    const fixture = createFixture();

    expect(trigger(fixture).getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger(fixture).getAttribute('aria-expanded')).toBe('false');
  });

  it('sets aria-controls only while the dropdown panel is open', () => {
    const fixture = createFixture();
    const button = trigger(fixture);

    expect(button.getAttribute('aria-controls')).toBeNull();

    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-controls')).toBe(
      fixture.componentInstance.menu().getPanelId(),
    );
    expect(document.getElementById(button.getAttribute('aria-controls')!)).not.toBeNull();
  });

  it.each(['button', 'div'])('opens again during the exit from a %s', (tag) => {
    TestBed.overrideTemplate(
      DropdownForHost,
      `<${tag} class="trigger" tabindex="0" [kuiDropdownFor]="menu">Actions</${tag}>
       <kui-dropdown #menu><button type="button" kuiOption value="edit">Edit</button></kui-dropdown>`,
    );
    const fixture = createFixture();
    document.body.append(fixture.nativeElement);
    const element = fixture.nativeElement.querySelector('.trigger') as HTMLElement;
    const closing = (): boolean[] =>
      Array.from(document.querySelectorAll('.kui-dropdown'), (panel) =>
        panel.classList.contains('kui-dropdown--closing'),
      );
    const click = (): void => {
      // A press focuses the trigger first, which must not count as leaving the panel.
      element.focus();
      element.click();
      fixture.detectChanges();
    };
    const type = (key: string): void => {
      element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      fixture.detectChanges();
    };

    click();
    expect(closing()).toEqual([false]);
    click();
    expect(closing()).toEqual([true]);
    click();
    expect(closing()).toEqual([false]);

    for (const key of ['ArrowDown', 'ArrowUp', ...(tag === 'div' ? ['Enter', ' '] : [])]) {
      type('Escape');
      expect(closing()).toEqual([true]);
      type(key);
      expect(closing()).toEqual([false]);
    }
    fixture.nativeElement.remove();
  });
});
