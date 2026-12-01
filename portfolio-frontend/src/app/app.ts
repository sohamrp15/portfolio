import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NavbarComponent } from './sections/navbar.component';
import { HeroComponent } from './sections/hero.component';
import { ImpactComponent } from './sections/impact.component';
import { WorkComponent } from './sections/work.component';
import { ApproachComponent } from './sections/approach.component';
import { OpenSourceComponent } from './sections/open-source.component';
import { SkillsComponent } from './sections/skills.component';
import { AboutComponent } from './sections/about.component';
import { ContactComponent } from './sections/contact.component';
import { FooterComponent } from './sections/footer.component';

@Component({
  selector: 'app-root',
  imports: [
    NavbarComponent, HeroComponent, ImpactComponent, WorkComponent, ApproachComponent,
    SkillsComponent, OpenSourceComponent, AboutComponent, ContactComponent, FooterComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-navbar />
    <main id="main">
      <app-hero />
      <app-impact />
      <app-work />
      <app-approach />
      <app-skills />
      @defer (hydrate on viewport) {
        <app-open-source />
      }
      <app-about />
      @defer (hydrate on viewport) {
        <app-contact />
      }
    </main>
    <app-footer />
  `,
})
export class App {}
