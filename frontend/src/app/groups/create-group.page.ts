import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline, peopleOutline, personAddOutline, personRemoveOutline, saveOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';

import { GroupNotificationsService } from './group-notifications.service';
import { GroupsApiService } from './groups-api.service';

@Component({
  selector: 'app-create-group',
  templateUrl: './create-group.page.html',
  styleUrl: './create-group.page.scss',
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonTitle,
    IonToolbar,
    ReactiveFormsModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateGroupPage {
  private readonly groupsApi = inject(GroupsApiService);
  private readonly notifications = inject(GroupNotificationsService);
  private readonly router = inject(Router);
  private readonly changeDetector = inject(ChangeDetectorRef);

  name = '';
  description = '';
  participantIds: string[] = [];
  participantInput = new FormControl('', { nonNullable: true });
  isSubmitting = false;
  validationMessage: string | null = null;
  errorMessage: string | null = null;

  get canSubmit(): boolean {
    return this.name.trim().length > 0 && this.participantIds.length > 0;
  }

  get canAddParticipant(): boolean {
    return !this.isSubmitting && this.participantInput.value.trim().length > 0;
  }

  constructor() {
    addIcons({ closeOutline, peopleOutline, personAddOutline, personRemoveOutline, saveOutline });
  }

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

  updateParticipantId(): void {
    this.clearMessages();
  }

  addParticipantFromKeyboard(event: Event): void {
    event.preventDefault();
    this.addParticipant();
  }

  addParticipant(): void {
    this.clearMessages();
    const participantId = this.participantInput.value.trim();
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(participantId)) {
      this.validationMessage = 'Identifiant UUID valide attendu pour ce participant.';
      return;
    }
    if (participantId.toLowerCase() === environment.currentUserId.toLowerCase()) {
      this.validationMessage = 'Vous ne pouvez pas vous ajouter comme participant.';
      return;
    }
    if (this.participantIds.some((addedId) => addedId.toLowerCase() === participantId.toLowerCase())) {
      this.validationMessage = 'Ce participant est déjà ajouté.';
      return;
    }

    this.participantIds = [...this.participantIds, participantId];
    this.participantInput.reset('');
    this.changeDetector.markForCheck();
  }

  removeParticipant(index: number): void {
    if (index >= 0 && index < this.participantIds.length) {
      this.participantIds = this.participantIds.filter((_, participantIndex) => participantIndex !== index);
      this.clearMessages();
    }
  }

  cancel(): void {
    if (!this.isSubmitting) {
      void this.router.navigateByUrl('/home');
    }
  }

  submitForm(event: Event): void {
    event.preventDefault();
    if (this.isSubmitting) {
      return;
    }
    this.clearMessages();

    const participantIds = this.participantIds.map((participantId) => participantId.trim());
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
        next: (createdGroup) => {
          this.name = '';
          this.description = '';
          this.participantIds = [];
          this.participantInput.reset('');
          this.changeDetector.markForCheck();
          this.notifications.notifyGroupCreated(createdGroup.name);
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
