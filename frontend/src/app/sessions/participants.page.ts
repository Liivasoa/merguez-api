import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonButtons, IonContent, IonHeader, IonButton, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, arrowBackOutline, closeOutline } from 'ionicons/icons';
import type { Subscription } from 'rxjs';

import type { GroupMember } from '../groups/groups-api.service';
import { GroupsApiService } from '../groups/groups-api.service';

@Component({
  selector: 'app-participants',
  templateUrl: './participants.page.html',
  styleUrl: './participants.page.scss',
  imports: [IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParticipantsPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly groupsApi = inject(GroupsApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private membersSubscription?: Subscription;

  readonly groupId = this.route.snapshot.paramMap.get('groupId') ?? '';
  readonly sessionId = this.route.snapshot.paramMap.get('sessionId') ?? '';
  members: GroupMember[] = [];
  selectedMemberIds = new Set<string>();
  isLoading = true;
  hasError = false;
  roundCount = 5;
  roundDurationMinutes = 6;
  restDurationSeconds = 60;

  constructor() {
    addIcons({ addOutline, arrowBackOutline, closeOutline });
  }

  ngOnInit(): void {
    this.ionViewWillEnter();
    this.loadMembers();
  }

  ionViewWillEnter(): void {
    const queryParams = this.route.snapshot.queryParamMap;
    this.roundCount = Math.min(100, this.readPositiveInteger(queryParams.get('roundCount'), 5));
    this.roundDurationMinutes = this.readPositiveInteger(queryParams.get('roundDurationMinutes'), 6);
    this.restDurationSeconds = this.readRestDuration(queryParams.get('restDurationSeconds'), 60);
    this.changeDetector.markForCheck();
  }

  ngOnDestroy(): void {
    this.membersSubscription?.unsubscribe();
  }

  backToConfiguration(): void {
    void this.router.navigate(['/groups', this.groupId, 'sessions', this.sessionId, 'start'], {
      queryParams: this.navigationQueryParams,
    });
  }

  continue(): void {
    if (!this.canContinue) {
      return;
    }
    void this.router.navigate(['/groups', this.groupId, 'sessions', this.sessionId, 'ready'], {
      queryParams: this.navigationQueryParams,
    });
  }

  get availableMembers(): GroupMember[] {
    return this.members.filter((member) => !this.selectedMemberIds.has(member.userId));
  }

  get selectedMembers(): GroupMember[] {
    return this.members.filter((member) => this.selectedMemberIds.has(member.userId));
  }

  get selectedCount(): number {
    return this.selectedMembers.length;
  }

  get maxSimultaneousCombats(): number {
    return Math.floor(this.selectedCount / 2);
  }

  get canContinue(): boolean {
    return this.selectedCount >= 2;
  }

  addMember(userId: string): void {
    if (!this.members.some((member) => member.userId === userId) || this.selectedMemberIds.has(userId)) {
      return;
    }
    this.selectedMemberIds = new Set(this.selectedMemberIds).add(userId);
    this.changeDetector.markForCheck();
  }

  removeMember(userId: string): void {
    if (!this.selectedMemberIds.has(userId)) {
      return;
    }
    const nextSelection = new Set(this.selectedMemberIds);
    nextSelection.delete(userId);
    this.selectedMemberIds = nextSelection;
    this.changeDetector.markForCheck();
  }

  addAllMembers(): void {
    this.selectedMemberIds = new Set([
      ...this.selectedMemberIds,
      ...this.availableMembers.map((member) => member.userId),
    ]);
    this.changeDetector.markForCheck();
  }

  removeAllMembers(): void {
    this.selectedMemberIds = new Set();
    this.changeDetector.markForCheck();
  }

  memberInitials(userId: string): string {
    return userId.slice(0, 2).toUpperCase();
  }

  retryLoading(): void {
    this.loadMembers();
  }

  private loadMembers(): void {
    this.membersSubscription?.unsubscribe();
    this.isLoading = true;
    this.hasError = false;
    this.changeDetector.markForCheck();
    this.membersSubscription = this.groupsApi.getGroup(this.groupId).subscribe({
      next: (group) => {
        this.members = group.members;
        const requestedIds = new Set([
          ...this.route.snapshot.queryParamMap.getAll('participantIds'),
          ...this.selectedMemberIds,
        ]);
        this.selectedMemberIds = new Set(
          group.members.filter((member) => requestedIds.has(member.userId)).map((member) => member.userId),
        );
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.hasError = true;
        this.changeDetector.markForCheck();
      },
    });
  }

  private get navigationQueryParams(): {
    roundCount: number;
    roundDurationMinutes: number;
    restDurationSeconds: number;
    participantIds: string[];
  } {
    return {
      roundCount: this.roundCount,
      roundDurationMinutes: this.roundDurationMinutes,
      restDurationSeconds: this.restDurationSeconds,
      participantIds:
        this.isLoading || this.hasError
          ? this.route.snapshot.queryParamMap.getAll('participantIds')
          : this.selectedMembers.map((member) => member.userId),
    };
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
    return Number.isInteger(parsedValue) && parsedValue >= 0 ? Math.floor(parsedValue / 15) * 15 : fallback;
  }
}
