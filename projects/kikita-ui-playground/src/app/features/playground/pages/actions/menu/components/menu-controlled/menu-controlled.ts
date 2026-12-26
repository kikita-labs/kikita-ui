import { Component, signal } from '@angular/core';

import { KuiButton, KuiMenu, KuiMenuFor, KuiMenuItem, KuiText } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

/** Opens and closes a Menu from code through its two-way `open` model. */
@Component({
  selector: 'app-menu-controlled',
  imports: [
    KuiButton,
    KuiMenu,
    KuiMenuFor,
    KuiMenuItem,
    KuiText,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './menu-controlled.html',
  styleUrl: './menu-controlled.scss',
})
export class MenuControlled {
  protected readonly open = signal(false);
}
