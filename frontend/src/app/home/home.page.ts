import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { IonContent, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/angular';
import { RouterLink } from '@angular/router';
import { addIcons } from 'ionicons';
import { addOutline, chevronForwardOutline, peopleOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';
import type { GroupSummary } from '../groups/group-summary.model';
import { GroupsApiService } from '../groups/groups-api.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonContent, IonHeader, IonIcon, IonTitle, IonToolbar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage implements OnInit {
  private readonly groupsApi = inject(GroupsApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);

  groups: GroupSummary[] = [];
  isLoading = true;
  hasError = false;

  constructor() {
    addIcons({ addOutline, chevronForwardOutline, peopleOutline });
  }

  ngOnInit(): void {
    this.loadGroups();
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
