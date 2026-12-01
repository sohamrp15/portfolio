import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../data/profile';
import { IconComponent } from '../shared/icon.component';
import { RevealDirective } from '../shared/reveal.directive';

@Component({
  selector: 'app-about',
  imports: [IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="section border-t border-line" aria-labelledby="about-title">
      <div class="container-page grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div appReveal>
          <p class="eyebrow">About</p>
          <h2 id="about-title" class="h-section mt-5">Hi, I'm {{ p.shortName }}.</h2>
          <div class="mt-8 space-y-5 text-lg leading-relaxed text-muted">
            @for (para of p.about; track $index) {
              <p class="text-pretty">{{ para }}</p>
            }
          </div>
        </div>

        <aside class="lg:pt-[4.6rem]" [appReveal]="120">
          <div class="card p-7">
            <p class="font-display text-xl font-semibold tracking-tight">Want the full history?</p>
            <p class="mt-2 leading-relaxed text-muted">Roles, dates, every project and education are all in my resume.</p>
            <a [href]="p.resume" target="_blank" rel="noopener" class="btn btn-primary mt-6 w-full">
              Download resume <app-icon name="download" [size]="16" />
            </a>
            <dl class="mt-7 space-y-3 border-t border-line pt-6 text-sm">
              <div class="flex justify-between gap-4"><dt class="text-faint">Based in</dt><dd>{{ p.location }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-faint">Time zone</dt><dd>{{ p.timezone }}</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-faint">Focus</dt><dd class="text-right">{{ p.specialty }}, full stack</dd></div>
              <div class="flex justify-between gap-4"><dt class="text-faint">Status</dt><dd class="text-ok">{{ p.availability }}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  `,
})
export class AboutComponent {
  protected readonly p = profile;
}
