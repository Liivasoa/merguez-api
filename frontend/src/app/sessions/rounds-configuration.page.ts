import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

type TimelineSegment = { kind: 'round' | 'rest'; duration: number };

@Component({
  selector: 'app-rounds-configuration',
  templateUrl: './rounds-configuration.page.html',
  styleUrl: './rounds-configuration.page.scss',
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoundsConfigurationPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly groupId = this.route.snapshot.paramMap.get('groupId') ?? '';
  readonly sessionId = this.route.snapshot.paramMap.get('sessionId') ?? '';
  roundCount = 5;
  roundDurationMinutes = 6;
  restDurationSeconds = 60;

  readonly maxRoundCount = 100;
  readonly roundCountChoices = [1, 3, 5, 8, 10];
  readonly roundDurationChoices = [3, 5, 6, 10];
  readonly restDurationChoices = [0, 30, 60, 90, 120];
  private participantIds: string[] = [];

  ngOnInit(): void {
    const queryParams = this.route.snapshot.queryParamMap;
    this.roundCount = Math.min(
      this.maxRoundCount,
      this.readPositiveInteger(queryParams.get('roundCount'), this.roundCount),
    );
    this.roundDurationMinutes = this.readPositiveInteger(
      queryParams.get('roundDurationMinutes'),
      this.roundDurationMinutes,
    );
    this.restDurationSeconds = this.readRestDuration(
      queryParams.get('restDurationSeconds'),
      this.restDurationSeconds,
    );
    this.participantIds = queryParams.getAll('participantIds');
  }

  get sessionsUrl(): string {
    return `/groups/${encodeURIComponent(this.groupId)}/sessions`;
  }

  continue(): void {
    void this.router.navigate(
      ['/groups', this.groupId, 'sessions', this.sessionId, 'participants'],
      {
        queryParams: {
          roundCount: this.roundCount,
          roundDurationMinutes: this.roundDurationMinutes,
          restDurationSeconds: this.restDurationSeconds,
          participantIds: this.participantIds,
        },
      },
    );
  }

  get totalCombatDurationSeconds(): number {
    return this.roundCount * this.roundDurationMinutes * 60;
  }

  get totalRestDurationSeconds(): number {
    return (this.roundCount - 1) * this.restDurationSeconds;
  }

  get totalDurationSeconds(): number {
    return this.totalCombatDurationSeconds + this.totalRestDurationSeconds;
  }

  get timelineSegments(): TimelineSegment[] {
    return Array.from({ length: this.roundCount }, (_, index) => {
      const segments: TimelineSegment[] = [
        { kind: 'round', duration: this.roundDurationMinutes * 60 },
      ];
      if (index < this.roundCount - 1 && this.restDurationSeconds > 0) {
        segments.push({ kind: 'rest', duration: this.restDurationSeconds });
      }
      return segments;
    }).flat();
  }

  increaseRoundCount(): void {
    this.roundCount = Math.min(this.maxRoundCount, this.roundCount + 1);
  }

  decreaseRoundCount(): void {
    this.roundCount = Math.max(1, this.roundCount - 1);
  }

  selectRoundCount(value: number): void {
    this.roundCount = Math.min(this.maxRoundCount, Math.max(1, Math.floor(value)));
  }

  increaseRoundDuration(): void {
    this.roundDurationMinutes += 1;
  }

  decreaseRoundDuration(): void {
    this.roundDurationMinutes = Math.max(1, this.roundDurationMinutes - 1);
  }

  selectRoundDuration(value: number): void {
    this.roundDurationMinutes = Math.max(1, Math.floor(value));
  }

  increaseRestDuration(): void {
    this.restDurationSeconds += 15;
  }

  decreaseRestDuration(): void {
    this.restDurationSeconds = Math.max(0, this.restDurationSeconds - 15);
  }

  selectRestDuration(value: number): void {
    this.restDurationSeconds = Math.max(0, Math.floor(value / 15) * 15);
  }

  formatRestDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (remainingSeconds === 0) {
      return `${minutes} min`;
    }
    return `${minutes} min ${remainingSeconds} s`;
  }

  private readPositiveInteger(value: string | null, fallback: number): number {
    if (value === null) {
      return fallback;
    }
    const parsedValue = Number(value);
    return Number.isInteger(parsedValue) && parsedValue >= 1 ? parsedValue : fallback;
  }

  private readRestDuration(value: string | null, fallback: number): number {
    if (value === null) {
      return fallback;
    }
    const parsedValue = Number(value);
    return Number.isInteger(parsedValue) && parsedValue >= 0
      ? Math.floor(parsedValue / 15) * 15
      : fallback;
  }
}
