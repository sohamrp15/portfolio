import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CaseVisual } from '../data/profile';
import { IconComponent } from '../shared/icon.component';

/**
 * Schematic illustrations for each case study. Client work can't be screenshotted,
 * so each one shows the shape of the system instead.
 */
@Component({
  selector: 'app-case-visual',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', role: 'img', '[attr.aria-label]': 'label()' },
  styles: `
    .node { background: var(--surface); border: 1px solid var(--line-strong); border-radius: 0.75rem; }
    .pulse { animation: pulse 1.6s ease-in-out infinite; }
    @keyframes pulse { 50% { opacity: 0.35; } }
    .flow { background: linear-gradient(90deg, transparent, var(--accent), transparent); background-size: 200% 100%; animation: flow 2.2s linear infinite; }
    .flow-v { background: linear-gradient(180deg, transparent, var(--accent), transparent); background-size: 100% 200%; animation: flow-v 2.2s linear infinite; }
    @keyframes flow { from { background-position: 100% 0; } to { background-position: -100% 0; } }
    @keyframes flow-v { from { background-position: 0 100%; } to { background-position: 0 -100%; } }
  `,
  template: `
    <div aria-hidden="true" class="relative overflow-hidden rounded-2xl border border-line bg-surface-2/50 p-5 sm:p-7 font-mono text-[0.72rem] sm:text-xs">
      @switch (kind()) {
        @case ('taxonomy') {
          <div class="mb-4 flex items-center justify-between text-faint">
            <span>taxonomy / balance-sheet.xbrl</span>
            <span class="rounded bg-ok/15 px-2 py-0.5 text-ok">validated</span>
          </div>
          <ul class="space-y-1.5">
            @for (row of taxonomy; track row.label) {
              <li class="flex items-center gap-2" [style.padding-left.rem]="row.depth * 1.1">
                <span class="text-faint">{{ row.depth ? '└' : '▾' }}</span>
                <span [class]="row.depth === 0 ? 'text-ink font-semibold' : 'text-muted'">{{ row.label }}</span>
                <span class="ml-auto text-faint">{{ row.weight }}</span>
                @if (row.check) {
                  <span class="text-ok"><app-icon name="check" [size]="14" [stroke]="2.5" /></span>
                }
              </li>
            }
          </ul>
          <div class="mt-5 grid grid-cols-3 gap-2 text-center">
            @for (c of checks; track c) {
              <div class="node px-2 py-2"><span class="text-ok">✓</span> <span class="text-muted">{{ c }}</span></div>
            }
          </div>
        }

        @case ('workflow') {
          <div class="mb-4 flex items-center justify-between text-faint">
            <span>workflow run</span>
            <span class="flex items-center gap-1.5 text-accent"><span class="pulse size-1.5 rounded-full bg-accent"></span>running</span>
          </div>
          <div class="flex flex-col gap-0">
            @for (n of workflow; track n.label; let last = $last) {
              <div class="node flex items-center gap-3 px-3 py-2.5">
                <span class="grid size-6 place-items-center rounded-md text-[0.65rem]"
                      [class]="n.state === 'done' ? 'bg-ok/15 text-ok' : n.state === 'run' ? 'bg-accent/15 text-accent' : 'bg-surface-2 text-faint'">
                  {{ n.icon }}
                </span>
                <span class="text-ink">{{ n.label }}</span>
                <span class="ml-auto text-faint">{{ n.meta }}</span>
                @if (n.state === 'run') { <span class="pulse size-1.5 rounded-full bg-accent"></span> }
              </div>
              @if (!last) { <div class="flow-v ml-6 h-4 w-px"></div> }
            }
          </div>
        }

        @case ('microservices') {
          <div class="mx-auto flex max-w-xs flex-col items-center">
            <div class="node w-full px-3 py-2 text-center text-ink">Angular client</div>
            <div class="flow-v h-5 w-px"></div>
            <div class="node w-full px-3 py-2 text-center text-ink">API gateway · auth</div>
            <div class="flow-v h-5 w-px"></div>
          </div>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
            @for (s of services; track s) {
              <div class="node px-2 py-3 text-center">
                <div class="text-ink">{{ s }}</div>
                <div class="mt-1 text-[0.65rem] text-faint">.NET svc</div>
              </div>
            }
          </div>
          <div class="mx-auto mt-0 flex max-w-xs flex-col items-center">
            <div class="flow-v h-5 w-px"></div>
            <div class="node w-full px-3 py-2 text-center text-muted">SQL Server · per-service schemas</div>
          </div>
          <div class="mt-4 flex justify-center gap-2 text-faint">
            <span class="rounded border border-line px-2 py-0.5">dev</span>→
            <span class="rounded border border-line px-2 py-0.5">staging</span>→
            <span class="rounded border border-line px-2 py-0.5 text-ok">prod</span>
          </div>
        }

      }
    </div>
  `,
})
export class CaseVisualComponent {
  readonly kind = input.required<CaseVisual>();
  readonly label = input('');

  protected readonly taxonomy = [
    { label: 'Balance sheet', weight: '124 items', depth: 0, check: true },
    { label: 'Assets', weight: '+1', depth: 1, check: true },
    { label: 'Fixed assets', weight: '+1', depth: 2, check: false },
    { label: 'Current assets', weight: '+1', depth: 2, check: false },
    { label: 'Equity & liabilities', weight: '+1', depth: 1, check: true },
    { label: 'Equity', weight: '+1', depth: 2, check: false },
    { label: 'Liabilities', weight: '+1', depth: 2, check: false },
  ];
  protected readonly checks = ['Σ sums', 'cross-stmt', 'prior year'];

  protected readonly workflow = [
    { icon: '⚡', label: 'DevOps webhook', meta: 'trigger', state: 'done' },
    { icon: 'AI', label: 'Agent · analyse', meta: 'done', state: 'done' },
    { icon: '⑂', label: 'Branch · if risky', meta: 'true', state: 'done' },
    { icon: 'AI', label: 'Agent · draft fix', meta: 'retry 1/3', state: 'run' },
    { icon: '✉', label: 'Notify team', meta: 'queued', state: 'wait' },
  ];

  protected readonly services = ['Contacts', 'Deals', 'Activities', 'Notify'];
}
