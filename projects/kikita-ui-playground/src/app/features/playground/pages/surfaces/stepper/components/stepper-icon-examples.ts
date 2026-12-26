import { Component, signal } from '@angular/core';

import { KuiIcon, KuiStep, KuiStepIcon, KuiStepper } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';
import type {
  KuiIconGlyph,
  KuiIconSizePreset,
  KuiStepperOrientation,
  KuiStepperSize,
} from '@kikita-labs/ui';

/** Shows own step icons in every size and layout; a compact stepper keeps its dots. */
@Component({
  selector: 'app-stepper-icon-examples',
  imports: [KuiIcon, KuiStep, KuiStepIcon, KuiStepper, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './stepper-icon-examples.html',
  styleUrl: './stepper-icon-examples.scss',
})
export class StepperIconExamples {
  protected readonly currentIndex = signal(1);

  protected readonly examples: readonly {
    readonly id: 'small' | 'medium' | 'large' | 'vertical' | 'compact';
    readonly size: KuiStepperSize;
    readonly iconSize: KuiIconSizePreset;
    readonly orientation: KuiStepperOrientation;
    readonly compact: boolean;
  }[] = [
    { id: 'small', size: 'sm', iconSize: 'xs', orientation: 'horizontal', compact: false },
    { id: 'medium', size: 'md', iconSize: 'sm', orientation: 'horizontal', compact: false },
    { id: 'large', size: 'lg', iconSize: 'md', orientation: 'horizontal', compact: false },
    { id: 'vertical', size: 'md', iconSize: 'sm', orientation: 'vertical', compact: false },
    { id: 'compact', size: 'md', iconSize: 'sm', orientation: 'horizontal', compact: true },
  ];

  /** Lucide `user`, `credit-card` and `flag` (ISC). */
  protected readonly icons = {
    user: {
      node: [
        ['path', { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' }],
        ['circle', { cx: 12, cy: 7, r: 4 }],
      ],
    },
    card: {
      node: [
        ['rect', { width: 20, height: 14, x: 2, y: 5, rx: 2 }],
        ['line', { x1: 2, x2: 22, y1: 10, y2: 10 }],
      ],
    },
    flag: {
      node: [
        ['path', { d: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z' }],
        ['line', { x1: 4, x2: 4, y1: 22, y2: 15 }],
      ],
    },
  } satisfies Record<string, KuiIconGlyph>;
}
