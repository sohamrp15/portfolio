import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/**
 * Counts a number up from 0 the first time it scrolls into view.
 * The final value is server-rendered, so crawlers and no-JS visitors see the real number.
 */
@Directive({ selector: '[appCountUp]' })
export class CountUpDirective {
  readonly target = input.required<number>({ alias: 'appCountUp' });
  readonly duration = input(1400);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const end = this.target();
      let frame = 0;

      const io = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / this.duration());
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = String(Math.round(end * eased));
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        el.textContent = '0';
        frame = requestAnimationFrame(tick);
      }, { threshold: 0.6 });

      io.observe(el);
      destroyRef.onDestroy(() => {
        io.disconnect();
        cancelAnimationFrame(frame);
      });
    });
  }
}
