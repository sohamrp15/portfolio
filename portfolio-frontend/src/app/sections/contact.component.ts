import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { profile } from '../data/profile';
import { ContactService } from '../shared/contact.service';
import { IconComponent } from '../shared/icon.component';
import { RevealDirective } from '../shared/reveal.directive';

type Status = 'idle' | 'sending' | 'sent' | 'error';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, IconComponent, RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .field {
      width: 100%;
      border-radius: 0.875rem;
      border: 1px solid var(--line-strong);
      background: var(--bg);
      padding: 0.8rem 1rem;
      color: var(--text);
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .field::placeholder { color: var(--faint); }
    .field:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px var(--glow); }
    .field[aria-invalid='true'] { border-color: #f87171; }
  `,
  template: `
    <section id="contact" class="section relative isolate overflow-hidden border-t border-line" aria-labelledby="contact-title">
      <div class="absolute inset-x-0 bottom-0 -z-10 h-[30rem] bg-[radial-gradient(50rem_20rem_at_50%_100%,var(--glow),transparent_70%)]" aria-hidden="true"></div>

      <div class="container-page grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div appReveal>
          <p class="eyebrow">Contact</p>
          <h2 id="contact-title" class="h-section mt-5">Let's build something that lasts.</h2>
          <p class="lede mt-5">
            Hiring for a .NET or Angular role, or need someone to own a tricky backend? Send a note. I read every message.
          </p>

          <ul class="mt-10 space-y-3">
            <li>
              <div class="card flex items-center gap-4 p-4">
                <span class="grid size-11 place-items-center rounded-xl bg-surface-2 text-accent"><app-icon name="mail" /></span>
                <div class="min-w-0">
                  <p class="text-xs text-faint">Email</p>
                  <a [href]="'mailto:' + p.email" class="link-underline block truncate font-medium">{{ p.email }}</a>
                </div>
                <button type="button" (click)="copyEmail()"
                        class="ml-auto grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-ink"
                        [attr.aria-label]="copied() ? 'Email copied' : 'Copy email address'">
                  <app-icon [name]="copied() ? 'check' : 'copy'" [size]="16" />
                </button>
              </div>
            </li>
            <li class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a [href]="p.github" target="_blank" rel="noopener" class="card flex items-center gap-3 p-4 transition-colors hover:border-line-strong">
                <app-icon name="github" /> <span class="font-medium">GitHub</span>
                <app-icon name="arrowUpRight" [size]="15" class="ml-auto text-faint" />
              </a>
              @if (p.linkedin; as li) {
                <a [href]="li" target="_blank" rel="noopener" class="card flex items-center gap-3 p-4 transition-colors hover:border-line-strong">
                  <app-icon name="linkedin" /> <span class="font-medium">LinkedIn</span>
                  <app-icon name="arrowUpRight" [size]="15" class="ml-auto text-faint" />
                </a>
              } @else {
                <a [href]="p.resume" target="_blank" rel="noopener" class="card flex items-center gap-3 p-4 transition-colors hover:border-line-strong">
                  <app-icon name="download" /> <span class="font-medium">Resume</span>
                  <app-icon name="arrowUpRight" [size]="15" class="ml-auto text-faint" />
                </a>
              }
            </li>
            <li class="flex items-center gap-2 px-1 pt-2 text-sm text-muted">
              <app-icon name="mapPin" [size]="16" /> {{ p.location }} · {{ p.timezone }}
            </li>
          </ul>
        </div>

        <div [appReveal]="120">
          @if (status() === 'sent') {
            <div class="card flex h-full flex-col items-center justify-center p-10 text-center" role="status">
              <span class="grid size-14 place-items-center rounded-full bg-ok/15 text-ok"><app-icon name="check" [size]="26" [stroke]="2.5" /></span>
              <p class="mt-6 font-display text-2xl font-semibold tracking-tight">Message sent</p>
              <p class="mt-2 max-w-sm text-muted">{{ feedback() }}</p>
              <button type="button" class="btn btn-ghost mt-8" (click)="reset()">Send another</button>
            </div>
          } @else {
            <form class="card space-y-5 p-6 md:p-8" [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label for="c-name" class="mb-2 block text-sm font-medium">Name</label>
                  <input id="c-name" class="field" formControlName="name" autocomplete="name" placeholder="Your name"
                         [attr.aria-invalid]="invalid('name')" aria-describedby="c-name-err" />
                  @if (invalid('name')) { <p id="c-name-err" class="mt-1.5 text-sm text-red-400">Please enter your name.</p> }
                </div>
                <div>
                  <label for="c-email" class="mb-2 block text-sm font-medium">Email</label>
                  <input id="c-email" type="email" class="field" formControlName="email" autocomplete="email" placeholder="you@company.com"
                         [attr.aria-invalid]="invalid('email')" aria-describedby="c-email-err" />
                  @if (invalid('email')) { <p id="c-email-err" class="mt-1.5 text-sm text-red-400">Please enter a valid email.</p> }
                </div>
              </div>
              <div>
                <label for="c-subject" class="mb-2 block text-sm font-medium">Subject <span class="text-faint">(optional)</span></label>
                <input id="c-subject" class="field" formControlName="subject" placeholder="Senior .NET role at …" />
              </div>
              <div>
                <div class="mb-2 flex items-baseline justify-between">
                  <label for="c-message" class="text-sm font-medium">Message</label>
                  <span class="font-mono text-xs text-faint">{{ form.controls.message.value.length }}/2000</span>
                </div>
                <textarea id="c-message" rows="5" class="field resize-y" formControlName="message" maxlength="2000"
                          placeholder="What are you working on?" [attr.aria-invalid]="invalid('message')" aria-describedby="c-message-err"></textarea>
                @if (invalid('message')) { <p id="c-message-err" class="mt-1.5 text-sm text-red-400">Please write at least 10 characters.</p> }
              </div>

              <!-- Honeypot: hidden from people and assistive tech, irresistible to bots. -->
              <div class="absolute -left-[9999px] h-0 overflow-hidden" aria-hidden="true">
                <label for="c-website">Website</label>
                <input id="c-website" formControlName="website" tabindex="-1" autocomplete="off" />
              </div>

              @if (status() === 'error') {
                <p class="flex items-start gap-2 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm" role="alert">
                  <app-icon name="alert" [size]="16" class="mt-0.5 text-red-400" />
                  <span>{{ feedback() }} <a class="underline" [href]="'mailto:' + p.email">{{ p.email }}</a></span>
                </p>
              }

              <button type="submit" class="btn btn-primary w-full" [disabled]="status() === 'sending'">
                @if (status() === 'sending') {
                  <span class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span> Sending…
                } @else {
                  Send message <app-icon name="arrowRight" [size]="16" />
                }
              </button>
              <p class="text-center text-xs text-faint">
                @if (api.hasApi) { Goes straight to my inbox. No newsletters, ever. } @else { Opens your email app with the message filled in. }
              </p>
            </form>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactComponent {
  protected readonly p = profile;
  protected readonly api = inject(ContactService);
  protected readonly status = signal<Status>('idle');
  protected readonly feedback = signal('');
  protected readonly copied = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    subject: ['', [Validators.maxLength(150)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
    website: [''],
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const io = new IntersectionObserver(([e]) => {
        if (e?.isIntersecting) {
          this.api.warmUp();
          io.disconnect();
        }
      }, { rootMargin: '600px 0px' });
      io.observe(host);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected invalid(name: 'name' | 'email' | 'message'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty) ? true : false;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();

    if (!this.api.hasApi) {
      const subject = encodeURIComponent(value.subject || `Hello from ${value.name}`);
      const body = encodeURIComponent(`${value.message}\n\n${value.name} (${value.email})`);
      window.location.href = `mailto:${this.p.email}?subject=${subject}&body=${body}`;
      return;
    }

    this.status.set('sending');
    this.api.send(value).subscribe({
      next: (msg) => {
        this.feedback.set(msg);
        this.status.set('sent');
        this.form.reset();
      },
      error: (err: Error) => {
        this.feedback.set(err.message);
        this.status.set('error');
      },
    });
  }

  protected reset(): void {
    this.status.set('idle');
  }

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.p.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      window.location.href = `mailto:${this.p.email}`;
    }
  }
}
