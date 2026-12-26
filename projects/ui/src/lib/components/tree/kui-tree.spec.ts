import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { KuiTree } from './kui-tree';
import type { KuiTreeLoadError, KuiTreeMode, KuiTreeNode } from './kui-tree-node.interface';
import { KuiTreeNodeContent } from './kui-tree-node-content';

const NODES: KuiTreeNode[] = [
  {
    id: 'root-a',
    label: 'Alpha',
    children: [
      { id: 'child-a1', label: 'Apple' },
      { id: 'child-a2', label: 'Banana', disabled: true },
    ],
  },
  { id: 'root-b', label: 'Beta' },
  { id: 'root-c', label: 'Charlie', lazy: true },
];

@Component({
  imports: [KuiTree],
  template: `
    <kui-tree
      ariaLabel="Test tree"
      [mode]="mode()"
      [data]="nodes"
      [(value)]="selected"
      [(checkedIds)]="checkedIds"
      [(expandedIds)]="expandedIds"
      [loadChildren]="loadChildren"
      (loadError)="errors.push($event)"
    />
  `,
})
class TreeHost {
  readonly mode = signal<KuiTreeMode>('display');
  readonly nodes = NODES;
  readonly selected = signal<string | null>(null);
  readonly checkedIds = signal<string[]>([]);
  readonly expandedIds = signal<string[]>(['root-a']);

  readonly errors: KuiTreeLoadError[] = [];

  loadChildrenImpl: (node: KuiTreeNode) => Promise<KuiTreeNode[]> = () =>
    Promise.resolve([{ id: 'lazy-1', label: 'Lazy child' }]);

  readonly loadChildren = (node: KuiTreeNode): Promise<KuiTreeNode[]> =>
    this.loadChildrenImpl(node);
}

@Component({
  imports: [KuiTree],
  template: ` <kui-tree ariaLabel="Test tree" [data]="nodes" [(selected)]="selected" /> `,
})
class TreeDeprecatedSelectedHost {
  readonly nodes = NODES;
  readonly selected = signal<string | null>(null);
}

@Component({
  imports: [KuiTree],
  template: `
    <kui-tree
      ariaLabel="Test tree"
      [selected]="selected()"
      (selectedChange)="selected.set($event)"
      [data]="nodes"
    />
  `,
})
class TreeSplitBindingSelectedHost {
  readonly nodes = NODES;
  readonly selected = signal<string | null>('root-b');
}

describe('KuiTree', () => {
  let fixture: ComponentFixture<TreeHost>;
  let host: TreeHost;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [TreeHost] });
    fixture = TestBed.createComponent(TreeHost);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
  });

  function rows(): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('[role="treeitem"]'));
  }

  function rowById(id: string): HTMLElement {
    return fixture.nativeElement.querySelector(`[data-node-id="${id}"]`)!;
  }

  it('renders root nodes and, once expanded, their children', () => {
    expect(rows().map((r) => r.dataset['nodeId'])).toEqual([
      'root-a',
      'child-a1',
      'child-a2',
      'root-b',
      'root-c',
    ]);
  });

  it('collapsing via the toggle button hides children and updates expandedIds', () => {
    rowById('root-a').querySelector<HTMLButtonElement>('.kui-tree-toggle')!.click();
    fixture.detectChanges();

    expect(rows().map((r) => r.dataset['nodeId'])).toEqual(['root-a', 'root-b', 'root-c']);
    expect(host.expandedIds()).not.toContain('root-a');
  });

  it('roving tabindex defaults to the first visible node', () => {
    expect(rowById('root-a').tabIndex).toBe(0);
    expect(rowById('child-a1').tabIndex).toBe(-1);
  });

  it('ArrowDown moves the roving tabindex and DOM focus to the next visible row', () => {
    rowById('root-a').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();

    expect(rowById('child-a1').tabIndex).toBe(0);
    expect(rowById('root-a').tabIndex).toBe(-1);
    expect(document.activeElement).toBe(rowById('child-a1'));
  });

  it('Home/End jump to the first/last visible row', () => {
    rowById('child-a1').dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(rowById('root-c'));

    rowById('root-c').dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(rowById('root-a'));
  });

  it('ArrowLeft on a child moves focus to its parent', () => {
    rowById('child-a1').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(rowById('root-a'));
  });

  it('ArrowRight on an expanded parent moves focus to its first child', () => {
    rowById('root-a').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(rowById('child-a1'));
  });

  it('type-ahead jumps to the next visible node whose label starts with the typed letter', () => {
    rowById('root-a').dispatchEvent(new KeyboardEvent('keydown', { key: 'c' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(rowById('root-c'));
  });

  it('display mode: click selects a node and sets aria-selected', () => {
    rowById('child-a1').click();
    fixture.detectChanges();

    expect(host.selected()).toBe('child-a1');
    expect(rowById('child-a1').getAttribute('aria-selected')).toBe('true');
    expect(rowById('root-b').getAttribute('aria-selected')).toBe('false');
  });

  it('display mode: Enter selects the focused node', () => {
    rowById('root-b').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    fixture.detectChanges();
    expect(host.selected()).toBe('root-b');
  });

  it('disabled node is aria-disabled and ignores click', () => {
    const row = rowById('child-a2');
    expect(row.getAttribute('aria-disabled')).toBe('true');

    row.click();
    fixture.detectChanges();
    expect(host.selected()).toBeNull();
  });

  it('a disabled parent neither expands nor collapses', () => {
    const fixture = TestBed.createComponent(TreeHost);
    const host = fixture.componentInstance;
    (host as { nodes: KuiTreeNode[] }).nodes = [
      { id: 'open', label: 'Open', disabled: true, children: [{ id: 'o1', label: 'Child' }] },
      { id: 'closed', label: 'Closed', disabled: true, children: [{ id: 'c1', label: 'Child' }] },
    ];
    host.expandedIds.set(['open']);
    fixture.detectChanges();

    for (const toggle of fixture.nativeElement.querySelectorAll('.kui-tree-toggle')) toggle.click();
    for (const id of ['open', 'closed']) {
      const row = fixture.nativeElement.querySelector(`[data-node-id="${id}"]`) as HTMLElement;
      for (const key of ['ArrowLeft', ' ', 'ArrowRight']) {
        row.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      }
    }

    expect(host.expandedIds()).toEqual(['open']);
  });

  it('disabled node stays reachable by arrow navigation', () => {
    rowById('child-a1').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(rowById('child-a2'));
  });

  it('loads the children again after resetChildren', async () => {
    let label = 'First';
    host.loadChildrenImpl = () => Promise.resolve([{ id: 'lazy-1', label }]);
    const toggle = async (): Promise<void> => {
      rowById('root-c').querySelector<HTMLElement>('.kui-tree-toggle')!.click();
      await fixture.whenStable();
      fixture.detectChanges();
    };

    await toggle();
    expect(rowById('lazy-1').textContent).toContain('First');

    label = 'Second';
    const tree = fixture.debugElement.query(By.directive(KuiTree)).componentInstance as KuiTree;
    tree.resetChildren('root-c');
    fixture.detectChanges();
    expect(rowById('root-c').getAttribute('aria-expanded')).toBe('false');
    expect(host.expandedIds()).toEqual(['root-a']);

    await toggle();
    expect(rowById('lazy-1').textContent).toContain('Second');
  });

  it('aria-level/aria-setsize/aria-posinset describe depth and position', () => {
    expect(rowById('root-a').getAttribute('aria-level')).toBe('1');
    expect(rowById('root-a').getAttribute('aria-setsize')).toBe('3');
    expect(rowById('root-a').getAttribute('aria-posinset')).toBe('1');
    expect(rowById('child-a2').getAttribute('aria-level')).toBe('2');
    expect(rowById('child-a2').getAttribute('aria-setsize')).toBe('2');
    expect(rowById('child-a2').getAttribute('aria-posinset')).toBe('2');
  });

  it('lazy node shows a spinner while loadChildren resolves, then renders the loaded children', async () => {
    const childrenPromise = Promise.resolve<KuiTreeNode[]>([{ id: 'lazy-1', label: 'Lazy child' }]);
    host.loadChildrenImpl = () => childrenPromise;

    rowById('root-c').querySelector<HTMLButtonElement>('.kui-tree-toggle')!.click();
    fixture.detectChanges();

    expect(rowById('root-c').querySelector('.kui-tree-spinner')).toBeTruthy();
    expect(host.expandedIds()).not.toContain('root-c');

    await childrenPromise;
    fixture.detectChanges();

    expect(rows().map((r) => r.dataset['nodeId'])).toContain('lazy-1');
    expect(host.expandedIds()).toContain('root-c');
  });

  it('reports a failed load and retries on the next expand', async () => {
    const toggle = (): void =>
      rowById('root-c').querySelector<HTMLButtonElement>('.kui-tree-toggle')!.click();
    const error = new Error('offline');
    host.loadChildrenImpl = () => Promise.reject(error);

    toggle();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(host.errors.map((entry) => [entry.node.id, entry.error])).toEqual([['root-c', error]]);
    expect(host.expandedIds()).not.toContain('root-c');
    expect(rowById('root-c').querySelector('.kui-tree-spinner')).toBeNull();

    host.loadChildrenImpl = () => Promise.resolve([{ id: 'lazy-1', label: 'Lazy child' }]);
    toggle();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(rows().map((r) => r.dataset['nodeId'])).toContain('lazy-1');
  });

  describe('checkable mode', () => {
    beforeEach(() => {
      host.mode.set('checkable');
      fixture.detectChanges();
    });

    it('renders a checkbox per node', () => {
      expect(rowById('root-a').querySelector('.kui-checkbox')).toBeTruthy();
    });

    it('checking a leaf updates checkedIds and aria-checked', () => {
      rowById('child-a1').querySelector<HTMLInputElement>('.kui-checkbox')!.click();
      fixture.detectChanges();

      expect(host.checkedIds()).toContain('child-a1');
      expect(rowById('child-a1').getAttribute('aria-checked')).toBe('true');
    });

    it('checking a parent cascades to enabled children and leaves a disabled-descendant parent mixed', () => {
      rowById('root-a').querySelector<HTMLInputElement>('.kui-checkbox')!.click();
      fixture.detectChanges();

      expect(host.checkedIds()).toContain('child-a1');
      expect(host.checkedIds()).not.toContain('child-a2');
      expect(rowById('root-a').getAttribute('aria-checked')).toBe('mixed');
    });

    it('unchecks a parent whose disabled child stays unchecked', () => {
      const checkbox = rowById('root-a').querySelector<HTMLInputElement>('.kui-checkbox')!;
      checkbox.click();
      fixture.detectChanges();
      expect(host.checkedIds()).toContain('child-a1');

      checkbox.click();
      fixture.detectChanges();
      expect(host.checkedIds()).toEqual([]);
    });

    it('checks the children loaded into a checked node, except the disabled ones', async () => {
      const fixture = TestBed.createComponent(TreeHost);
      const host = fixture.componentInstance;
      host.mode.set('checkable');
      host.checkedIds.set(['root-c']);
      host.loadChildrenImpl = () =>
        Promise.resolve([
          { id: 'lazy-1', label: 'One' },
          { id: 'lazy-2', label: 'Two', disabled: true },
        ]);
      fixture.detectChanges();

      const row = fixture.nativeElement.querySelector('[data-node-id="root-c"]') as HTMLElement;
      row.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      await fixture.whenStable();

      expect(host.checkedIds()).toEqual(['root-c', 'lazy-1']);
    });

    it('disabled node checkbox is disabled and unaffected by parent cascade', () => {
      const checkbox = rowById('child-a2').querySelector<HTMLInputElement>('.kui-checkbox')!;
      expect(checkbox.disabled).toBe(true);

      rowById('root-a').querySelector<HTMLInputElement>('.kui-checkbox')!.click();
      fixture.detectChanges();
      expect(host.checkedIds()).not.toContain('child-a2');
    });

    it('Space toggles the checkbox of the focused node', () => {
      rowById('child-a1').dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
      fixture.detectChanges();
      expect(host.checkedIds()).toContain('child-a1');
    });
  });
});

describe('KuiTree value/selected sync', () => {
  it('deprecated [(selected)] still two-way binds', () => {
    TestBed.configureTestingModule({ imports: [TreeDeprecatedSelectedHost] });
    const fixture = TestBed.createComponent(TreeDeprecatedSelectedHost);
    fixture.detectChanges();

    const row = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '[data-node-id="root-b"]',
    )!;
    row.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe('root-b');
  });

  it('honors initial [selected] value with split property + event binding (no banana-in-box)', () => {
    TestBed.configureTestingModule({ imports: [TreeSplitBindingSelectedHost] });
    const fixture = TestBed.createComponent(TreeSplitBindingSelectedHost);
    fixture.detectChanges();

    const row = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      '[data-node-id="root-b"]',
    )!;

    expect(row.getAttribute('aria-selected')).toBe('true');
  });
});

@Component({
  imports: [KuiTree, KuiTreeNodeContent],
  template: `
    <kui-tree
      ariaLabel="Test tree"
      [mode]="mode()"
      [data]="nodes"
      [(value)]="selected"
      [(checkedIds)]="checkedIds"
      [(expandedIds)]="expandedIds"
    >
      <ng-template kuiTreeNodeContent let-node let-level="level" let-expanded="expanded">
        <b class="text">{{ node.label }}|{{ level }}|{{ expanded }}</b>
        <button type="button" class="action" (click)="removed.push(node.id)">Remove</button>
      </ng-template>
    </kui-tree>
  `,
})
class TreeContentHost {
  readonly mode = signal<KuiTreeMode>('display');
  readonly nodes: KuiTreeNode[] = [
    { id: 'src', label: 'src', icon: 'folder', children: [{ id: 'main', label: 'main.ts' }] },
  ];
  readonly selected = signal<string | null>(null);
  readonly checkedIds = signal<string[]>([]);
  readonly expandedIds = signal<string[]>(['src']);
  readonly removed: string[] = [];
}

describe('KuiTree content template', () => {
  function setup(): { fixture: ComponentFixture<TreeContentHost>; rows: HTMLElement[] } {
    TestBed.configureTestingModule({ imports: [TreeContentHost] });
    const fixture = TestBed.createComponent(TreeContentHost);
    fixture.detectChanges();
    const rows = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.kui-tree-row'),
    ];
    return { fixture, rows };
  }

  it('draws the template instead of the icon and the label at every level', () => {
    const { fixture, rows } = setup();

    expect(rows.map((row) => row.querySelector('.text')?.textContent)).toEqual([
      'src|1|true',
      'main.ts|2|false',
    ]);
    expect(fixture.nativeElement.querySelector('.kui-tree-icon, .kui-tree-label')).toBeNull();
    expect(rows[0].querySelector('.kui-tree-toggle')).not.toBeNull();
    expect(rows[0].getAttribute('aria-expanded')).toBe('true');

    fixture.componentInstance.mode.set('checkable');
    fixture.detectChanges();
    expect(rows[1].querySelector('.kui-checkbox')?.getAttribute('aria-label')).toBe('main.ts');
  });

  it('leaves clicks and keys of a control in the template to that control', () => {
    const { fixture, rows } = setup();
    const host = fixture.componentInstance;
    const action = rows[0].querySelector<HTMLButtonElement>('.action')!;

    action.click();
    expect(host.removed).toEqual(['src']);
    expect(host.selected()).toBeNull();

    for (const key of ['Enter', ' ', 'ArrowLeft']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      action.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(host.selected()).toBeNull();
    expect(host.expandedIds()).toEqual(['src']);

    rows[0].querySelector<HTMLElement>('.text')!.click();
    expect(host.selected()).toBe('src');
  });
});
