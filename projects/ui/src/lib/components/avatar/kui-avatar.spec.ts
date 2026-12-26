import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KuiAvatar } from './kui-avatar';
import { KuiAvatarGroup } from './kui-avatar-group';
import { KuiAvatarIcon } from './kui-avatar-icon';
import type { KuiAvatarItem } from './kui-avatar-item.interface';
import { KuiAvatarOverflow } from './kui-avatar-overflow';

@Component({
  imports: [KuiAvatar],
  template: '<kui-avatar name="Nikita Repin" status="online" />',
})
class InitialsHost {}

@Component({
  imports: [KuiAvatar],
  template: '<kui-avatar src="/broken.png" name="Nikita Repin" />',
})
class ImageHost {}

@Component({
  imports: [KuiAvatar],
  template: '<kui-avatar loading name="Nikita Repin" />',
})
class LoadingHost {}

@Component({
  imports: [KuiAvatarGroup],
  template: `
    <kui-avatar-group
      [avatars]="avatars"
      [max]="2"
      size="lg"
      shape="square"
      label="Project members"
    />
  `,
})
class GroupHost {
  protected readonly avatars = [
    { name: 'Nikita Repin', src: '/nikita.png' },
    { name: 'Anya Murashova' },
    { name: 'Timur Ognev' },
  ];
}

@Component({
  imports: [KuiAvatar],
  template: '<kui-avatar name="Nikita Repin" paletteIndex="9" />',
})
class StaticPaletteHost {}

@Component({
  imports: [KuiAvatarGroup],
  template: '<kui-avatar-group max="2" [avatars]="avatars" />',
})
class StaticMaxHost {
  protected readonly avatars = [{ name: 'A' }, { name: 'B' }, { name: 'C' }];
}

describe('KuiAvatar', () => {
  it('renders initials with an accessible image role and status in the label', () => {
    const fixture = createFixture(InitialsHost);

    const avatar = fixture.nativeElement.querySelector('kui-avatar') as HTMLElement;

    expect(avatar.classList.contains('kui-avatar')).toBe(true);
    expect(avatar.getAttribute('role')).toBe('img');
    expect(avatar.getAttribute('aria-label')).toBe('Nikita Repin, online');
    expect(avatar.textContent?.trim()).toBe('NR');
    expect(avatar.querySelector('.kui-avatar__status')?.getAttribute('data-kui-status')).toBe(
      'online',
    );
  });

  it('falls back from a failed image to initials', () => {
    const fixture = createFixture(ImageHost);
    const avatar = fixture.nativeElement.querySelector('kui-avatar') as HTMLElement;
    const image = avatar.querySelector('img') as HTMLImageElement;

    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(avatar.querySelector('img')).toBeNull();
    expect(avatar.getAttribute('role')).toBe('img');
    expect(avatar.textContent?.trim()).toBe('NR');
  });

  it('falls back to initials when the image failed before the component listened', async () => {
    const proto = HTMLImageElement.prototype;
    const complete = vi.spyOn(proto, 'complete', 'get').mockReturnValue(true);
    const decode = vi.fn().mockRejectedValue(new Error('broken'));
    Object.defineProperty(proto, 'decode', { configurable: true, value: decode });
    try {
      const fixture = createFixture(ImageHost);
      await fixture.whenStable();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('img')).toBeNull();
      });
    } finally {
      complete.mockRestore();
      Reflect.deleteProperty(proto, 'decode');
    }
  });

  it('hides content and accessibility label while loading', () => {
    const fixture = createFixture(LoadingHost);
    const avatar = fixture.nativeElement.querySelector('kui-avatar') as HTMLElement;

    expect(avatar.hasAttribute('data-kui-loading')).toBe(true);
    expect(avatar.getAttribute('role')).toBeNull();
    expect(avatar.getAttribute('aria-label')).toBeNull();
    expect(avatar.querySelector('.kui-avatar__skeleton.kui-skeleton')).not.toBeNull();
    expect(avatar.querySelector('.kui-avatar__skeleton')?.getAttribute('data-kui-shape')).toBe(
      'circle',
    );
  });
});

describe('KuiAvatarGroup', () => {
  it('renders visible avatars and an overflow item', () => {
    const fixture = createFixture(GroupHost);

    const group = fixture.nativeElement.querySelector('kui-avatar-group') as HTMLElement;
    const avatars = group.querySelectorAll('kui-avatar');
    const overflow = group.querySelector('.kui-avatar--overflow') as HTMLElement;

    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Project members');
    expect(group.getAttribute('data-kui-size')).toBe('lg');
    expect(group.getAttribute('data-kui-shape')).toBe('square');
    expect(avatars.length).toBe(2);
    expect(overflow.textContent?.trim()).toBe('+1');
    expect(overflow.getAttribute('aria-label')).toBe('1 more');
  });
});

@Component({
  imports: [KuiAvatar, KuiAvatarGroup],
  template: `
    <kui-avatar src="/a.png" name="A" [imageLoading]="imageLoading()" />
    <kui-avatar-group [avatars]="[{ src: '/b.png', name: 'B' }]" [imageLoading]="imageLoading()" />
  `,
})
class ImageLoadingHost {
  readonly imageLoading = signal<'eager' | 'lazy' | undefined>(undefined);
}

@Component({
  imports: [KuiAvatar, KuiAvatarIcon],
  template: `
    <kui-avatar name="Design team" [src]="src()" [loading]="loading()">
      @if (icon()) {
        <svg kuiAvatarIcon class="own"></svg>
      }
    </kui-avatar>
  `,
})
class IconHost {
  readonly src = signal<string | undefined>(undefined);
  readonly loading = signal(false);
  readonly icon = signal(true);
}

@Component({
  imports: [KuiAvatarGroup, KuiAvatarOverflow],
  template: `
    <kui-avatar-group [avatars]="avatars()" [max]="2">
      <ng-template kuiAvatarOverflow let-count let-hidden="avatars">
        <button type="button">+{{ count }}: {{ names(hidden) }}</button>
      </ng-template>
    </kui-avatar-group>
  `,
})
class OverflowTemplateHost {
  readonly avatars = signal<readonly KuiAvatarItem[]>([
    { name: 'A' },
    { name: 'B' },
    { name: 'C' },
    { name: 'D' },
  ]);

  protected names(avatars: readonly KuiAvatarItem[]): string {
    return avatars.map(({ name }) => name).join(', ');
  }
}

describe('KuiAvatarGroup overflow template', () => {
  it('draws the circle content with the hidden avatars and leaves the name to it', () => {
    const fixture = createFixture(OverflowTemplateHost);
    const circle = fixture.nativeElement.querySelector('.kui-avatar--overflow') as HTMLElement;
    const button = circle.querySelector('button');

    expect(button?.textContent).toBe('+2: C, D');
    expect(circle.textContent?.trim()).toBe('+2: C, D');
    expect(circle.hasAttribute('role')).toBe(false);
    expect(circle.hasAttribute('aria-label')).toBe(false);

    fixture.componentInstance.avatars.update((avatars) => [...avatars, { name: 'E' }]);
    fixture.detectChanges();
    expect(circle.querySelector('button')).toBe(button);
    expect(button?.textContent).toBe('+3: C, D, E');
  });

  it('is not drawn when every avatar is visible', () => {
    const fixture = createFixture(OverflowTemplateHost);
    fixture.componentInstance.avatars.set([{ name: 'A' }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });
});

describe('KuiAvatar projected icon', () => {
  it('replaces the initials and keeps the name', () => {
    const fixture = createFixture(IconHost);
    const avatar = fixture.nativeElement.querySelector('kui-avatar') as HTMLElement;

    expect(avatar.querySelector('.own')?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(avatar.querySelector('.kui-avatar__initials')).toBeNull();
    expect(avatar.getAttribute('role')).toBe('img');
    expect(avatar.getAttribute('aria-label')).toBe('Design team');

    fixture.componentInstance.icon.set(false);
    fixture.detectChanges();
    expect(avatar.querySelector('.kui-avatar__initials')?.textContent).toBe('DT');
  });

  it('waits behind the image and the skeleton and follows a failed image', () => {
    const fixture = createFixture(IconHost);
    const avatar = fixture.nativeElement.querySelector('kui-avatar') as HTMLElement;

    fixture.componentInstance.src.set('/broken.png');
    fixture.detectChanges();
    expect(avatar.querySelector('.own')).toBeNull();

    avatar.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(avatar.querySelector('.own')).not.toBeNull();

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    expect(avatar.querySelector('.own')).toBeNull();
  });
});

describe('KuiAvatar image loading', () => {
  function images(fixture: ComponentFixture<unknown>): HTMLImageElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('img'));
  }

  it('leaves the loading attribute out by default', () => {
    for (const image of images(createFixture(ImageLoadingHost))) {
      expect(image.hasAttribute('loading')).toBe(false);
    }
  });

  it('sets the attribute before the source, for an avatar and for a group', () => {
    const fixture = TestBed.createComponent(ImageLoadingHost);
    fixture.componentInstance.imageLoading.set('lazy');
    fixture.detectChanges();

    expect(images(fixture)).toHaveLength(2);
    for (const image of images(fixture)) {
      const attributes = image.getAttributeNames();
      expect(image.getAttribute('loading')).toBe('lazy');
      expect(attributes.indexOf('loading')).toBeLessThan(attributes.indexOf('src'));
    }
  });
});

describe('KuiAvatar numeric attributes', () => {
  it('coerces and clamps a static palette index', () => {
    const fixture = createFixture(StaticPaletteHost);

    expect(
      fixture.nativeElement.querySelector('kui-avatar')?.getAttribute('data-kui-palette'),
    ).toBe('7');
  });

  it('coerces a static maximum avatar count', () => {
    const fixture = createFixture(StaticMaxHost);

    expect(fixture.nativeElement.querySelectorAll('kui-avatar')).toHaveLength(2);
  });
});

function createFixture<T>(component: new () => T): ComponentFixture<T> {
  TestBed.configureTestingModule({
    imports: [component],
  });

  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();

  return fixture;
}
