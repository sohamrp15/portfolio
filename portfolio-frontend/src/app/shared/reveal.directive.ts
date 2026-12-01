import { Directive, ElementRef, afterNextRender, inject, input, DestroyRef } from '@angular/core';

/**
 * Fades an element in when it scrolls into view.
 * Server-rendered HTML stays fully visible; the effect only applies once JS runs (see `.js [data-reveal]`).
 */
@Directive({
  selector: '[appReveal]',
  host: { 'data-reveal': '', '[style.--reveal-delay]': 'delay() + "ms"' },
})
export class RevealDirective {
  readonly delay = input(0, { alias: 'appReveal', transform: (v: number | string | '') => Number(v) || 0 });

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (!('IntersectionObserver' in window)) {
        el.classList.add('is-visible');
        return;
      }
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              el.classList.add('is-visible');
              io.disconnect();
            }
          }
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
      );
      io.observe(el);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }
}
