import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach } from 'vitest';

import { kuiProvideSelectOptions } from '../../tokens';
import { KuiDropdown } from '../dropdown/kui-dropdown';
import { KuiOption } from '../dropdown/kui-option';
import { KuiField } from '../field/kui-field';
import { KuiSelect } from './kui-select';
import { KuiSelectValue } from './kui-select-value';

// Host fixtures

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field label="Choice" hint="Pick one">
      <input kuiSelect [(value)]="val" placeholder="Pick..." (touch)="touches.set(touches() + 1)" />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
        <div kuiOption value="b">Option B</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class BasicHost {
  val = signal<string | null>(null);
  touches = signal(0);
}

interface User {
  id: number;
  name: string;
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect [(value)]="val" [kuiLabelFn]="label" placeholder="Pick..." />
      <kui-dropdown>
        <div kuiOption [value]="users[0]">Alice</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class LabelFnHost {
  val = signal<User | null>(null);
  users: User[] = [{ id: 1, name: 'Alice' }];
  label = (u: User) => u.name;
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect [(value)]="val" [clearable]="true" />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class ClearableHost {
  val = signal<string | null>(null);
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect [(value)]="val" [clearable]="true" [readonly]="true" />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class ReadonlyClearableHost {
  val = signal<string | null>('a');
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect [(value)]="val" [disabled]="true" />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class DisabledHost {
  val = signal<string | null>(null);
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field label="Choice" error="Choice is required">
      <input kuiSelect [(value)]="val" placeholder="Pick..." />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class InvalidFieldHost {
  val = signal<string | null>(null);
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input
        kuiSelect
        [multiple]="true"
        [(value)]="val"
        [readonly]="locked()"
        [clearable]="true"
        [maxVisibleChips]="2"
        placeholder="Pick..."
      />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
        <div kuiOption value="b">Option B</div>
        <div kuiOption value="c">Option C</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class MultipleHost {
  readonly locked = signal(false);
  val = signal<readonly string[]>(['a', 'b', 'c']);
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect multiple multipleDisplay="text" [(value)]="val" [multipleTextFn]="format" />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class MultipleTextHost {
  val = signal<readonly string[]>(['a', 'b']);
  format = (items: readonly string[]) => items.map((item) => `prefix-${item}-postfix`).join(' | ');
}

@Component({
  imports: [KuiField, KuiSelect, KuiSelectValue, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect multiple [(value)]="val" [maxVisibleChips]="2" />
      <ng-template kuiSelectValue let-label="label" let-remove="remove">
        <span class="custom-value">
          custom:{{ label
          }}<button type="button" class="custom-remove" (click)="remove()">x</button>
        </span>
      </ng-template>
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
        <div kuiOption value="b">Option B</div>
        <div kuiOption value="c">Option C</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class MultipleTemplateHost {
  val = signal<readonly string[]>(['a', 'b', 'c']);
}

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption],
  template: `
    <kui-field>
      <input kuiSelect multiple [(value)]="val" />
      <kui-dropdown>
        <div kuiOption value="a">Option A</div>
        <div kuiOption value="b">Option B</div>
        <div kuiOption value="c">Option C</div>
      </kui-dropdown>
    </kui-field>
  `,
})
class SelectOptionsHost {
  val = signal<readonly string[]>(['a', 'b', 'c']);
}

// Helpers

function createFixture<T>(component: new () => T): ComponentFixture<T> {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture;
}

function getInput(fixture: ComponentFixture<unknown>): HTMLInputElement {
  return fixture.nativeElement.querySelector('input') as HTMLInputElement;
}

function getField(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement.querySelector('kui-field') as HTMLElement;
}

function clickSelectInput(fixture: ComponentFixture<unknown>): void {
  const input = getInput(fixture);
  input.dispatchEvent(new Event('pointerdown', { bubbles: true }));
  input.click();
  fixture.detectChanges();
}

function cleanOverlay(): void {
  TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
}

// Tests

describe('KuiSelect', () => {
  afterEach(() => {
    cleanOverlay();
  });

  describe('ARIA', () => {
    it('sets combobox semantics on the native input', () => {
      const fixture = createFixture(BasicHost);
      const input = getInput(fixture);
      const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;

      expect(input.getAttribute('role')).toBe('combobox');
      expect(input.getAttribute('aria-haspopup')).toBe('listbox');
      expect(input.getAttribute('aria-autocomplete')).toBe('none');
      expect(input.hasAttribute('readonly')).toBe(true);
      expect(input.id).toBe(label.htmlFor);
      expect(input.getAttribute('aria-describedby')).toBe(`${input.id}-hint`);
    });

    it('reflects dropdown open state in aria-expanded', () => {
      const fixture = createFixture(BasicHost);
      const input = getInput(fixture);

      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(input.getAttribute('aria-controls')).toBeNull();

      clickSelectInput(fixture);

      expect(input.getAttribute('aria-expanded')).toBe('true');
      expect(input.getAttribute('aria-controls')).toBeTruthy();
      expect(document.getElementById(input.getAttribute('aria-controls')!)).not.toBeNull();
    });

    it('does not open the dropdown when the label is clicked', () => {
      const fixture = createFixture(BasicHost);
      const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;

      label.click();
      fixture.detectChanges();

      expect(document.querySelector('.kui-dropdown')).toBeNull();
    });

    it('inherits aria-invalid from an invalid kui-field', () => {
      const fixture = createFixture(InvalidFieldHost);
      const input = getInput(fixture);

      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(input.getAttribute('aria-describedby')).toContain(`${input.id}-error`);
    });
  });

  describe('value display', () => {
    it('shows string value directly in the input', () => {
      const fixture = createFixture(BasicHost);
      fixture.componentInstance.val.set('a');
      fixture.detectChanges();

      expect(getInput(fixture).value).toBe('a');
    });

    it('clears the input when value is set to null', () => {
      const fixture = createFixture(BasicHost);
      fixture.componentInstance.val.set('a');
      fixture.detectChanges();

      fixture.componentInstance.val.set(null);
      fixture.detectChanges();

      expect(getInput(fixture).value).toBe('');
    });

    it('uses kuiLabelFn to display object values', () => {
      const fixture = createFixture(LabelFnHost);
      fixture.componentInstance.val.set({ id: 1, name: 'Alice' });
      fixture.detectChanges();

      expect(getInput(fixture).value).toBe('Alice');
    });
  });

  describe('touch output', () => {
    it('does not emit touch during initial render', () => {
      const fixture = createFixture(BasicHost);
      expect(fixture.componentInstance.touches()).toBe(0);
    });

    it('emits touch after an opened dropdown closes', () => {
      const fixture = createFixture(BasicHost);

      clickSelectInput(fixture);

      const option = document.querySelector('.kui-listbox-option') as HTMLElement;
      option.click();
      fixture.detectChanges();

      const panel = document.querySelector('.kui-dropdown') as HTMLElement;
      const animationEnd = new Event('animationend') as AnimationEvent;
      Object.defineProperty(animationEnd, 'animationName', { value: 'kui-dropdown-out' });
      panel.dispatchEvent(animationEnd);
      fixture.detectChanges();

      expect(fixture.componentInstance.touches()).toBe(1);
    });
  });

  describe('clearable', () => {
    it('does not render clear button when clearable is false', () => {
      const fixture = createFixture(BasicHost);
      fixture.componentInstance.val.set('a');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.kui-select-clear')).toBeNull();
    });

    it('does not render clear button when clearable and value is null', () => {
      const fixture = createFixture(ClearableHost);
      expect(fixture.nativeElement.querySelector('.kui-select-clear')).toBeNull();
    });

    it('renders clear button when clearable and value is set', () => {
      const fixture = createFixture(ClearableHost);
      fixture.componentInstance.val.set('a');
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.kui-select-clear')).toBeTruthy();
    });

    it('resets value to null when clear button is clicked', () => {
      const fixture = createFixture(ClearableHost);
      fixture.componentInstance.val.set('a');
      fixture.detectChanges();

      const clearBtn = fixture.nativeElement.querySelector(
        '.kui-select-clear',
      ) as HTMLButtonElement;
      clearBtn.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.val()).toBeNull();
    });

    it('resets multiple values to an empty array when clear button is clicked', () => {
      const fixture = createFixture(MultipleHost);

      const clearBtn = fixture.nativeElement.querySelector(
        '.kui-select-clear',
      ) as HTMLButtonElement;
      clearBtn.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.val()).toEqual([]);
    });

    it('disables clear button when readonly', () => {
      const fixture = createFixture(ReadonlyClearableHost);
      const clearBtn = fixture.nativeElement.querySelector(
        '.kui-select-clear',
      ) as HTMLButtonElement;

      expect(clearBtn).toBeTruthy();
      expect(clearBtn.disabled).toBe(true);
    });
  });

  describe('disabled', () => {
    it('sets disabled attribute on the native input', () => {
      const fixture = createFixture(DisabledHost);
      expect(getInput(fixture).hasAttribute('disabled')).toBe(true);
    });

    it('does not open dropdown when disabled field is clicked', () => {
      const fixture = createFixture(DisabledHost);
      clickSelectInput(fixture);

      expect(document.querySelector('.kui-dropdown')).toBeNull();
    });
  });

  describe('suffix actions', () => {
    it('uses a button chevron that toggles the dropdown', () => {
      const fixture = createFixture(BasicHost);
      const chevron = fixture.nativeElement.querySelector(
        '.kui-select-chevron',
      ) as HTMLButtonElement;

      expect(chevron.tagName.toLowerCase()).toBe('button');
      expect(chevron.tabIndex).toBe(-1);

      chevron.click();
      fixture.detectChanges();

      expect(document.querySelector('.kui-dropdown')).toBeTruthy();
      expect(chevron.getAttribute('aria-expanded')).toBe('true');

      chevron.click();
      fixture.detectChanges();

      const panel = document.querySelector('.kui-dropdown') as HTMLElement;
      const animationEnd = new Event('animationend') as AnimationEvent;
      Object.defineProperty(animationEnd, 'animationName', { value: 'kui-dropdown-out' });
      panel.dispatchEvent(animationEnd);
      fixture.detectChanges();

      expect(document.querySelector('.kui-dropdown')).toBeNull();
    });
  });

  describe('option selection', () => {
    it('updates value when an option is clicked', () => {
      const fixture = createFixture(BasicHost);

      clickSelectInput(fixture);

      const options = document.querySelectorAll('.kui-listbox-option');
      (options[0] as HTMLElement).click();
      fixture.detectChanges();

      expect(fixture.componentInstance.val()).toBe('a');
    });

    it('updates value to second option when clicked', () => {
      const fixture = createFixture(BasicHost);

      clickSelectInput(fixture);

      const options = document.querySelectorAll('.kui-listbox-option');
      (options[1] as HTMLElement).click();
      fixture.detectChanges();

      expect(fixture.componentInstance.val()).toBe('b');
    });

    it('renders selected multiple values as chips with collapsed overflow', () => {
      const fixture = createFixture(MultipleHost);
      const chips = fixture.nativeElement.querySelectorAll('[kuiChip]');

      expect(getInput(fixture).value).toBe('a, b, c');
      expect(chips).toHaveLength(3);
      expect(chips[0].textContent).toContain('a');
      expect(chips[1].textContent).toContain('b');
      expect(chips[2].textContent).toContain('+1');
    });

    it('removes a multiple value from its chip affordance', () => {
      const fixture = createFixture(MultipleHost);
      const remove = fixture.nativeElement.querySelector('[kuiChipRemove]') as HTMLButtonElement;

      remove.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.val()).toEqual(['b', 'c']);
    });

    it('moves between options with Home, End and typed letters', () => {
      clickSelectInput(createFixture(MultipleHost));
      const options = [...document.querySelectorAll<HTMLElement>('.kui-listbox-option')];
      const press = (key: string): void => {
        document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      };

      options[0].focus();
      press('End');
      expect(document.activeElement).toBe(options[2]);
      press('Home');
      expect(document.activeElement).toBe(options[0]);
      press('o');
      expect(document.activeElement).toBe(options[1]);
    });

    it('has no remove buttons while the select is read-only', () => {
      const fixture = createFixture(MultipleHost);
      fixture.componentInstance.locked.set(true);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelectorAll('[kuiChip]')).toHaveLength(3);
      expect(fixture.nativeElement.querySelector('[kuiChipRemove]')).toBeNull();
    });

    it.each([
      [MultipleHost, 'true'],
      [BasicHost, null],
    ])('says in the listbox whether several options can be selected (%#)', (host, expected) => {
      clickSelectInput(createFixture<MultipleHost | BasicHost>(host));

      const listbox = document.querySelector('[role="listbox"]');
      expect(listbox?.getAttribute('aria-multiselectable')).toBe(expected);
    });

    it('can render multiple selected values as custom text instead of chips', () => {
      const fixture = createFixture(MultipleTextHost);

      expect(getInput(fixture).value).toBe('prefix-a-postfix | prefix-b-postfix');
      expect(fixture.nativeElement.querySelector('[kuiChip]')).toBeNull();
    });

    it('uses select provider defaults for clearable and visible chip count', async () => {
      await TestBed.resetTestingModule()
        .configureTestingModule({
          imports: [SelectOptionsHost],
          providers: [kuiProvideSelectOptions({ clearable: true, maxVisibleChips: 1 })],
        })
        .compileComponents();

      const fixture = TestBed.createComponent(SelectOptionsHost);
      fixture.detectChanges();

      const chips = fixture.nativeElement.querySelectorAll('[kuiChip]');

      expect(fixture.nativeElement.querySelector('.kui-select-clear')).toBeTruthy();
      expect(chips).toHaveLength(2);
      expect(chips[0].textContent).toContain('a');
      expect(chips[1].textContent).toContain('+2');
    });

    it('uses a custom selected value template when provided', () => {
      const fixture = createFixture(MultipleTemplateHost);
      const values = fixture.nativeElement.querySelectorAll('.custom-value');

      expect(values).toHaveLength(2);
      expect(values[0].textContent).toContain('custom:a');
      expect(values[1].textContent).toContain('custom:b');
      expect(fixture.nativeElement.textContent).toContain('+1');
    });

    it('exposes a remove callback to the custom selected value template', () => {
      const fixture = createFixture(MultipleTemplateHost);
      const remove = fixture.nativeElement.querySelector('.custom-remove') as HTMLButtonElement;

      remove.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.val()).toEqual(['b', 'c']);
    });
  });

  describe('single value template', () => {
    @Component({
      imports: [KuiField, KuiSelect, KuiSelectValue, KuiDropdown, KuiOption],
      template: `
        <kui-field>
          <input
            kuiSelect
            [(value)]="value"
            [kuiLabelFn]="label"
            [maxVisibleChips]="0"
            [readonly]="locked()"
            placeholder="Pick..."
          />
          @if (custom()) {
            <ng-template kuiSelectValue let-item let-label="label" let-remove="remove">
              <span class="custom-value">{{ item }}={{ label }}</span>
              <button type="button" class="custom-remove" (click)="remove()">x</button>
            </ng-template>
          }
          <kui-dropdown>
            <div kuiOption value="a">Option A</div>
            <div kuiOption value="b">Option B</div>
          </kui-dropdown>
        </kui-field>
      `,
    })
    class SingleTemplateHost {
      readonly value = signal<string | null>('a');
      readonly custom = signal(true);
      readonly locked = signal(false);
      readonly label = (value: string): string => value && `Option ${value.toUpperCase()}`;
    }

    const custom = (fixture: ComponentFixture<unknown>): HTMLElement | null =>
      fixture.nativeElement.querySelector('.custom-value');

    it('renders the template over the hidden text, which stays in the input', () => {
      const fixture = createFixture(SingleTemplateHost);
      const input = getInput(fixture);

      expect(custom(fixture)?.textContent).toBe('a=Option A');
      expect(custom(fixture)?.closest('[inert]')).not.toBeNull();
      expect(input.value).toBe('Option A');
      expect(input.hasAttribute('data-kui-has-chips')).toBe(true);

      clickSelectInput(fixture);
      document.querySelectorAll<HTMLElement>('.kui-listbox-option')[1].click();
      fixture.detectChanges();
      expect(custom(fixture)?.textContent).toBe('b=Option B');
    });

    it.each([null, ''])('shows the placeholder for a value without text (%j)', (value) => {
      const fixture = createFixture(SingleTemplateHost);
      fixture.componentInstance.value.set(value);
      fixture.detectChanges();

      expect(custom(fixture)).toBeNull();
      expect(getInput(fixture).hasAttribute('data-kui-has-chips')).toBe(false);
      expect(getInput(fixture).placeholder).toBe('Pick...');
    });

    it('shows the plain text again when the template goes away', () => {
      const fixture = createFixture(SingleTemplateHost);
      fixture.componentInstance.custom.set(false);
      fixture.detectChanges();

      expect(fixture.nativeElement.querySelector('.kui-select-chip-layer')).toBeNull();
      expect(getInput(fixture).hasAttribute('data-kui-has-chips')).toBe(false);
    });

    it('clears the value through remove, unless the select is locked', () => {
      const fixture = createFixture(SingleTemplateHost);
      const remove = (): void => fixture.nativeElement.querySelector('.custom-remove').click();

      fixture.componentInstance.locked.set(true);
      fixture.detectChanges();
      remove();
      expect(fixture.componentInstance.value()).toBe('a');

      fixture.componentInstance.locked.set(false);
      fixture.detectChanges();
      remove();
      expect(fixture.componentInstance.value()).toBeNull();
    });

    it('keeps the layer of a multiple select interactive', () => {
      const fixture = createFixture(MultipleTemplateHost);
      expect(fixture.nativeElement.querySelector('.custom-value').closest('[inert]')).toBeNull();
    });
  });

  it('finds object values loaded separately with compareWith', () => {
    @Component({
      imports: [KuiField, KuiDropdown, KuiOption, KuiSelect],
      template: `
        <kui-field label="User">
          <input kuiSelect multiple [(value)]="value" [kuiLabelFn]="label" [compareWith]="sameId" />
          <kui-dropdown>
            <button kuiOption [value]="{ id: 1, name: 'Ann' }">Ann</button>
            <button kuiOption [value]="{ id: 2, name: 'Bob' }">Bob</button>
          </kui-dropdown>
        </kui-field>
      `,
    })
    class CompareHost {
      readonly value = signal<readonly { id: number; name: string }[]>([{ id: 2, name: 'Bob' }]);
      readonly label = (item: { name: string }): string => item.name;
      readonly sameId = (a: { id: number }, b: { id: number }): boolean => a.id === b.id;
    }
    const compareFixture = TestBed.createComponent(CompareHost);
    compareFixture.detectChanges();
    const input = (compareFixture.nativeElement as HTMLElement).querySelector('input')!;
    input.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    input.click();
    compareFixture.detectChanges();

    const options = [...document.querySelectorAll<HTMLElement>('.kui-listbox-option')].slice(-2);
    expect(options.map((option) => option.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
    ]);

    options[1].click();
    expect(compareFixture.componentInstance.value()).toEqual([]);
  });
});
