import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KuiTab } from './kui-tab';
import { KuiTabPanel } from './kui-tab-panel';
import { KuiTabs } from './kui-tabs';

@Component({
  imports: [KuiTabs, KuiTab, KuiTabPanel],
  template: `
    <kui-tabs [value]="tab()" [controlsPanels]="controlsPanels()">
      <button kuiTab value="a">A</button>
      <button kuiTab value="b">B</button>
      <div kuiTabPanel value="a">Panel A</div>
      <div kuiTabPanel value="b">Panel B</div>
    </kui-tabs>
  `,
})
class TabsHost {
  readonly tab = signal('a');
  readonly controlsPanels = signal(true);
}

@Component({
  imports: [KuiTabs, KuiTab, KuiTabPanel],
  template: `
    <kui-tabs value="a" inverted>
      <button kuiTab value="a">A</button>
      <div kuiTabPanel value="a">Panel A</div>
    </kui-tabs>
  `,
})
class TabsInvertedHost {}

@Component({
  imports: [KuiTabs, KuiTab, KuiTabPanel],
  template: `
    <kui-tabs value="a">
      <button kuiTab value="a">A</button>
      <button kuiTab value="b" [hasError]="hasError()">B</button>
      <div kuiTabPanel value="a">Panel A</div>
      <div kuiTabPanel value="b">Panel B</div>
    </kui-tabs>
  `,
})
class TabsErrorHost {
  readonly hasError = signal(false);
}

@Component({
  imports: [KuiTabs, KuiTab, KuiTabPanel],
  template: `
    <kui-tabs [(selected)]="selected">
      <button kuiTab value="a">A</button>
      <button kuiTab value="b">B</button>
      <div kuiTabPanel value="a">Panel A</div>
      <div kuiTabPanel value="b">Panel B</div>
    </kui-tabs>
  `,
})
class TabsDeprecatedSelectedHost {
  readonly selected = signal('a');
}

@Component({
  imports: [KuiTabs, KuiTab, KuiTabPanel],
  template: `
    <kui-tabs [selected]="selected()" (selectedChange)="selected.set($event)">
      <button kuiTab value="a">A</button>
      <button kuiTab value="b">B</button>
      <div kuiTabPanel value="a">Panel A</div>
      <div kuiTabPanel value="b">Panel B</div>
    </kui-tabs>
  `,
})
class TabsSplitBindingSelectedHost {
  readonly selected = signal('b');
}

describe('KuiTabs', () => {
  function createFixture(): ComponentFixture<TabsHost> {
    TestBed.configureTestingModule({ imports: [TabsHost] });
    const fixture = TestBed.createComponent(TabsHost);
    fixture.detectChanges();
    return fixture;
  }

  it('renders tablist and tab roles', () => {
    const fixture = createFixture();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('[role="tablist"]')).not.toBeNull();
    expect(el.querySelectorAll('[role="tab"]').length).toBe(2);
    expect(el.querySelectorAll('[role="tabpanel"]').length).toBe(2);
  });

  it('sets aria-selected on the active tab', () => {
    const fixture = createFixture();
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;

    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');
  });

  it('links tabs and panels with aria-controls and aria-labelledby', () => {
    const fixture = createFixture();
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;
    const panels = fixture.nativeElement.querySelectorAll(
      '[role="tabpanel"]',
    ) as NodeListOf<HTMLElement>;

    expect(tabs[0].getAttribute('aria-controls')).toBe(panels[0].id);
    expect(panels[0].getAttribute('aria-labelledby')).toBe(tabs[0].id);
    expect(tabs[1].getAttribute('aria-controls')).toBe(panels[1].id);
    expect(panels[1].getAttribute('aria-labelledby')).toBe(tabs[1].id);
  });

  it('can omit aria-controls for router navigation tabs without local panels', () => {
    const fixture = createFixture();
    fixture.componentInstance.controlsPanels.set(false);
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;

    expect(tabs[0].hasAttribute('aria-controls')).toBe(false);
    expect(tabs[1].hasAttribute('aria-controls')).toBe(false);
  });

  it('marks inverted tabs on the host for flipped edge styling', () => {
    TestBed.configureTestingModule({ imports: [TabsInvertedHost] });
    const fixture = TestBed.createComponent(TabsInvertedHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('kui-tabs')?.hasAttribute('data-kui-inverted')).toBe(
      true,
    );
  });

  it('hides inactive panels', () => {
    const fixture = createFixture();
    const panels = fixture.nativeElement.querySelectorAll(
      '[role="tabpanel"]',
    ) as NodeListOf<HTMLElement>;

    expect(panels[0].hidden).toBe(false);
    expect(panels[1].hidden).toBe(true);
  });

  it('switches active tab on click', () => {
    const fixture = createFixture();
    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;

    tabs[1].click();
    fixture.detectChanges();

    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  });

  it('toggles the error dot without changing selection', () => {
    TestBed.configureTestingModule({ imports: [TabsErrorHost] });
    const fixture = TestBed.createComponent(TabsErrorHost);
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;
    expect(tabs[1].querySelector('.kui-tab-error-dot')).toBeNull();

    fixture.componentInstance.hasError.set(true);
    fixture.detectChanges();

    expect(tabs[1].querySelector('.kui-tab-error-dot')).not.toBeNull();
    expect(tabs[1].querySelector('.kui-tab-error-sr')?.textContent).toBe('has error');
    expect(tabs[1].getAttribute('aria-selected')).toBe('false');

    fixture.componentInstance.hasError.set(false);
    fixture.detectChanges();

    expect(tabs[1].querySelector('.kui-tab-error-dot')).toBeNull();
  });

  it('reuses pre-rendered error affordances instead of duplicating them during hydration', () => {
    TestBed.configureTestingModule({ imports: [TabsErrorHost] });
    const fixture = TestBed.createComponent(TabsErrorHost);
    fixture.detectChanges();

    const tab = fixture.nativeElement.querySelectorAll('[role="tab"]')[1] as HTMLElement;
    const dot = document.createElement('span');
    const sr = document.createElement('span');

    dot.className = 'kui-tab-error-dot';
    sr.className = 'kui-tab-error-sr';
    tab.append(dot, sr);

    fixture.componentInstance.hasError.set(true);
    fixture.detectChanges();

    expect(tab.querySelectorAll('.kui-tab-error-dot')).toHaveLength(1);
    expect(tab.querySelectorAll('.kui-tab-error-sr')).toHaveLength(1);
    expect(tab.querySelector('.kui-tab-error-sr')?.textContent).toBe('has error');
  });

  it('deprecated [(selected)] still two-way binds', () => {
    TestBed.configureTestingModule({ imports: [TabsDeprecatedSelectedHost] });
    const fixture = TestBed.createComponent(TabsDeprecatedSelectedHost);
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;
    tabs[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe('b');
  });

  it('honors initial [selected] value with split property + event binding (no banana-in-box)', () => {
    TestBed.configureTestingModule({ imports: [TabsSplitBindingSelectedHost] });
    const fixture = TestBed.createComponent(TabsSplitBindingSelectedHost);
    fixture.detectChanges();

    const tabs = fixture.nativeElement.querySelectorAll('[role="tab"]') as NodeListOf<HTMLElement>;

    expect(tabs[0].getAttribute('aria-selected')).toBe('false');
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  });

  it('keeps the first tab in the tab order while nothing is selected', () => {
    const fixture = createFixture();
    fixture.componentInstance.tab.set('');
    fixture.detectChanges();
    const tabs = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role="tab"]'),
    ];
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1]);

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0]);
  });

  it('skips a disabled tab with pointer and keyboard', () => {
    @Component({
      imports: [KuiTabs, KuiTab],
      template: `<kui-tabs [(value)]="tab" [controlsPanels]="false">
        <button kuiTab value="a">A</button>
        <button kuiTab value="b" disabled>B</button>
        <button kuiTab value="c">C</button>
      </kui-tabs>`,
    })
    class DisabledTabHost {
      readonly tab = signal('a');
    }
    const fixture = TestBed.createComponent(DisabledTabHost);
    fixture.detectChanges();
    const tabs = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button[kuiTab]')];

    tabs[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(fixture.componentInstance.tab()).toBe('a');
    expect((tabs[1] as HTMLButtonElement).disabled).toBe(true);

    tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(fixture.componentInstance.tab()).toBe('c');
  });

  it('gives every tab its own id whatever the script of its value', () => {
    @Component({
      imports: [KuiTabs, KuiTab, KuiTabPanel],
      template: `
        <kui-tabs [value]="values[0]">
          @for (value of values; track value) {
            <button kuiTab [value]="value">{{ value }}</button>
          }
          @for (value of values; track value) {
            <div kuiTabPanel [value]="value">{{ value }}</div>
          }
        </kui-tabs>
      `,
    })
    class ScriptsHost {
      readonly values = ['\u041e\u0431', '\u041f\u0440', 'a b', 'a-b', '/a', ''];
    }
    const fixture = TestBed.createComponent(ScriptsHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const tabs = [...element.querySelectorAll('[kuiTab]')];

    expect(new Set(tabs.map((tab) => tab.id)).size).toBe(6);
    for (const tab of tabs) {
      expect(tab.id).toMatch(/^\S+$/);
      expect(
        element.querySelector(`[id="${tab.getAttribute('aria-controls')}"]`)?.textContent,
      ).toBe(tab.textContent);
    }
  });
});
