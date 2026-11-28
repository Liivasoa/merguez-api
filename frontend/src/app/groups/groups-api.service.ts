import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import type { GroupSummary } from './group-summary.model';

@Injectable({ providedIn: 'root' })
export class GroupsApiService {
  private readonly http = inject(HttpClient);

  listMyGroups(userId: string): Observable<GroupSummary[]> {
    const params = new HttpParams().set('userId', userId);

    return this.http.get<GroupSummary[]>(`${environment.apiBaseUrl}/api/v1/groups`, { params });
  }
}
