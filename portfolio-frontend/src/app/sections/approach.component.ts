import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../data/profile';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-approach',
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="approach" class="section border-t border-line bg-elev" aria-labelledby="approach-title">
      <div class="container-page">
        <header class="max-w-3xl" appReveal>
          <p class="eyebrow">How I work</p>
          <h2 id="approach-title" class="h-section mt-5">Four habits behind everything I ship</h2>
          <p class="lede mt-5">Principles are cheap, so each one comes with a time it actually made a difference.</p>
        </header>

        <ol class="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2">
          @for (pr of principles; track pr.title; let i = $index) {
            <li class="card flex flex-col p-7 transition-colors hover:border-line-strong md:p-8" [appReveal]="(i % 2) * 100">
              <span class="font-mono text-sm text-accent">{{ (i + 1).toString().padStart(2, '0') }}</span>
              <h3 class="mt-4 font-display text-2xl font-semibold tracking-tight">{{ pr.title }}</h3>
              <p class="mt-3 leading-relaxed text-muted">{{ pr.body }}</p>
              <p class="mt-6 flex gap-3 border-t border-line pt-5 text-sm leading-relaxed">
                <span class="shrink-0 font-mono text-xs uppercase tracking-[0.14em] text-faint">In practice</span>
                <span>{{ pr.example }}</span>
              </p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class ApproachComponent {
  protected readonly principles = profile.principles;
}
