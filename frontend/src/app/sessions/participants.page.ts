import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonButton,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import type { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import { addOutline, closeOutline } from 'ionicons/icons';

import type { GroupMember } from '../groups/groups-api.service';
import { GroupsApiService } from '../groups/groups-api.service';

@Component({
  selector: 'app-participants',
  templateUrl: './participants.page.html',
  styleUrl: './participants.page.scss',
  imports: [IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonTitle, IonToolbar],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParticipantsPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly groupsApi = inject(GroupsApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private membersSubscription?: Subscription;

  readonly groupId = this.route.snapshot.paramMap.get('groupId') ?? '';
  members: GroupMember[] = [];
  selectedMemberIds = new Set<string>();
  isLoading = true;
  hasError = false;

  constructor() {
    addIcons({ addOutline, closeOutline });
  }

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
