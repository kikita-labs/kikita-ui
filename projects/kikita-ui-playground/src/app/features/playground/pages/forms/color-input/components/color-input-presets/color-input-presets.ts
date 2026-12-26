import { Component, computed, inject } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';

import { KuiColorInput, type KuiColorPreset, KuiField } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { COLOR_INPUT_PALETTE } from './constants';

/** Shows named presets in place of the theme colors, and a picker without presets. */
@Component({
  selector: 'app-color-input-presets',
  imports: [KuiColorInput, KuiField, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './color-input-presets.html',
  styleUrl: './color-input-presets.scss',
})
export class ColorInputPresets {
  private readonly names = toSignal(
    inject(TranslocoService).selectTranslate<string[]>(
      COLOR_INPUT_PALETTE.map(({ name }) => `presets.${name}`),
      {},
      { scope: 'color-input' },
    ),
    { initialValue: [] },
  );

  protected readonly palette = computed<readonly KuiColorPreset[]>(() =>
    COLOR_INPUT_PALETTE.map(({ value }, index) => ({ value, name: this.names()[index] })),
  );
  protected readonly noPresets: readonly KuiColorPreset[] = [];
}
