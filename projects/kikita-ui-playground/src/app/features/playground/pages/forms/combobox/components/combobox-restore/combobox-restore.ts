import { Component, computed, signal } from '@angular/core';

import { KuiButton, KuiCombobox, KuiDropdown, KuiField, KuiOption, KuiText } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { COMBOBOX_PEOPLE } from '@features/playground/pages/forms/combobox/constants';
import type { ComboboxPerson } from '@features/playground/pages/forms/combobox/interfaces';
import { TranslocoPipe } from '@jsverse/transloco';

/** Shows a Combobox that takes its value back when an edit ends without a choice. */
@Component({
  selector: 'app-combobox-restore',
  imports: [
    KuiButton,
    KuiCombobox,
    KuiDropdown,
    KuiField,
    KuiOption,
    KuiText,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './combobox-restore.html',
  styleUrl: './combobox-restore.scss',
})
export class ComboboxRestore {
  protected readonly assignee = signal<ComboboxPerson | null>(COMBOBOX_PEOPLE[1]);
  protected readonly query = signal('');
  protected readonly saved = signal<{ readonly name: string | null } | null>(null);

  protected readonly personLabel = (person: ComboboxPerson): string => person.name;

  protected readonly filteredPeople = computed(() => {
    const query = this.query().trim().toLocaleLowerCase();

    return COMBOBOX_PEOPLE.filter((person) => person.name.toLocaleLowerCase().includes(query));
  });

  /** Records the value the form has at the moment of the submit. */
  protected save(event: SubmitEvent): void {
    event.preventDefault();
    this.saved.set({ name: this.assignee()?.name ?? null });
  }
}
