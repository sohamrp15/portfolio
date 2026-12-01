import { ChangeDetectionStrategy, Component } from '@angular/core';
import { experienceYears, profile } from '../data/profile';
import { IconComponent } from '../shared/icon.component';

interface Token {
  t: string;
  c?: 'key' | 'str' | 'num' | 'punct' | 'muted';
}

@Component({
  selector: 'app-hero',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .bg-grid {
      background-image:
        linear-gradient(to right, var(--line) 1px, transparent 1px),
        linear-gradient(to bottom, var(--line) 1px, transparent 1px);
      background-size: 56px 56px;
      mask-image: radial-gradient(ellipse 70% 60% at 50% 30%, #000 30%, transparent 75%);
    }
    .glow {
      background:
        radial-gradient(40rem 26rem at 70% 20%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%),
        radial-gradient(30rem 22rem at 15% 70%, color-mix(in srgb, var(--accent-2) 14%, transparent), transparent 70%);
      animation: drift 18s ease-in-out infinite alternate;
    }
    @keyframes drift {
      to { transform: translate3d(-3%, 2%, 0) scale(1.05); }
    }
    .line {
      opacity: 0;
      animation: type-in 0.35s ease forwards;
      animation-delay: calc(var(--i) * 85ms + 500ms);
    }
    @keyframes type-in {
      from { opacity: 0; transform: translateX(-4px); }
      to { opacity: 1; transform: none; }
    }
    .caret {
      animation: blink 1.1s steps(1) infinite;
    }
    @keyframes blink { 50% { opacity: 0; } }
    .k { color: var(--accent); }
    .s { color: var(--accent-2); }
    .n { color: #f5a97f; }
    :host-context(.light) .n { color: #c2410c; }
    .p { color: var(--faint); }
    .enter {
      animation: enter 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
      animation-delay: var(--d, 0ms);
    }
    @keyframes enter {
      from { opacity: 0; transform: translateY(18px); }
      to { opacity: 1; transform: none; }
    }
  `,
  template: `
    <section id="top" class="relative isolate overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <div class="bg-grid absolute inset-0 -z-10" aria-hidden="true"></div>
      <div class="glow absolute inset-0 -z-10" aria-hidden="true"></div>

      <div class="container-page grid items-center gap-14 grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div>
          <p class="enter inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1.5 text-xs font-medium text-muted backdrop-blur">
            <span class="relative flex size-2">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-60"></span>
              <span class="relative inline-flex size-2 rounded-full bg-ok"></span>
            </span>
            {{ p.availability }}
          </p>

          <h1 class="mt-7">
            <span class="enter block font-mono text-sm tracking-wide text-muted" style="--d:80ms">
              {{ p.name }} · {{ p.role }}, {{ p.specialty }}
            </span>
            <span class="mt-4 block font-display text-[clamp(2.4rem,6vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-balance"
                 >
              I build fast, reliable <span class="text-gradient">.NET and Angular</span> products that scale.
            </span>
          </h1>

          <p class="enter lede mt-6" style="--d:260ms">{{ p.intro }}</p>

          <div class="enter mt-9 flex flex-wrap gap-3" style="--d:340ms">
            <a href="#work" class="btn btn-primary">See my work <app-icon name="arrowRight" [size]="16" /></a>
            <a [href]="p.resume" target="_blank" rel="noopener" class="btn btn-ghost">
              Download resume <app-icon name="download" [size]="16" />
            </a>
          </div>

          <dl class="enter mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted" style="--d:420ms">
            <div class="flex items-center gap-2"><app-icon name="mapPin" [size]="16" /><dt class="sr-only">Location</dt><dd>{{ p.location }}</dd></div>
                        <div class="flex items-center gap-2"><app-icon name="sparkle" [size]="16" /><dt class="sr-only">Focus</dt><dd>APIs, data models and Angular front ends</dd></div>
          </dl>
        </div>

        <!-- A tiny "API response" — on-brand for someone who builds APIs for a living. -->
        <div class="enter relative" style="--d:300ms">
          <div class="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-accent/20 via-transparent to-accent-2/15 blur-2xl" aria-hidden="true"></div>
          <figure class="card overflow-hidden shadow-2xl shadow-black/20" aria-label="A sample API response describing Soham">
            <div class="flex items-center gap-2 border-b border-line bg-surface-2/60 px-4 py-3">
              <span class="size-2.5 rounded-full bg-[#ff5f57]"></span>
              <span class="size-2.5 rounded-full bg-[#febc2e]"></span>
              <span class="size-2.5 rounded-full bg-[#28c840]"></span>
              <span class="ml-3 font-mono text-xs text-faint">GET /api/soham</span>
              <span class="ml-auto rounded-md bg-ok/15 px-2 py-0.5 font-mono text-[0.7rem] font-medium text-ok">200 OK</span>
            </div>
            <pre class="overflow-x-auto p-5 font-mono text-[0.8rem] leading-[1.75] sm:text-[0.85rem]"><code>@for (line of lines; track $index) {<span class="line block" [style.--i]="$index">@for (tok of line; track $index) {<span [class]="cls(tok)">{{ tok.t }}</span>}</span>}<span class="caret inline-block h-4 w-2 translate-y-0.5 bg-accent" aria-hidden="true"></span></code></pre>
          </figure>
        </div>
      </div>

      <a href="#impact" class="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs text-faint transition-colors hover:text-ink md:flex">
        Scroll <app-icon name="arrowDown" [size]="14" />
      </a>
    </section>
  `,
})
export class HeroComponent {
  protected readonly p = profile;

  protected readonly lines: Token[][] = [
    [{ t: '{', c: 'punct' }],
    ...this.entries([
      ['name', `"${profile.name}"`],
      ['role', '"Full-stack engineer"'],
      ['based', `"${profile.location}"`],
      ['experience', `"${experienceYears}+ years"`],
      ['stack', '[".NET", "Angular", "Azure", "SQL"]'],
      ['builds', '["APIs", "rule engines", "AI workflows"]'],
      ['openToWork', 'true', true],
    ]),
    [{ t: '}', c: 'punct' }],
  ];

  private entries(rows: [string, string, boolean?][]): Token[][] {
    return rows.map(([k, v, isNum], i) => [
      { t: '  ' },
      { t: `"${k}"`, c: 'key' },
      { t: ': ', c: 'punct' },
      { t: v, c: isNum ? 'num' : 'str' },
      { t: i < rows.length - 1 ? ',' : '', c: 'punct' },
    ]);
  }

  protected cls(tok: Token): string {
    switch (tok.c) {
      case 'key': return 'k';
      case 'str': return 's';
      case 'num': return 'n';
      case 'punct': return 'p';
      default: return '';
    }
  }
}
