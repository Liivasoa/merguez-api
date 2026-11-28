import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GroupNotificationsService {
  private readonly successMessageState = signal<string | null>(null);
  readonly successMessage = this.successMessageState.asReadonly();

  notifyGroupCreated(groupName: string): void {
    this.successMessageState.set(`Le groupe « ${groupName} » a été créé avec succès.`);
  }

  dismiss(): void {
    this.successMessageState.set(null);
  }
}
