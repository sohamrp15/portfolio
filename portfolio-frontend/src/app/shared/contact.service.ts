import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError, timeout } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;
  private warmed = false;

  /** True when an API is configured; otherwise the form falls back to mailto. */
  get hasApi(): boolean {
    return !!this.base;
  }

  /**
   * Free hosting tiers put the API to sleep when idle. Pinging it when the visitor
   * scrolls toward the form means it is awake by the time they press Send.
   */
  warmUp(): void {
    if (!this.base || this.warmed) return;
    this.warmed = true;
    this.http.get(`${this.base}/health`, { responseType: 'text' }).pipe(catchError(() => of(null))).subscribe();
  }

  send(payload: ContactPayload): Observable<string> {
    return this.http.post<{ success: boolean; message: string }>(`${this.base}/api/contact`, payload).pipe(
      timeout(45_000),
      map((r) => r.message),
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 429) {
          return throwError(() => new Error('You have sent several messages already. Please try again in a few minutes.'));
        }
        return throwError(() => new Error('The message could not be sent. Please email me directly instead.'));
      }),
    );
  }
}
