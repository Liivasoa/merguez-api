import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import type { CreateGroupSessionRequest, GroupSession } from './group-session.model';

@Injectable({ providedIn: 'root' })
export class GroupSessionsApiService {
  private readonly http = inject(HttpClient);

  listGroupSessions(groupId: string): Observable<GroupSession[]> {
    return this.http.get<GroupSession[]>(`${environment.apiBaseUrl}/api/v1/groups/${groupId}/sessions`);
  }

  createGroupSession(groupId: string, request: CreateGroupSessionRequest): Observable<void> {
    return this.http.post<void>(`${environment.apiBaseUrl}/api/v1/groups/${groupId}/sessions`, request);
  }
}
