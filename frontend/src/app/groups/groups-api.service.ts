import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

import type { GroupSummary } from './group-summary.model';

export interface CreateGroupPayload {
  creatorId: string;
  name: string;
  description: string | null;
  participantIds: string[];
}

export interface CreatedGroup {
  id: string;
  name: string;
  description: string | null;
}

export type GroupMemberRole = 'ADMIN' | 'MEMBER';

export interface GroupMember {
  userId: string;
  role: GroupMemberRole;
}

export interface GroupDetails {
  id: string;
  name: string;
  description: string | null;
  members: GroupMember[];
}

@Injectable({ providedIn: 'root' })
export class GroupsApiService {
  private readonly http = inject(HttpClient);

  listMyGroups(userId: string): Observable<GroupSummary[]> {
    const params = new HttpParams().set('userId', userId);

    return this.http.get<GroupSummary[]>(`${environment.apiBaseUrl}/api/v1/groups`, { params });
  }

  createGroup(payload: CreateGroupPayload): Observable<CreatedGroup> {
    return this.http.post<CreatedGroup>(`${environment.apiBaseUrl}/api/v1/groups`, payload);
  }

  getGroup(groupId: string): Observable<GroupDetails> {
    return this.http.get<GroupDetails>(
      `${environment.apiBaseUrl}/api/v1/groups/${encodeURIComponent(groupId)}`,
    );
  }
}
