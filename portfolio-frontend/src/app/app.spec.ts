import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { App } from './app';
import { profile } from './data/profile';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideZonelessChangeDetection(), provideHttpClient()],
    }).compileComponents();
  });

  it('renders the name and headline in the h1', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const h1 = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(h1?.textContent).toContain(profile.name);
    expect(h1?.textContent).toContain('.NET and Angular');
  });

  it('renders every case study and principle from the profile data', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    for (const c of profile.caseStudies) expect(text).toContain(c.title);
    for (const p of profile.principles) expect(text).toContain(p.title);
  });

  it('contains no leftover placeholder content', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const html = (fixture.nativeElement as HTMLElement).innerHTML;
    for (const bad of ['Your Name', 'yourusername', 'yourprofile', 'example.com', 'Company Name', 'BrainerHub', 'WeblineIndia']) {
      expect(html).not.toContain(bad);
    }
  });
});
