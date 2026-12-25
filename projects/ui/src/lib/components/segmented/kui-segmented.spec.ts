import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';

import { KuiField } from '../field';
import { KuiSegment } from './kui-segment';
import { KuiSegmented } from './kui-segmented';

@Component({
  imports: [KuiSegmented, KuiSegment],
  template: `
    <kui-segmented [(value)]="selected" aria-label="View mode">
      <button kuiSegment value="list">List</button>
      <button kuiSegment value="grid">Grid</button>
      <button kuiSegment value="table" disabled>Table</button>
    </kui-segmented>
  `,
})
class SegmentedHost {
  readonly selected = signal('list');
}

@Component({
  imports: [KuiSegmented, KuiSegment],
  template: `
    <kui-segmented [(selected)]="selected" aria-label="View mode">
      <button kuiSegment value="list">List</button>
      <button kuiSegment value="grid">Grid</button>
    </kui-segmented>
  `,
})
class DeprecatedSelectedHost {
  readonly selected = signal('list');
}

@Component({
  imports: [KuiSegmented, KuiSegment],
  template: `
    <kui-segmented
      [selected]="selected()"
      (selectedChange)="selected.set($event)"
      aria-label="View mode"
    >
      <button kuiSegment value="list">List</button>
      <button kuiSegment value="grid">Grid</button>
    </kui-segmented>
  `,
})
class SplitBindingSelectedHost {
  readonly selected = signal('grid');
}

@Component({
  imports: [FormField, KuiField, KuiSegmented, KuiSegment],
  template: `
    <kui-field label="View">
      <kui-segmented [formField]="settingsForm.view" aria-label="View mode">
        <button kuiSegment value="list">List</button>
        <button kuiSegment value="grid">Grid</button>
      </kui-segmented>
    </kui-field>
  `,
})
class SignalFormsHost {
  readonly model = signal({ view: 'list' });
  readonly settingsForm = form(this.model);
}

describe('KuiSegmented', () => {
  function createFixture(): ComponentFixture<SegmentedHost> {
    TestBed.configureTestingModule({ imports: [SegmentedHost] });
    const fixture = TestBed.createComponent(SegmentedHost);
    fixture.detectChanges();
    return fixture;
  }

  it('renders radiogroup and radio roles', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[role="radiogroup"]')).not.toBeNull();
    expect(el.querySelectorAll('[role="radio"]').length).toBe(3);
  });

  it('sets aria-checked on the selected segment', () => {
    const fixture = createFixture();
    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    expect(items[0].getAttribute('aria-checked')).toBe('true');
    expect(items[1].getAttribute('aria-checked')).toBe('false');
    expect(items[2].getAttribute('aria-checked')).toBe('false');
  });

  it('switches selected segment on click', () => {
    const fixture = createFixture();
    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    items[1].click();
    fixture.detectChanges();

    expect(items[0].getAttribute('aria-checked')).toBe('false');
    expect(items[1].getAttribute('aria-checked')).toBe('true');
  });

  it('roving tabindex: selected has 0, others -1', () => {
    const fixture = createFixture();
    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    expect(items[0].getAttribute('tabindex')).toBe('0');
    expect(items[1].getAttribute('tabindex')).toBe('-1');
    expect(items[2].getAttribute('tabindex')).toBe('-1');
  });

  it('keeps the first enabled segment in the tab order while nothing is selected', () => {
    @Component({
      imports: [KuiSegment, KuiSegmented],
      template: `<kui-segmented aria-label="View">
        <button kuiSegment value="a" disabled>A</button>
        <button kuiSegment value="b">B</button>
        <button kuiSegment value="c">C</button>
      </kui-segmented>`,
    })
    class UnselectedHost {}
    const fixture = TestBed.createComponent(UnselectedHost);
    fixture.detectChanges();
    const buttons = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];

    expect(buttons.map((button) => button.tabIndex)).toEqual([-1, 0, -1]);
  });

  it.each([
    ['a', 'ArrowRight', 'c'],
    ['c', 'ArrowRight', 'a'],
    ['c', 'ArrowLeft', 'a'],
    ['a', 'End', 'c'],
    ['c', 'Home', 'a'],
  ])('moves from %s with %s to %s past the disabled segments', (from, key, to) => {
    @Component({
      imports: [KuiSegment, KuiSegmented],
      template: `<kui-segmented aria-label="View" [(value)]="value">
        <button kuiSegment value="x" disabled>X</button>
        <button kuiSegment value="a">A</button>
        <button kuiSegment value="b" disabled>B</button>
        <button kuiSegment value="c">C</button>
      </kui-segmented>`,
    })
    class DisabledHost {
      readonly value = signal(from);
    }
    const fixture = TestBed.createComponent(DisabledHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    element
      .querySelector('[aria-checked="true"]')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBe(to);
  });

  it('does not select disabled segments', () => {
    const fixture = createFixture();
    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    items[2].click();
    fixture.detectChanges();

    expect(items[0].getAttribute('aria-checked')).toBe('true');
    expect(items[2].getAttribute('aria-checked')).toBe('false');
    expect(items[2].hasAttribute('disabled')).toBe(true);
  });

  it('deprecated [(selected)] still two-way binds', () => {
    TestBed.configureTestingModule({ imports: [DeprecatedSelectedHost] });
    const fixture = TestBed.createComponent(DeprecatedSelectedHost);
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    items[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe('grid');
  });

  it('honors initial [selected] value with split property + event binding (no banana-in-box)', () => {
    TestBed.configureTestingModule({ imports: [SplitBindingSelectedHost] });
    const fixture = TestBed.createComponent(SplitBindingSelectedHost);
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    expect(items[0].getAttribute('aria-checked')).toBe('false');
    expect(items[1].getAttribute('aria-checked')).toBe('true');
  });

  it('binds to Signal Forms via [formField]', () => {
    TestBed.configureTestingModule({ imports: [SignalFormsHost] });
    const fixture = TestBed.createComponent(SignalFormsHost);
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    expect(items[0].getAttribute('aria-checked')).toBe('true');

    items[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.model().view).toBe('grid');
  });

  it('focusBoundControl() focuses the selected segment instead of the non-focusable group', () => {
    TestBed.configureTestingModule({ imports: [SignalFormsHost] });
    const fixture = TestBed.createComponent(SignalFormsHost);
    fixture.detectChanges();
    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    fixture.componentInstance.settingsForm.view().focusBoundControl();

    expect(document.activeElement).toBe(items[0]);
  });

  it('focus() lands on the first enabled segment when nothing is selected', () => {
    const fixture = TestBed.createComponent(SegmentedHost);
    fixture.componentInstance.selected.set('');
    fixture.detectChanges();
    const segmented = fixture.debugElement.children[0].componentInstance as KuiSegmented;
    const items = fixture.nativeElement.querySelectorAll(
      '[role="radio"]',
    ) as NodeListOf<HTMLElement>;

    segmented.focus();

    expect(document.activeElement).toBe(items[0]);
  });
});
