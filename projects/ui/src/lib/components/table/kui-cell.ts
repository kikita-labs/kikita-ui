import { booleanAttribute, Directive, input } from '@angular/core';

@Directive({
  selector: 'td[kuiCell]',
  host: {
    class: 'kui-cell',
    '[class.kui-cell--sticky]': 'sticky()',
  },
})
/** Applies Kikita UI cell styling to a native table cell. */
export class KuiCell {
  /** Pins the cell to the left while the table scrolls sideways. Set it on the matching `th[kuiTh]` too. */
  readonly sticky = input(false, { transform: booleanAttribute });
}
