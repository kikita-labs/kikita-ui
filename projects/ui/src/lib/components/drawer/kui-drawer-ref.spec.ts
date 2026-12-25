import { map } from 'rxjs';

import { describe, expect, it, vi } from 'vitest';

import { KuiDrawerRef } from './kui-drawer-ref';

describe('KuiDrawerRef', () => {
  it('is the result observable and closes the drawer', () => {
    const ref = new KuiDrawerRef<string>();
    const next = vi.fn();
    ref._requestClose = (result) => ref._complete(result);

    ref.pipe(map((result) => result?.length)).subscribe(next);
    ref.close('saved');

    expect(next).toHaveBeenCalledExactlyOnceWith(5);
  });

  it('emits and completes when the drawer closes', () => {
    const ref = new KuiDrawerRef<string>();
    const next = vi.fn();
    const complete = vi.fn();

    ref.afterClosed().subscribe({ next, complete });
    ref._complete('saved');

    expect(next).toHaveBeenCalledWith('saved');
    expect(complete).toHaveBeenCalledOnce();
  });
});
