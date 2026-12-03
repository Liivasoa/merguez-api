import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonDatetime,
  IonDatetimeButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonModal,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline, saveOutline, timeOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import type { CreateGroupSessionRequest, SessionDay } from '../groups/group-session.model';
import { GroupSessionsApiService } from '../groups/group-sessions-api.service';
import { SessionNotificationsService } from './session-notifications.service';

@Component({
  selector: 'app-create-session',
  templateUrl: './create-session.page.html',
  styleUrl: './create-session.page.scss',
  imports: [
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonDatetime,
    IonDatetimeButton,
    IonHeader,
    IonIcon,
    IonInput,
    IonModal,
    IonTitle,
    IonToolbar,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateSessionPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sessionsApi = inject(GroupSessionsApiService);
  private readonly notifications = inject(SessionNotificationsService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  groupId = '';
  groupName = 'Groupe';
  sessionName = '';
  sessionDay: SessionDay | '' = '';
  startTime = '';
  pickerTime: string | undefined;
  isSaving = false;
  hasError = false;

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
    addIcons({ closeOutline, saveOutline, timeOutline });
  }

  get sessionsUrl(): string {
    const query = new URLSearchParams({ groupName: this.groupName });
    return `/groups/${encodeURIComponent(this.groupId)}/sessions?${query.toString()}`;
  }

  ngOnInit(): void {
    this.groupId = this.route.snapshot.paramMap.get('groupId') ?? '';
    this.groupName = this.route.snapshot.queryParamMap.get('groupName') ?? 'Groupe';
  }

  selectDay(day: SessionDay): void {
    this.sessionDay = day;
    this.hasError = false;
  }

  formatStartTime(time: string): string {
    const [hours = '00', minutes = '00'] = time.split(':');
    return `${hours} h ${minutes}`;
  }

  onStartTimeChange(value: string | string[] | null | undefined): void {
    if (typeof value !== 'string') {
      return;
    }

    const timeMatch = /(?:^|T)(\d{2}):(\d{2})/.exec(value);
    if (!timeMatch) {
      return;
    }

    this.startTime = `${timeMatch[1]}:${timeMatch[2]}`;
    this.pickerTime = this.startTime;
    this.hasError = false;
    this.changeDetector.markForCheck();
  }

  createSession(form: NgForm): void {
    if (!this.sessionDay || !this.startTime || this.isSaving) {
      return;
    }

    const request: CreateGroupSessionRequest = {
      requesterId: environment.currentUserId,
      name: this.sessionName.trim() || null,
      day: this.sessionDay,
      startTime: this.startTime,
    };

    this.isSaving = true;
    this.hasError = false;
    this.sessionsApi
      .createGroupSession(this.groupId, request)
      .pipe(
        finalize(() => {
          this.isSaving = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.resetForm(form);
          this.notifications.notifySessionCreated();
          this.navigateToSessions();
        },
        error: () => {
          this.hasError = true;
          this.changeDetector.markForCheck();
        },
      });
  }

  private resetForm(form: NgForm): void {
    this.sessionName = '';
    this.sessionDay = '';
    this.startTime = '';
    this.pickerTime = undefined;
    this.hasError = false;
    form.resetForm({ sessionName: '' });
    this.changeDetector.markForCheck();
  }

  navigateToSessions(): void {
    void this.router.navigate(['/groups', this.groupId, 'sessions'], {
      queryParams: { groupName: this.groupName },
    });
  }
}
