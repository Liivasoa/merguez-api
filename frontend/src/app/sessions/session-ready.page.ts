import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-session-ready',
  templateUrl: './session-ready.page.html',
  styleUrl: './session-ready.page.scss',
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionReadyPage implements OnInit {
  private readonly route = inject(ActivatedRoute);

  readonly groupId = this.route.snapshot.paramMap.get('groupId') ?? '';
  readonly sessionId = this.route.snapshot.paramMap.get('sessionId') ?? '';
  roundCount = 5;
  roundDurationMinutes = 6;
  restDurationSeconds = 60;

  ngOnInit(): void {
    const queryParams = this.route.snapshot.queryParamMap;
    this.roundCount = this.readInteger(queryParams.get('roundCount'), 1, this.roundCount);
    this.roundDurationMinutes = this.readInteger(
      queryParams.get('roundDurationMinutes'),
      1,
      this.roundDurationMinutes,
    );
    this.restDurationSeconds = this.readInteger(
      queryParams.get('restDurationSeconds'),
      0,
      this.restDurationSeconds,
    );
  }

  get configurationUrl(): string {
    const query = new URLSearchParams({
      roundCount: String(this.roundCount),
      roundDurationMinutes: String(this.roundDurationMinutes),
      restDurationSeconds: String(this.restDurationSeconds),
    });
    return `/groups/${encodeURIComponent(this.groupId)}/sessions/${encodeURIComponent(this.sessionId)}/start?${query.toString()}`;
  }

  get totalDurationMinutes(): number {
    const totalSeconds =
      this.roundCount * this.roundDurationMinutes * 60 +
      (this.roundCount - 1) * this.restDurationSeconds;
    return Math.floor(totalSeconds / 60);
  }

  formatRestDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  private readInteger(value: string | null, minimum: number, fallback: number): number {
    if (value === null) {
      return fallback;
    }
    const parsedValue = Number(value);
    return Number.isInteger(parsedValue) && parsedValue >= minimum ? parsedValue : fallback;
  }
}
