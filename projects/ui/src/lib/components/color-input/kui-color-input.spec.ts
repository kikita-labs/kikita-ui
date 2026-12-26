import { Component, PLATFORM_ID, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { provideKikitaUi } from '../../root';
import { KuiField } from '../field';
import { KuiColorInput } from './kui-color-input';
import type { KuiColorPreset } from './kui-color-preset.interface';

@Component({
  imports: [KuiColorInput],
  template: '<input kuiColorInput value="#5b4fe0" size="sm" />',
})
class ColorInputHost {}

@Component({
  imports: [KuiColorInput],
  template: '<input kuiColorInput value="#5b4fe0" readonly />',
})
class ReadonlyColorInputHost {}

@Component({
  imports: [KuiField, KuiColorInput],
  template: `
    <kui-field label="Primary seed" hint="Hex or oklch().">
      <input kuiColorInput value="oklch(0.52 0.25 285)" />
    </kui-field>
  `,
})
class FieldColorInputHost {}

@Component({
  imports: [KuiColorInput],
  template: '<input kuiColorInput value="#5b4fe0" [presets]="presets()" />',
})
class PresetsHost {
  readonly presets = signal<readonly (string | KuiColorPreset)[] | undefined>(undefined);
}

describe('KuiColorInput presets', () => {
  function open(fixture: ComponentFixture<PresetsHost>): void {
    fixture.nativeElement.querySelector('.kui-color-input__swatch').click();
    fixture.detectChanges();
  }

  function labels(): (string | null)[] {
    return Array.from(document.querySelectorAll('.kui-color-input-preset'), (el) =>
      el.getAttribute('aria-label'),
    );
  }

  it('offers the theme seeds by default', () => {
    open(createFixture(PresetsHost));

    expect(labels()).toHaveLength(6);
    expect(labels()[0]).toMatch(/^Primary seed: #/);
  });

  it('offers the given colours by name, skips unknown ones and writes the choice as hex', () => {
    const fixture = createFixture(PresetsHost);
    fixture.componentInstance.presets.set([
      { value: '#F00', name: 'Brand red' },
      'oklch(1 0 0)',
      'tomato',
    ]);
    fixture.detectChanges();
    open(fixture);

    expect(labels()).toEqual(['Brand red: #ff0000', '#ffffff']);

    document.querySelector<HTMLButtonElement>('.kui-color-input-preset')!.click();
    expect(fixture.nativeElement.querySelector('input').value).toBe('#ff0000');
  });

  it('follows a change while the picker is open and keeps the row for an equal list', () => {
    const fixture = createFixture(PresetsHost);
    fixture.componentInstance.presets.set(['#ff0000']);
    fixture.detectChanges();
    open(fixture);
    const row = document.querySelector('.kui-color-input-presets');

    fixture.componentInstance.presets.set(['#FF0000']);
    fixture.detectChanges();
    expect(document.querySelector('.kui-color-input-presets')).toBe(row);

    fixture.componentInstance.presets.set([]);
    fixture.detectChanges();
    expect(document.querySelector('.kui-color-input-presets')).toBeNull();
  });

  it('reads defaults.colorInput.presets and lets the input win', () => {
    TestBed.configureTestingModule({
      providers: [provideKikitaUi({ defaults: { colorInput: { presets: ['#00ff00'] } } })],
    });
    const fixture = createFixture(PresetsHost);
    open(fixture);
    expect(labels()).toEqual(['#00ff00']);

    fixture.componentInstance.presets.set(['#0000ff']);
    fixture.detectChanges();
    expect(labels()).toEqual(['#0000ff']);
  });
});

describe('KuiColorInput', () => {
  it('wraps the native input with a swatch and size state', () => {
    const fixture = createFixture(ColorInputHost);

    const wrapper = fixture.nativeElement.querySelector('.kui-color-input') as HTMLElement;
    const input = fixture.nativeElement.querySelector('input[kuiColorInput]') as HTMLInputElement;
    const swatch = fixture.nativeElement.querySelector(
      '.kui-color-input__swatch',
    ) as HTMLButtonElement;

    expect(wrapper).toBeTruthy();
    expect(wrapper.getAttribute('data-kui-size')).toBe('sm');
    expect(input.classList.contains('kui-color-input__control')).toBe(true);
    expect(swatch.getAttribute('aria-label')).toContain('#5b4fe0');
    expect(swatch.hasAttribute('title')).toBe(false);
  });

  it('uses Kikita tooltips for generated picker controls', () => {
    const fixture = createFixture(ColorInputHost);
    const swatch = fixture.nativeElement.querySelector(
      '.kui-color-input__swatch',
    ) as HTMLButtonElement;

    swatch.dispatchEvent(new Event('mouseenter'));

    const swatchTooltip = document.querySelector('.kui-tooltip') as HTMLElement;

    expect(swatchTooltip?.textContent).toBe('#5b4fe0');
    expect(swatch.getAttribute('aria-describedby')).toBe(swatchTooltip.id);

    swatch.dispatchEvent(new Event('mouseleave'));
    swatch.click();
    fixture.detectChanges();

    const preset = document.querySelector('.kui-color-input-preset') as HTMLButtonElement;
    preset.dispatchEvent(new Event('mouseenter'));

    const tooltips = document.querySelectorAll('.kui-tooltip');
    const presetTooltip = tooltips[tooltips.length - 1] as HTMLElement;

    expect(presetTooltip?.textContent).toContain('Primary seed');
    expect(preset.hasAttribute('title')).toBe(false);
  });

  it('uses parent field ids and descriptions', () => {
    const fixture = createFixture(FieldColorInputHost);

    const field = fixture.nativeElement.querySelector('kui-field') as HTMLElement;
    const label = field.querySelector('label') as HTMLLabelElement;
    const input = field.querySelector('input[kuiColorInput]') as HTMLInputElement;

    expect(input.id).toBeTruthy();
    expect(label.getAttribute('for')).toBe(input.id);
    expect(input.getAttribute('aria-describedby')).toContain(`${input.id}-hint`);
  });

  it('marks unsupported color values invalid', () => {
    const fixture = createFixture(ColorInputHost);
    const input = fixture.nativeElement.querySelector('input[kuiColorInput]') as HTMLInputElement;

    input.value = 'not-a-color';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const wrapper = fixture.nativeElement.querySelector('.kui-color-input') as HTMLElement;

    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(wrapper.hasAttribute('data-kui-invalid')).toBe(true);
  });

  it('opens the Kikita picker even when the typed value is invalid', () => {
    const fixture = createFixture(ColorInputHost);
    const input = fixture.nativeElement.querySelector('input[kuiColorInput]') as HTMLInputElement;
    const swatch = fixture.nativeElement.querySelector(
      '.kui-color-input__swatch',
    ) as HTMLButtonElement;

    input.value = 'not-a-color';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    swatch.click();
    fixture.detectChanges();

    expect(document.querySelector('.kui-color-input-popover')).toBeTruthy();
    expect(swatch.disabled).toBe(false);
  });

  it('keeps its own dropdown out of the surrounding field', () => {
    const fixture = createFixture(FieldColorInputHost);
    const swatch = fixture.nativeElement.querySelector(
      '.kui-color-input__swatch',
    ) as HTMLButtonElement;
    const field = fixture.debugElement.query(By.directive(KuiField)).componentInstance as KuiField;

    swatch.click();
    fixture.detectChanges();

    expect(document.querySelector('.kui-color-input-popover')).toBeTruthy();
    expect(field.getDropdown()).toBeUndefined();
    expect(
      fixture.nativeElement.querySelector('kui-field').hasAttribute('data-dropdown-open'),
    ).toBe(false);
  });

  it('opens again with a press during the exit animation, whatever closed the picker', () => {
    const fixture = createFixture(ColorInputHost);
    const swatch = fixture.nativeElement.querySelector('.kui-color-input__swatch') as HTMLElement;
    const press = (): void => {
      swatch.click();
      fixture.detectChanges();
    };
    const closing = (): Element | null => document.querySelector('.kui-dropdown--closing');

    press();
    press();
    expect(closing()).not.toBeNull();
    press();
    expect(closing()).toBeNull();

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(closing()).not.toBeNull();
    press();
    expect(closing()).toBeNull();
    expect(document.querySelector('.kui-dropdown')).not.toBeNull();
  });

  it('hides the chevron trigger when readonly', () => {
    const fixture = createFixture(ReadonlyColorInputHost);

    const trigger = fixture.nativeElement.querySelector(
      '.kui-color-input__trigger',
    ) as HTMLButtonElement;
    const swatch = fixture.nativeElement.querySelector(
      '.kui-color-input__swatch',
    ) as HTMLButtonElement;

    expect(trigger.hidden).toBe(true);
    expect(swatch.disabled).toBe(true);
  });

  it('keeps the picker thumb at the selected OKLCH position after RGB clipping', () => {
    const fixture = createFixture(ColorInputHost);
    const swatch = fixture.nativeElement.querySelector(
      '.kui-color-input__swatch',
    ) as HTMLButtonElement;

    swatch.click();
    fixture.detectChanges();

    const picker = document.querySelector('.kui-color-input-picker') as HTMLElement;
    Object.defineProperty(picker, 'getBoundingClientRect', {
      value: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    });

    const event = new Event('pointerdown', { bubbles: true }) as PointerEvent;
    Object.defineProperties(event, {
      clientX: { value: 100 },
      clientY: { value: 76 },
      pointerId: { value: 1 },
    });
    picker.dispatchEvent(event);
    fixture.detectChanges();

    const thumb = document.querySelector('.kui-color-input-thumb') as HTMLElement;

    expect(thumb.style.left).toBe('100%');
  });
});

describe('KuiColorInput on the server', () => {
  it('leaves the native input unwrapped so hydration can match the template DOM', async () => {
    await TestBed.configureTestingModule({
      imports: [ColorInputHost],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    }).compileComponents();

    const fixture = TestBed.createComponent(ColorInputHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.kui-color-input')).toBeNull();
    expect(fixture.nativeElement.querySelector('input[kuiColorInput]')).not.toBeNull();
  });
});

function createFixture<T>(component: new () => T): ComponentFixture<T> {
  TestBed.configureTestingModule({
    imports: [component],
  });

  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();

  return fixture;
}
