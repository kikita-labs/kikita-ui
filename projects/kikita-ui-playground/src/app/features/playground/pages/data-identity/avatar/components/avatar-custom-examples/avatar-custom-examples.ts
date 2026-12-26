import { Component, computed, inject } from '@angular/core';

import { toSignal } from '@angular/core/rxjs-interop';

import {
  KuiAvatar,
  KuiAvatarGroup,
  KuiAvatarIcon,
  KuiAvatarOverflow,
  KuiIcon,
  KuiPopover,
  KuiPopoverFor,
  KuiText,
} from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import type { KuiAvatarItem, KuiIconGlyph } from '@kikita-labs/ui';

/** Shows own icons at every size, an overflow button with a popover, and a lazy image. */
@Component({
  selector: 'app-avatar-custom-examples',
  imports: [
    KuiAvatar,
    KuiAvatarGroup,
    KuiAvatarIcon,
    KuiAvatarOverflow,
    KuiIcon,
    KuiPopover,
    KuiPopoverFor,
    KuiText,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './avatar-custom-examples.html',
  styleUrl: './avatar-custom-examples.scss',
})
export class AvatarCustomExamples {
  private readonly transloco = inject(TranslocoService);

  private readonly memberNames = toSignal(
    this.transloco.selectTranslate<string[]>(
      ['people.groupFirst', 'people.groupSecond', 'people.groupThird', 'people.groupFourth'],
      {},
      { scope: 'avatar' },
    ),
    { initialValue: [] },
  );

  protected readonly sizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'] as const;

  protected readonly members = computed<readonly KuiAvatarItem[]>(() =>
    this.memberNames().map((name) => ({ name })),
  );

  /** Lucide `users` (ISC). */
  protected readonly teamGlyph: KuiIconGlyph = {
    node: [
      ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
      ['circle', { cx: 9, cy: 7, r: 4 }],
      ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
      ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
    ],
  };
}
