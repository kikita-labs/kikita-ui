import type { Signal, WritableSignal } from '@angular/core';
import { effect, untracked } from '@angular/core';

/** Options of {@link pushKuiModel} and {@link syncKuiModels}. */
export interface KuiModelLink<T, TSource extends Signal<T> = Signal<T>> {
  /** The signal of the control that owns the pair. */
  readonly own: TSource;

  /** The same signal of the paired part, or `undefined` while there is no part. */
  readonly part: () => WritableSignal<T> | undefined;

  /** Whether two values count as equal. Defaults to `===`. */
  readonly equal?: (a: T, b: T) => boolean;
}

/** Copies a signal of a control into its paired part whenever the control's one changes. */
export function pushKuiModel<T>({ own, part, equal = Object.is }: KuiModelLink<T>): void {
  effect(() => {
    const target = part();
    if (!target) return;

    const value = own();
    if (!equal(untracked(target), value)) target.set(value);
  });
}

/**
 * Keeps a signal of a control and the one of its paired part equal, whichever changes first.
 *
 * Each direction tracks only the signal it copies from and reads the other one untracked. If both were
 * tracked, a change in the part would rerun the push, which still sees the old value of the control and
 * would write it back over the new one. The equality check ends the round trip, also when the consumer
 * binds both signals to the same state.
 */
export function syncKuiModels<T>(link: KuiModelLink<T, WritableSignal<T>>): void {
  const { own, part, equal = Object.is } = link;

  pushKuiModel(link);
  effect(() => {
    const source = part();
    if (!source) return;

    const value = source();
    if (!equal(value, untracked(own))) own.set(value);
  });
}
