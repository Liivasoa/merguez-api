import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { finalize } from 'rxjs';

import type { GroupSession, SessionDay } from '../groups/group-session.model';
import { GroupSessionsApiService } from '../groups/group-sessions-api.service';

@Component({
  selector: 'app-sessions',
  templateUrl: './sessions.page.html',
  styleUrls: ['./sessions.page.scss'],
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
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
}
