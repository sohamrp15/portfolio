import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../data/profile';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-skills',
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section" aria-labelledby="skills-title">
      <div class="container-page">
        <header class="flex flex-col justify-between gap-6 md:flex-row md:items-end" appReveal>
          <div class="max-w-2xl">
            <p class="eyebrow">Strengths</p>
            <h2 id="skills-title" class="h-section mt-5">What I bring to a team</h2>
          </div>
          <p class="max-w-sm text-muted">Not a logo wall: what I'm good at, what it looks like in practice, and the tools I use for it.</p>
        </header>

        <div class="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          @for (s of strengths; track s.name; let i = $index) {
            <div class="flex flex-col bg-bg p-7 md:p-8" [appReveal]="(i % 3) * 80">
              <h3 class="font-display text-xl font-semibold tracking-tight">{{ s.name }}</h3>
              <p class="mt-3 flex-1 leading-relaxed text-muted">{{ s.proof }}</p>
              <ul class="mt-6 flex flex-wrap gap-2" aria-label="Tools">
                @for (t of s.tools; track t) { <li class="chip">{{ t }}</li> }
              </ul>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class SkillsComponent {
  protected readonly strengths = profile.strengths;
}
