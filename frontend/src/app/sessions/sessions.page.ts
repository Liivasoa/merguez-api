import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import type { CreateGroupSessionRequest, GroupSession, SessionDay } from '../groups/group-session.model';
import { GroupSessionsApiService } from '../groups/group-sessions-api.service';

@Component({
  selector: 'app-sessions',
  templateUrl: './sessions.page.html',
  styleUrls: ['./sessions.page.scss'],
  imports: [
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTitle,
    IonToolbar,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly sessionsApi = inject(GroupSessionsApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  groupId = '';
  groupName = 'Groupe';
  sessions: GroupSession[] = [];
  isLoading = true;
  hasError = false;
  isCreateFormVisible = false;
  isSavingSession = false;
  hasCreateError = false;
  newSessionName = '';
  newSessionDay: SessionDay | '' = '';
  newSessionStartTime = '';
  readonly sessionDays: { value: SessionDay; label: string }[] = [
    { value: 'MONDAY', label: 'Lundi' },
    { value: 'TUESDAY', label: 'Mardi' },
    { value: 'WEDNESDAY', label: 'Mercredi' },
    { value: 'THURSDAY', label: 'Jeudi' },
    { value: 'FRIDAY', label: 'Vendredi' },
    { value: 'SATURDAY', label: 'Samedi' },
    { value: 'SUNDAY', label: 'Dimanche' },
  ];

  constructor() {
    addIcons({ addOutline });
  }

  ngOnInit(): void {
    this.groupId = this.route.snapshot.paramMap.get('groupId') ?? '';
    this.groupName = this.route.snapshot.queryParamMap.get('groupName') ?? 'Groupe';
    this.loadSessions();
  }

  loadSessions(): void {
    this.isLoading = true;
    this.hasError = false;

    this.sessionsApi
      .listGroupSessions(this.groupId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: (sessions) => {
          this.sessions = sessions;
          this.changeDetector.markForCheck();
        },
        error: () => {
          this.hasError = true;
          this.changeDetector.markForCheck();
        },
      });
  }

  dayAbbreviation(day: SessionDay): string {
    const abbreviations: Record<SessionDay, string> = {
      MONDAY: 'Lun',
      TUESDAY: 'Mar',
      WEDNESDAY: 'Mer',
      THURSDAY: 'Jeu',
      FRIDAY: 'Ven',
      SATURDAY: 'Sam',
      SUNDAY: 'Dim',
    };

    return abbreviations[day];
  }

  dayLabel(day: SessionDay): string {
    const labels: Record<SessionDay, string> = {
      MONDAY: 'lundi',
      TUESDAY: 'mardi',
      WEDNESDAY: 'mercredi',
      THURSDAY: 'jeudi',
      FRIDAY: 'vendredi',
      SATURDAY: 'samedi',
      SUNDAY: 'dimanche',
    };

    return labels[day];
  }

  formatStartTime(startTime: string): string {
    return startTime.slice(0, 5);
  }

  createSession(): void {
    if (!this.newSessionDay || !this.newSessionStartTime || this.isSavingSession) {
      return;
    }

    const request: CreateGroupSessionRequest = {
      requesterId: environment.currentUserId,
      name: this.newSessionName.trim() || null,
      day: this.newSessionDay,
      startTime: this.newSessionStartTime,
    };

    this.isSavingSession = true;
    this.hasCreateError = false;

    this.sessionsApi
      .createGroupSession(this.groupId, request)
      .pipe(
        finalize(() => {
          this.isSavingSession = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.isCreateFormVisible = false;
          this.newSessionName = '';
          this.newSessionDay = '';
          this.newSessionStartTime = '';
          this.loadSessions();
        },
        error: () => {
          this.hasCreateError = true;
          this.changeDetector.markForCheck();
        },
      });
  }
}
