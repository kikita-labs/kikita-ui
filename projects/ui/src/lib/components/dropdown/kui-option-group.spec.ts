import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KuiField } from '../field/kui-field';
import { KuiSelect } from '../select/kui-select';
import { KuiDropdown } from './kui-dropdown';
import { KuiOption } from './kui-option';
import { KuiOptionGroup } from './kui-option-group';

@Component({
  imports: [KuiField, KuiSelect, KuiDropdown, KuiOption, KuiOptionGroup],
  template: `
    <kui-field label="Skill">
      <input kuiSelect [(value)]="value" />
      <kui-dropdown>
        <div kuiOptionGroup [label]="first()">
          <div kuiOption value="ng">Angular</div>
          <div kuiOption value="css" [disabled]="true">CSS</div>
        </div>
        <div kuiOptionGroup label="Backend">
          <div kuiOption value="node">Node</div>
        </div>
      </kui-dropdown>
    </kui-field>
  `,
})
class GroupHost {
  readonly value = signal<string | null>(null);
  readonly first = signal('Frontend');
}

describe('KuiOptionGroup', () => {
  let fixture: ComponentFixture<GroupHost>;
  let groups: HTMLElement[];
  let options: HTMLElement[];

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupHost);
    fixture.detectChanges();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    input.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    input.click();
    fixture.detectChanges();
    groups = [...document.querySelectorAll<HTMLElement>('[role="listbox"] > [role="group"]')];
    options = [...document.querySelectorAll<HTMLElement>('.kui-listbox-option')];
  });

  afterEach(() => {
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  it('names each group by its visible label', () => {
    const names = (): (string | undefined)[] =>
      groups.map((group) => {
        const label = document.getElementById(group.getAttribute('aria-labelledby')!);
        expect(label?.classList.contains('kui-listbox-group-label')).toBe(true);
        return label?.textContent?.trim();
      });

    expect(names()).toEqual(['Frontend', 'Backend']);

    fixture.componentInstance.first.set('Web');
    fixture.detectChanges();
    expect(names()).toEqual(['Web', 'Backend']);
  });

  it('moves focus through the options of every group', () => {
    const press = (key: string): void => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    };

    options[0].focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(options[2]);
    press('a');
    expect(document.activeElement).toBe(options[0]);
    press('End');
    expect(document.activeElement).toBe(options[2]);
  });

  it('selects a grouped option, and its label selects nothing', () => {
    const label = groups[1].querySelector<HTMLElement>('.kui-listbox-group-label')!;
    label.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBeNull();
    expect(document.querySelector('.kui-dropdown--closing')).toBeNull();

    options[2].click();
    expect(fixture.componentInstance.value()).toBe('node');
  });
});
