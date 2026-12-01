import { ChangeDetectionStrategy, Component } from '@angular/core';
import { profile } from '../data/profile';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-footer',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-line">
      <div class="container-page flex flex-col items-start justify-between gap-6 py-10 text-sm text-muted md:flex-row md:items-center">
        <p>© {{ year }} {{ p.name }}. Built with Angular, Tailwind and ASP.NET Core.</p>
        <div class="flex items-center gap-1">
          <a [href]="p.github" target="_blank" rel="noopener" aria-label="GitHub"
             class="grid size-10 place-items-center rounded-full transition-colors hover:bg-surface-2 hover:text-ink"><app-icon name="github" /></a>
          @if (p.linkedin; as li) {
            <a [href]="li" target="_blank" rel="noopener" aria-label="LinkedIn"
               class="grid size-10 place-items-center rounded-full transition-colors hover:bg-surface-2 hover:text-ink"><app-icon name="linkedin" /></a>
          }
          <a [href]="'mailto:' + p.email" aria-label="Email"
             class="grid size-10 place-items-center rounded-full transition-colors hover:bg-surface-2 hover:text-ink"><app-icon name="mail" /></a>
          <a href="#top" class="ml-3 inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-2 transition-colors hover:border-line-strong hover:text-ink">
            Back to top <app-icon name="arrowRight" [size]="14" class="-rotate-90" />
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly p = profile;
  protected readonly year = new Date().getFullYear();
}
