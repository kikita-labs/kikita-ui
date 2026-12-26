import { Component, PLATFORM_ID, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { provideKuiLocale } from '../../i18n';
import { KuiCell } from './kui-cell';
import { KuiRow } from './kui-row';
import { KuiSelectCell } from './kui-select-cell';
import { KuiSelectTh } from './kui-select-th';
import { KuiTable } from './kui-table';
import { KuiTh } from './kui-th';
import { KuiThGroup } from './kui-th-group';
import type { KuiSortState } from './types';

interface Row {
  id: number;
  name: string;
  score: number;
}

@Component({
  imports: [KuiCell, KuiRow, KuiSelectCell, KuiSelectTh, KuiTable, KuiTh, KuiThGroup],
  template: `
    <table
      kuiTable
      #table="kuiTable"
      [data]="rows"
      (sortChange)="lastSort = $event"
      (selectionChange)="selected = $event"
    >
      <thead>
        <tr kuiThGroup>
          <th kuiSelectTh ariaLabel="Select all users"></th>
          <th kuiTh sortKey="name">Name</th>
          <th kuiTh sortKey="score">Score</th>
        </tr>
      </thead>
      <tbody>
        @for (row of table.sortedData(); track row.id) {
          <tr kuiRow [value]="row">
            <td kuiSelectCell [ariaLabel]="'Select ' + row.name"></td>
            <td kuiCell sticky>{{ row.name }}</td>
            <td kuiCell>{{ row.score }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
class TableHost {
  rows: Row[] = [
    { id: 1, name: 'Beta', score: 2 },
    { id: 2, name: 'Alpha', score: 1 },
  ];
  selected: Row[] = [];
  lastSort: KuiSortState = null;
}

function createFixture(): ComponentFixture<TableHost> {
  TestBed.configureTestingModule({ imports: [TableHost] });
  const fixture = TestBed.createComponent(TableHost);
  fixture.detectChanges();
  return fixture;
}

function getSortableButtons(fixture: ComponentFixture<TableHost>): HTMLButtonElement[] {
  return [...fixture.nativeElement.querySelectorAll('.kui-th__sort-button')] as HTMLButtonElement[];
}

describe('KuiTable', () => {
  it('names the sort button by the current header text', () => {
    @Component({
      imports: [KuiTable, KuiTh],
      template: `<table kuiTable>
        <tr>
          <th kuiTh sortKey="score">{{ label() }}</th>
        </tr>
      </table>`,
    })
    class LabelHost {
      readonly label = signal('Score');
    }
    const fixture = TestBed.createComponent(LabelHost);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.kui-th__sort-button') as HTMLElement;
    expect(button.getAttribute('aria-label')).toBe('Sort Score ascending');

    fixture.componentInstance.label.set('Points');
    fixture.detectChanges();

    expect(button.textContent?.trim()).toBe('Points');
    expect(button.getAttribute('aria-label')).toBe('Sort Points ascending');
  });

  it('leaves a sortable header as the template wrote it on the server', () => {
    // A header text moved into a button there is a hydration mismatch (NG0500).
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const fixture = createFixture();
    const header = fixture.nativeElement.querySelector('.kui-th--sortable') as HTMLElement;

    expect(getSortableButtons(fixture)).toHaveLength(0);
    expect(header.children).toHaveLength(0);
    expect(header.textContent?.trim()).not.toBe('');
  });

  it('pins a body cell marked as sticky', () => {
    const cells = createFixture().nativeElement.querySelectorAll('tbody tr:first-child .kui-cell');

    expect([...cells].map((cell) => cell.classList.contains('kui-cell--sticky'))).toEqual([
      true,
      false,
    ]);
  });

  it('allows a presentational row without a selection value', () => {
    @Component({
      imports: [KuiCell, KuiRow, KuiTable],
      template: `<table kuiTable>
        <tbody>
          <tr kuiRow>
            <td kuiCell>Summary</td>
          </tr>
        </tbody>
      </table>`,
    })
    class PresentationalRowHost {}

    TestBed.configureTestingModule({ imports: [PresentationalRowHost] });
    const fixture = TestBed.createComponent(PresentationalRowHost);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('tr')?.classList.contains('kui-row--selected')).toBe(
      false,
    );
  });

  it('renders sortable headers as real buttons inside table headers', () => {
    const fixture = createFixture();
    const th = fixture.nativeElement.querySelector('th[kuiTh]') as HTMLTableCellElement;
    const button = getSortableButtons(fixture)[0];

    expect(th.getAttribute('aria-sort')).toBe('none');
    expect(th.hasAttribute('tabindex')).toBe(false);
    expect(button.type).toBe('button');
    expect(button.textContent?.trim()).toContain('Name');
    expect(button.getAttribute('aria-label')).toBe('Sort Name ascending');
  });

  it('cycles sort state through ascending, descending, and clear', () => {
    const fixture = createFixture();
    const button = getSortableButtons(fixture)[0];
    const th = fixture.nativeElement.querySelector('th[kuiTh]') as HTMLTableCellElement;

    button.click();
    fixture.detectChanges();
    expect(th.getAttribute('aria-sort')).toBe('ascending');
    expect(button.getAttribute('aria-label')).toBe('Sort Name descending');
    expect(fixture.componentInstance.lastSort).toEqual({ key: 'name', direction: 'asc' });

    button.click();
    fixture.detectChanges();
    expect(th.getAttribute('aria-sort')).toBe('descending');
    expect(button.getAttribute('aria-label')).toBe('Clear Name sort');
    expect(fixture.componentInstance.lastSort).toEqual({ key: 'name', direction: 'desc' });

    button.click();
    fixture.detectChanges();
    expect(th.getAttribute('aria-sort')).toBe('none');
    expect(button.getAttribute('aria-label')).toBe('Sort Name ascending');
    expect(fixture.componentInstance.lastSort).toBeNull();
  });

  it('sorts local data when sortChange is not observed', () => {
    @Component({
      imports: [KuiCell, KuiRow, KuiTable, KuiTh],
      template: `
        <table kuiTable #table="kuiTable" [data]="rows">
          <thead>
            <tr>
              <th kuiTh sortKey="name">Name</th>
            </tr>
          </thead>
          <tbody>
            @for (row of table.sortedData(); track row.id) {
              <tr kuiRow [value]="row">
                <td kuiCell>{{ row.name }}</td>
              </tr>
            }
          </tbody>
        </table>
      `,
    })
    class LocalSortHost {
      rows: Row[] = [
        { id: 1, name: 'Beta', score: 2 },
        { id: 2, name: 'Alpha', score: 1 },
      ];
    }

    TestBed.configureTestingModule({ imports: [LocalSortHost] });
    const fixture = TestBed.createComponent(LocalSortHost);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.kui-th__sort-button') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    const cells = [...fixture.nativeElement.querySelectorAll('td')].map((cell: HTMLElement) =>
      cell.textContent?.trim(),
    );
    expect(cells).toEqual(['Alpha', 'Beta']);
  });

  it('uses native checkboxes for row selection', () => {
    const fixture = createFixture();
    const checkboxes = fixture.nativeElement.querySelectorAll(
      '.kui-table__cb',
    ) as NodeListOf<HTMLInputElement>;

    expect(checkboxes).toHaveLength(3);
    expect(checkboxes[0].getAttribute('aria-label')).toBe('Select all users');
    expect(checkboxes[1].getAttribute('aria-label')).toBe('Select Beta');

    checkboxes[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected).toEqual([fixture.componentInstance.rows[0]]);
  });

  it('sorts dates by time and text by the library locale', () => {
    @Component({
      imports: [KuiTable, KuiTh],
      providers: [provideKuiLocale('sv-SE')],
      template: `<table kuiTable #table="kuiTable" [data]="rows">
        <thead>
          <tr>
            <th kuiTh sortKey="date">Date</th>
            <th kuiTh sortKey="name">Name</th>
          </tr>
        </thead>
        <tbody>
          @for (row of table.sortedData(); track row) {
            <tr>
              <td>{{ row.id }}</td>
            </tr>
          }
        </tbody>
      </table>`,
    })
    class DateHost {
      readonly rows = [
        { id: 1, date: new Date(2024, 0, 5), name: 'Zeta' },
        { id: 2, date: new Date(2024, 0, 2), name: '\u00c4rla' },
        { id: 3, date: new Date(2024, 0, 6), name: 'Alva' },
        { id: 4, date: new Date(2024, 0, 1), name: 'Bo' },
      ];
    }

    TestBed.configureTestingModule({ imports: [DateHost] });
    const fixture = TestBed.createComponent(DateHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const buttons = element.querySelectorAll<HTMLButtonElement>('.kui-th__sort-button');
    const ids = () => [...element.querySelectorAll('td')].map((cell) => cell.textContent).join('');

    buttons[0].click();
    fixture.detectChanges();
    expect(ids()).toBe('4213');

    buttons[1].click();
    fixture.detectChanges();
    expect(ids()).toBe('3412');
  });

  it('keeps the selection of reloaded rows and of other pages', () => {
    @Component({
      imports: [KuiRow, KuiSelectCell, KuiSelectTh, KuiTable],
      template: `<table
        kuiTable
        #table="kuiTable"
        [data]="rows()"
        [rowKey]="rowKey"
        (selectionChange)="selected = $event"
      >
        <thead>
          <tr>
            <th kuiSelectTh></th>
          </tr>
        </thead>
        <tbody>
          @for (row of table.sortedData(); track row.id) {
            <tr kuiRow [value]="row">
              <td kuiSelectCell></td>
            </tr>
          }
        </tbody>
      </table>`,
    })
    class ReloadHost {
      readonly rows = signal([
        { id: 1, name: 'a' },
        { id: 2, name: 'b' },
      ]);
      readonly rowKey = (row: { id: number }) => row.id;
      selected: { id: number; name: string }[] = [];
    }

    TestBed.configureTestingModule({ imports: [ReloadHost] });
    const fixture = TestBed.createComponent(ReloadHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    const boxes = () =>
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLInputElement>('.kui-table__cb');

    boxes()[1].click();
    host.rows.set([
      { id: 1, name: 'fresh' },
      { id: 2, name: 'b' },
    ]);
    fixture.detectChanges();
    expect(boxes()[1].checked).toBe(true);

    host.rows.set([
      { id: 3, name: 'c' },
      { id: 4, name: 'd' },
    ]);
    fixture.detectChanges();
    boxes()[0].click();
    fixture.detectChanges();
    expect(host.selected.map((row) => row.id)).toEqual([1, 3, 4]);

    boxes()[0].click();
    fixture.detectChanges();
    expect(host.selected.map((row) => row.id)).toEqual([1]);
  });

  it('takes the selection and the sort from outside', () => {
    @Component({
      imports: [KuiRow, KuiSelectCell, KuiTable, KuiTh],
      template: `<table
        kuiTable
        #table="kuiTable"
        [data]="rows"
        [(selected)]="selected"
        [sort]="sort()"
      >
        <thead>
          <tr>
            <th kuiTh sortKey="name" [comparator]="byLength">Name</th>
          </tr>
        </thead>
        <tbody>
          @for (row of table.sortedData(); track row) {
            <tr kuiRow [value]="row">
              <td kuiSelectCell [ariaLabel]="row.name"></td>
            </tr>
          }
        </tbody>
      </table>`,
    })
    class ControlledHost {
      readonly rows = [{ name: 'aaa' }, { name: 'b' }, { name: 'cc' }];
      readonly selected = signal<readonly { name: string }[]>([this.rows[0]]);
      readonly sort = signal<KuiSortState>({ key: 'name', direction: 'asc' });
      readonly byLength = (a: { name: string }, b: { name: string }) =>
        a.name.length - b.name.length;
    }

    TestBed.configureTestingModule({ imports: [ControlledHost] });
    const fixture = TestBed.createComponent(ControlledHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const boxes = () => [...element.querySelectorAll<HTMLInputElement>('.kui-table__cb')];

    expect(boxes().map((box) => box.getAttribute('aria-label'))).toEqual(['b', 'cc', 'aaa']);
    expect(boxes().map((box) => box.checked)).toEqual([false, false, true]);

    boxes()[0].click();
    fixture.detectChanges();
    expect(host.selected()).toEqual([host.rows[0], host.rows[1]]);

    host.selected.set([]);
    host.sort.set({ key: 'name', direction: 'desc' });
    fixture.detectChanges();
    expect(boxes().map((box) => box.getAttribute('aria-label'))).toEqual(['aaa', 'cc', 'b']);
    expect(boxes().some((box) => box.checked)).toBe(false);
  });

  it('leaves rows that cannot be selected out of the selection', () => {
    @Component({
      imports: [KuiRow, KuiSelectCell, KuiSelectTh, KuiTable],
      template: `<table
        kuiTable
        #table="kuiTable"
        [data]="rows()"
        [rowKey]="rowKey"
        [isRowSelectable]="isRowSelectable"
        [(selected)]="selected"
      >
        <thead>
          <tr>
            <th kuiSelectTh></th>
          </tr>
        </thead>
        <tbody>
          @for (row of table.sortedData(); track row.id) {
            <tr kuiRow [value]="row">
              <td kuiSelectCell></td>
            </tr>
          }
        </tbody>
      </table>`,
    })
    class SelectableHost {
      readonly rows = signal([
        { id: 1, locked: false },
        { id: 2, locked: true },
        { id: 3, locked: true },
        { id: 4, locked: false },
      ]);
      readonly selected = signal<readonly { id: number; locked: boolean }[]>([
        { id: 3, locked: true },
      ]);
      readonly rowKey = (row: { id: number }) => row.id;
      readonly isRowSelectable = (row: { locked: boolean }) => !row.locked;
    }

    TestBed.configureTestingModule({ imports: [SelectableHost] });
    const fixture = TestBed.createComponent(SelectableHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const boxes = () => [...element.querySelectorAll<HTMLInputElement>('.kui-table__cb')];
    const ids = () => host.selected().map((row) => row.id);

    expect(boxes().map((box) => box.disabled)).toEqual([false, false, true, true, false]);
    expect(boxes().map((box) => box.checked)).toEqual([false, false, false, true, false]);
    expect(boxes()[0].indeterminate).toBe(false);

    boxes()[1].click();
    fixture.detectChanges();
    expect(ids()).toEqual([3, 1]);
    expect(boxes()[0].indeterminate).toBe(true);

    boxes()[0].click();
    fixture.detectChanges();
    expect(ids()).toEqual([3, 1, 4]);
    expect(boxes()[0].checked).toBe(true);
    expect(boxes()[0].indeterminate).toBe(false);

    boxes()[0].click();
    fixture.detectChanges();
    expect(ids()).toEqual([3]);

    const table = fixture.debugElement.children[0].injector.get(KuiTable);
    table.toggle(host.rows()[1]);
    table.toggle(host.rows()[2]);
    expect(ids()).toEqual([3]);

    host.rows.set([{ id: 2, locked: true }]);
    fixture.detectChanges();
    expect(boxes()[0].disabled).toBe(true);
  });
});
