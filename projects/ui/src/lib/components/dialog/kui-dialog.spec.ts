import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { kuiDrawer } from '../drawer/kui-drawer';
import type { KuiDrawerHost } from '../drawer/kui-drawer-context.token';
import { KUI_DRAWER_CONTEXT } from '../drawer/kui-drawer-context.token';
import { kuiDialog } from './kui-dialog';
import type { KuiDialogHost } from './kui-dialog-context.token';
import { KUI_DIALOG_CONTEXT } from './kui-dialog-context.token';

@Component({ template: 'Dialog' })
class DialogContent implements KuiDialogHost {
  readonly dialogContext = inject(KUI_DIALOG_CONTEXT) as KuiDialogHost['dialogContext'];
}

@Component({ template: 'Drawer' })
class DrawerContent implements KuiDrawerHost {
  readonly drawerContext = inject(KUI_DRAWER_CONTEXT) as KuiDrawerHost['drawerContext'];
}

describe('modal panelClass', () => {
  it('puts the class on the overlay element around the panel', () => {
    TestBed.runInInjectionContext(() => {
      kuiDialog(DialogContent, { panelClass: 'wide' })(undefined);
      kuiDrawer(DrawerContent, { panelClass: ['narrow', 'plain'] })(undefined);
    });

    const container = TestBed.inject(OverlayContainer).getContainerElement();
    expect(container.querySelector('.wide kui-dialog-container')).not.toBeNull();
    expect(container.querySelector('.narrow.plain kui-drawer-container')).not.toBeNull();
  });
});
