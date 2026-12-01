import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../data/profile';
import { CountUpDirective } from '../shared/count-up.directive';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-impact',
  imports: [CountUpDirective, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="impact" aria-labelledby="impact-title" class="border-y border-line bg-elev">
      <h2 id="impact-title" class="sr-only">Impact in numbers</h2>
      <div class="container-page"><div class="grid grid-cols-2 gap-px bg-line lg:grid-cols-4">
        @for (m of metrics; track m.label; let i = $index) {
          <div [appReveal]="i * 90" class="bg-elev px-4 py-10 sm:px-6 md:py-14">
            <p class="font-display text-[clamp(2.4rem,5vw,3.6rem)] font-semibold leading-none tracking-tight">
              <span [appCountUp]="m.value">{{ m.value }}</span><span class="text-accent">{{ m.suffix }}</span>
            </p>
            <p class="mt-3 font-medium">{{ m.label }}</p>
            <p class="mt-1 text-sm leading-relaxed text-muted">{{ m.context }}</p>
          </div>
        }
      </div></div>
    </section>
  `,
})
export class ImpactComponent {
  protected readonly metrics = profile.metrics;
}
