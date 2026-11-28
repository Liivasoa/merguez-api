import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonIcon, IonTitle, IonToast, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, checkmarkCircleOutline, chevronForwardOutline, peopleOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import { GroupNotificationsService } from '../groups/group-notifications.service';
import type { GroupSummary } from '../groups/group-summary.model';
import { GroupsApiService } from '../groups/groups-api.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonContent, IonHeader, IonIcon, IonTitle, IonToast, IonToolbar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements OnInit {
  private readonly groupsApi = inject(GroupsApiService);
  private readonly notifications = inject(GroupNotificationsService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  readonly successMessage = this.notifications.successMessage;
  groups: GroupSummary[] = [];
  isLoading = true;
  hasError = false;
  private hasEnteredOnce = false;

  constructor() {
    addIcons({ addOutline, checkmarkCircleOutline, chevronForwardOutline, peopleOutline });
  }

  dismissSuccessToast(): void {
    this.notifications.dismiss();
  }

  ngOnInit(): void {
    this.loadGroups();
  }

  ionViewWillEnter(): void {
    if (this.hasEnteredOnce) {
      this.loadGroups();
      return;
    }

    this.hasEnteredOnce = true;
  }

  loadGroups(): void {
    this.isLoading = true;
    this.hasError = false;

    this.groupsApi
      .listMyGroups(environment.currentUserId)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: (groups) => {
          this.groups = groups;
          this.changeDetector.markForCheck();
        },
        error: () => {
          this.hasError = true;
          this.changeDetector.markForCheck();
        },
      });
  }
}
