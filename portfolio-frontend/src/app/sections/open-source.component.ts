import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { Repo, profile } from '../data/profile';
import { IconComponent } from '../shared/icon.component';
import { RevealDirective } from '../shared/reveal.directive';

interface GitHubRepo {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  fork: boolean;
  archived: boolean;
  stargazers_count: number;
  pushed_at: string;
}

interface RepoView extends Repo {
  stars?: number;
  updated?: string;
}

/**
 * Public GitHub work. The curated list in profile.ts is prerendered (so it is always there for
 * crawlers and if GitHub is unreachable); in the browser it is refreshed from the GitHub API.
 */
@Component({
  selector: 'app-open-source',
  imports: [IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="open-source" class="section border-t border-line bg-elev" aria-labelledby="oss-title">
      <div class="container-page">
        <header class="flex flex-col justify-between gap-6 md:flex-row md:items-end" appReveal>
          <div class="max-w-2xl">
            <p class="eyebrow">Open source</p>
            <h2 id="oss-title" class="h-section mt-5">Things I build in the open</h2>
          </div>
          <a [href]="github" target="_blank" rel="noopener"
             class="inline-flex items-center gap-2 text-sm font-medium text-accent link-underline">
            <app-icon name="github" [size]="16" /> github.com/{{ user }}
          </a>
        </header>

        <ul class="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
          @for (r of repos(); track r.name; let i = $index) {
            <li [appReveal]="(i % 2) * 100">
              <a [href]="r.url" target="_blank" rel="noopener"
                 class="card group flex h-full flex-col p-6 transition-colors hover:border-line-strong md:p-7">
                <div class="flex items-center gap-3">
                  <app-icon name="github" class="text-faint" />
                  <h3 class="font-mono text-base font-semibold">{{ r.name }}</h3>
                  <app-icon name="arrowUpRight" [size]="16"
                            class="ml-auto text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                </div>
                <p class="mt-4 flex-1 leading-relaxed text-muted">{{ r.description }}</p>
                <div class="mt-6 flex items-center gap-4 font-mono text-xs text-faint">
                  @if (r.language) {
                    <span class="flex items-center gap-1.5"><span class="size-2 rounded-full bg-accent-2"></span>{{ r.language }}</span>
                  }
                  @if (r.stars) { <span>★ {{ r.stars }}</span> }
                  @if (r.updated) { <span>Updated {{ r.updated }}</span> }
                </div>
              </a>
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class OpenSourceComponent {
  protected readonly user = profile.githubUser;
  protected readonly github = profile.github;
  protected readonly repos = signal<RepoView[]>([...profile.repos]);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      // Only call GitHub when the visitor gets close to this section.
      const io = new IntersectionObserver(([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        void this.refresh();
      }, { rootMargin: '400px 0px' });
      io.observe(host);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  private async refresh(): Promise<void> {
    try {
      const res = await fetch(`https://api.github.com/users/${this.user}/repos?sort=pushed&per_page=12`, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) return;
      const live = (await res.json()) as GitHubRepo[];
      const byName = new Map(live.filter((r) => !r.fork && !r.archived).map((r) => [r.name.toLowerCase(), r]));
      const curated = profile.repos.map((c) => c.name.toLowerCase());

      const merged: RepoView[] = profile.repos
        .filter((c) => byName.has(c.name.toLowerCase()))
        .map((c) => this.toView(byName.get(c.name.toLowerCase())!, c.description));
      for (const r of byName.values()) {
        if (!curated.includes(r.name.toLowerCase()) && r.description && r.name.toLowerCase() !== this.user.toLowerCase()) {
          merged.push(this.toView(r, r.description));
        }
      }
      if (merged.length) this.repos.set(merged.slice(0, 6));
    } catch {
      /* offline or rate-limited: keep the prerendered list */
    }
  }

  private toView(r: GitHubRepo, description: string): RepoView {
    return {
      name: r.name,
      description,
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      updated: new Date(r.pushed_at).toLocaleDateString('en', { month: 'short', year: 'numeric' }),
    };
  }
}
