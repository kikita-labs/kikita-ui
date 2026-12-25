import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { KuiCarousel, KuiCarouselSlide } from './components/carousel';
import { KuiPagination } from './components/pagination';

@Component({
  imports: [KuiCarousel, KuiCarouselSlide, KuiPagination],
  template: `
    <form>
      <kui-pagination [totalPages]="10" showFirstLast />
      <kui-carousel ariaLabel="Photos" [autoplay]="true">
        <div kuiCarouselSlide>1</div>
        <div kuiCarouselSlide>2</div>
      </kui-carousel>
    </form>
  `,
})
class FormHost {}

describe('internal buttons', () => {
  it('do not submit the surrounding form', () => {
    TestBed.configureTestingModule({ imports: [FormHost] });
    const fixture = TestBed.createComponent(FormHost);
    fixture.detectChanges();
    const buttons = Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button'));

    expect(buttons.length).toBeGreaterThan(8);
    expect(buttons.filter((button) => button.type !== 'button')).toEqual([]);
  });
});
