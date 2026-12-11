import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import type { Subscription } from 'rxjs';

import type { GroupMember } from '../groups/groups-api.service';
import { GroupsApiService } from '../groups/groups-api.service';

@Component({
  selector: 'app-participants',
  templateUrl: './participants.page.html',
  styleUrl: './participants.page.scss',
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar],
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
  isLoading = true;
  hasError = false;

  ngOnInit(): void {
    this.loadMembers();
  }

  ngOnDestroy(): void {
    this.membersSubscription?.unsubscribe();
  }

  get sessionsUrl(): string {
    return `/groups/${encodeURIComponent(this.groupId)}/sessions`;
  }

  get availableMembers(): GroupMember[] {
    return this.members;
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
}
