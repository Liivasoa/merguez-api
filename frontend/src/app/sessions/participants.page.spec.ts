import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { Subject } from 'rxjs';
import { vi } from 'vitest';

import { GroupsApiService } from '../groups/groups-api.service';
import { ParticipantsPage } from './participants.page';

describe('ParticipantsPage member loading', () => {
  let fixture: ComponentFixture<ParticipantsPage>;
  let membersResponse: Subject<{
    id: string;
    name: string;
    description: string | null;
    members: { userId: string; role: string }[];
  }>;
  let groupsApi: { getGroup: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    membersResponse = new Subject();
    groupsApi = { getGroup: vi.fn(() => membersResponse.asObservable()) };
    await TestBed.configureTestingModule({
      imports: [ParticipantsPage],
      providers: [
        provideRouter([]),
        { provide: NavController, useValue: { navigateBack: vi.fn() } },
        { provide: GroupsApiService, useValue: groupsApi },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: (name: string) => name === 'groupId' ? 'group-1' : name === 'sessionId' ? 'session-1' : null },
              queryParamMap: { get: () => null, getAll: () => [] },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ParticipantsPage);
  });

  it('loads only the current group, shows an accessible loading state, then displays its member identifiers', () => {
    fixture.detectChanges();

    expect(groupsApi.getGroup).toHaveBeenCalledWith('group-1');
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain('Chargement');
    expect(fixture.nativeElement.textContent).toContain('Participants');
    expect(fixture.nativeElement.textContent).toContain("Qui participe à la session aujourd'hui ?");
    expect(fixture.nativeElement.textContent).toContain('2 sur 3');

    membersResponse.next({
      id: 'group-1',
      name: 'Groupe de test',
      description: null,
      members: [
        { userId: 'aa11bb22-0000-0000-0000-000000000001', role: 'ADMIN' },
        { userId: 'bb22cc33-0000-0000-0000-000000000002', role: 'MEMBER' },
      ],
    });
    fixture.detectChanges();

    const pageText = fixture.nativeElement.textContent as string;
    expect(pageText).toContain('aa11bb22-0000-0000-0000-000000000001');
    expect(pageText).toContain('bb22cc33-0000-0000-0000-000000000002');
    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
  });

  it('shows an accessible error and a retry action when loading the group fails', () => {
    fixture.detectChanges();
    membersResponse.error(new Error('Network error'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('réessayer');
    const retry = fixture.nativeElement.querySelector('button[aria-label="Réessayer"]') as HTMLButtonElement | null;
    expect(retry).not.toBeNull();
    retry?.click();
    fixture.detectChanges();
    expect(groupsApi.getGroup).toHaveBeenCalledTimes(2);
  });

  it('shows an empty state when the current group has no members', () => {
    fixture.detectChanges();
    membersResponse.next({ id: 'group-1', name: 'Groupe vide', description: null, members: [] });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Aucun membre');
    expect(fixture.nativeElement.textContent).not.toContain('Erreur');
  });
});
