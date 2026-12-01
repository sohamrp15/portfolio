import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../data/profile';
import { RevealDirective } from '../shared/reveal.directive';
import { CaseVisualComponent } from './case-visual.component';

@Component({
  selector: 'app-work',
  imports: [RevealDirective, CaseVisualComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="work" class="section" aria-labelledby="work-title">
      <div class="container-page">
        <header class="max-w-3xl" appReveal>
          <p class="eyebrow">Selected work</p>
          <h2 id="work-title" class="h-section mt-5">Three problems, and how I solved them</h2>
          <p class="lede mt-5">
            Each one told as problem, approach, architecture and outcome. These were built for clients,
            so I name the domain rather than the company, and the diagrams are schematics, not screenshots.
          </p>
        </header>

        <div class="mt-20 space-y-28 md:space-y-36">
          @for (c of cases; track c.slug; let i = $index; let odd = $odd) {
            <article class="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16" [attr.aria-labelledby]="'case-' + c.slug">
              <div [class.lg:order-2]="odd" appReveal>
                <div class="flex items-center gap-4 font-mono text-xs text-faint">
                  <span class="text-accent">{{ (i + 1).toString().padStart(2, '0') }}</span>
                  <span class="h-px flex-1 bg-line"></span>
                  <span>{{ c.domain }}</span>
                </div>
                <h3 [id]="'case-' + c.slug" class="mt-6 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-tight tracking-tight text-balance">
                  {{ c.title }}
                </h3>
                <p class="mt-4 text-lg leading-relaxed text-muted text-pretty">{{ c.summary }}</p>

                <div class="mt-8 space-y-6">
                  <div>
                    <h4 class="text-xs font-semibold uppercase tracking-[0.14em] text-faint">The problem</h4>
                    <p class="mt-2 leading-relaxed text-pretty">{{ c.problem }}</p>
                  </div>
                  <div>
                    <h4 class="text-xs font-semibold uppercase tracking-[0.14em] text-faint">My approach</h4>
                    <ul class="mt-3 space-y-2.5">
                      @for (b of c.approach; track $index) {
                        <li class="flex gap-3 leading-relaxed text-muted">
                          <span class="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent"></span>
                          <span>{{ b }}</span>
                        </li>
                      }
                    </ul>
                  </div>
                  <div>
                    <h4 class="text-xs font-semibold uppercase tracking-[0.14em] text-faint">Architecture</h4>
                    <p class="mt-2 font-mono text-[0.8rem] leading-relaxed text-muted">{{ c.architecture }}</p>
                  </div>
                </div>

                <div class="mt-8 flex items-baseline gap-4 rounded-2xl border border-line bg-surface p-5">
                  <span class="font-display text-4xl font-semibold tracking-tight text-accent">{{ c.outcome.value }}</span>
                  <span class="text-sm leading-snug text-muted">{{ c.outcome.label }}</span>
                </div>

                <ul class="mt-6 flex flex-wrap gap-2" aria-label="Tech stack">
                  @for (s of c.stack; track s) { <li class="chip">{{ s }}</li> }
                </ul>
              </div>

              <div class="lg:sticky lg:top-28" [class.lg:order-1]="odd" [appReveal]="120">
                <app-case-visual [kind]="c.visual" [label]="'Schematic of ' + c.title" />
                <p class="mt-3 text-center font-mono text-[0.7rem] text-faint">Illustrative schematic</p>
              </div>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class WorkComponent {
  protected readonly cases = profile.caseStudies;
}
