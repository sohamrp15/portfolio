import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { profile } from '../data/profile';
import { IconComponent } from '../shared/icon.component';
import { ThemeService } from '../shared/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300"
      [class]="scrolled() ? 'border-b border-line bg-bg/75 backdrop-blur-xl' : 'border-b border-transparent'"
    >
      <nav class="container-page flex h-16 items-center justify-between" aria-label="Primary">
        <a href="#top" class="group flex items-center gap-2.5 font-display text-[0.95rem] font-semibold tracking-tight">
          <span class="grid size-8 place-items-center rounded-lg bg-ink text-bg text-xs font-bold transition-transform group-hover:-rotate-6">
            {{ p.initials }}
          </span>
          <span class="hidden sm:inline">{{ p.name }}</span>
        </a>

        <ul class="hidden items-center gap-1 lg:flex">
          @for (l of links; track l.id) {
            <li>
              <a [href]="'#' + l.id"
                 class="relative rounded-full px-3.5 py-2 text-sm transition-colors"
                 [class]="active() === l.id ? 'text-ink' : 'text-muted hover:text-ink'"
                 [attr.aria-current]="active() === l.id ? 'true' : null">
                @if (active() === l.id) {
                  <span class="absolute inset-0 -z-10 rounded-full bg-surface-2"></span>
                }
                {{ l.label }}
              </a>
            </li>
          }
        </ul>

        <div class="flex items-center gap-2">
          <button type="button" (click)="theme.toggle()"
                  class="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                  [attr.aria-label]="theme.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'">
            <app-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'" />
          </button>
          <a [href]="p.resume" target="_blank" rel="noopener"
             class="hidden h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium transition-colors hover:border-accent sm:inline-flex">
            Resume <app-icon name="download" [size]="15" />
          </a>
          <button type="button" class="grid size-10 place-items-center rounded-full lg:hidden hover:bg-surface-2"
                  (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="mobile-menu"
                  [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'">
            <app-icon [name]="menuOpen() ? 'close' : 'menu'" />
          </button>
        </div>
      </nav>

      <!-- reading progress -->
      <div class="absolute bottom-[-1px] left-0 h-px bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-150"
           [style.width.%]="progress()" aria-hidden="true"></div>

      @if (menuOpen()) {
        <div id="mobile-menu" class="border-t border-line bg-bg/95 backdrop-blur-xl lg:hidden">
          <ul class="container-page flex flex-col py-4">
            @for (l of links; track l.id) {
              <li>
                <a [href]="'#' + l.id" (click)="menuOpen.set(false)"
                   class="block py-3 font-display text-2xl font-medium tracking-tight">{{ l.label }}</a>
              </li>
            }
            <li class="pt-3">
              <a [href]="p.resume" target="_blank" rel="noopener" class="btn btn-ghost w-full">
                Download resume <app-icon name="download" [size]="16" />
              </a>
            </li>
          </ul>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  protected readonly p = profile;
  protected readonly theme = inject(ThemeService);
  protected readonly links = [
    { id: 'work', label: 'Work' },
    { id: 'approach', label: 'How I work' },
    { id: 'skills', label: 'Strengths' },
    { id: 'open-source', label: 'Open source' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ];

  protected readonly scrolled = signal(false);
  protected readonly progress = signal(0);
  protected readonly active = signal<string | null>(null);
  protected readonly menuOpen = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      let ticking = false;
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          this.scrolled.set(window.scrollY > 12);
          this.progress.set(max > 0 ? (window.scrollY / max) * 100 : 0);
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();

      // Highlight the section that occupies the middle of the viewport.
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) this.active.set(e.target.id);
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      for (const l of this.links) {
        const el = document.getElementById(l.id);
        if (el) io.observe(el);
      }
      const hero = document.getElementById('top');
      if (hero) io.observe(hero);

      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        io.disconnect();
      });
    });
  }
}
