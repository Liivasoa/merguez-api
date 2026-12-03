import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SessionNotificationsService {
  private readonly successMessageState = signal<string | null>(null);
  readonly successMessage = this.successMessageState.asReadonly();

  notifySessionCreated(): void {
    this.successMessageState.set('La séance a été ajoutée avec succès.');
  }

  dismiss(): void {
    this.successMessageState.set(null);
  }
}
