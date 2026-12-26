import { DecimalPipe } from '@angular/common';
import { Component, signal } from '@angular/core';

import {
  KuiCell,
  KuiRow,
  KuiSelectCell,
  KuiSelectTh,
  KuiTable,
  KuiTh,
  KuiThGroup,
} from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

import { TABLE_MEMBERS } from '../../constants';
import type { TableMember } from '../../interfaces';

/** Lets only some rows be selected; one row that cannot be selected starts selected. */
@Component({
  selector: 'app-table-selectable-examples',
  imports: [
    DecimalPipe,
    KuiCell,
    KuiRow,
    KuiSelectCell,
    KuiSelectTh,
    KuiTable,
    KuiTh,
    KuiThGroup,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './table-selectable-examples.html',
  styleUrl: './table-selectable-examples.scss',
})
export class TableSelectableExamples {
  protected readonly members = TABLE_MEMBERS;

  protected readonly selected = signal<TableMember[]>(TABLE_MEMBERS.slice(1, 2));

  protected readonly isActive = (member: TableMember): boolean => member.statusRank === 0;
}
