import { Component, computed, inject, signal } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';

import { KuiButton, type KuiCommandGroup, KuiCommandPalette } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { COMMAND_PALETTE_ICON_ITEMS } from './constants';

/** Shows commands with SVG icons drawn from glyph data. */
@Component({
  selector: 'app-command-palette-icons',
  imports: [KuiButton, KuiCommandPalette, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './command-palette-icons.html',
})
export class CommandPaletteIcons {
  private readonly transloco = inject(TranslocoService);

  private readonly labels = toSignal(
    this.transloco.selectTranslate<string[]>(
      COMMAND_PALETTE_ICON_ITEMS.map(({ label }) => label),
      {},
      { scope: 'command-palette' },
    ),
    { initialValue: [] },
  );

  protected readonly groups = computed<readonly KuiCommandGroup[]>(() => [
    {
      items: COMMAND_PALETTE_ICON_ITEMS.map((item, index) => ({
        ...item,
        label: this.labels()[index] ?? item.id,
      })),
    },
  ]);

  protected readonly open = signal(false);
}
