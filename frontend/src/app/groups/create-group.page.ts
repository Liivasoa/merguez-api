import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';

import { GroupsApiService } from './groups-api.service';

@Component({
  selector: 'app-create-group',
  templateUrl: './create-group.page.html',
  styleUrl: './create-group.page.scss',
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateGroupPage {
  private readonly groupsApi = inject(GroupsApiService);
  private readonly router = inject(Router);
  private readonly changeDetector = inject(ChangeDetectorRef);

  name = '';
  description = '';
  participantIds = '';
  isSubmitting = false;
  validationMessage: string | null = null;
  errorMessage: string | null = null;

  updateName(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.name = event.target.value;
      this.clearMessages();
    }
  }

  updateDescription(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
      this.description = event.target.value;
      this.clearMessages();
    }
  }

  updateParticipantIds(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.participantIds = event.target.value;
      this.clearMessages();
    }
  }

  submitForm(event: Event): void {
    event.preventDefault();
    if (this.isSubmitting) {
      return;
    }
    this.clearMessages();

    const participantIds = this.participantIds
      .split(',')
      .map((participantId) => participantId.trim())
      .filter(Boolean);
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (participantIds.some((participantId) => !uuidPattern.test(participantId))) {
      this.validationMessage = 'Identifiant UUID valide attendu pour chaque participant.';
      return;
    }

    const otherParticipantIds = participantIds.filter(
      (participantId) => participantId.toLowerCase() !== environment.currentUserId.toLowerCase(),
    );
    if (otherParticipantIds.length === 0) {
      this.validationMessage = 'Ajoutez au moins un autre membre que vous-même.';
      return;
    }

    const name = this.name.trim();
    if (!name) {
      this.validationMessage = 'Le nom du groupe est requis.';
      return;
    }

    const uniqueParticipantIds = new Map(
      otherParticipantIds.map((participantId) => [participantId.toLowerCase(), participantId]),
    );

    this.isSubmitting = true;
    this.groupsApi
      .createGroup({
        creatorId: environment.currentUserId,
        name,
        description: this.description.trim() || null,
        participantIds: [...uniqueParticipantIds.values()],
      })
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          void this.router.navigateByUrl('/home');
        },
        error: () => {
          this.errorMessage = 'Impossible de créer le groupe. Réessayez.';
          this.changeDetector.markForCheck();
        },
      });
  }

  private clearMessages(): void {
    this.validationMessage = null;
    this.errorMessage = null;
  }
}
