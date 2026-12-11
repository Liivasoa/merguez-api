import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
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
  let router: { navigate: ReturnType<typeof vi.fn> };
  let queryParams: Record<string, string>;
  let queryValues: Record<string, string[]>;

  beforeEach(async () => {
    membersResponse = new Subject();
    groupsApi = { getGroup: vi.fn(() => membersResponse.asObservable()) };
    router = { navigate: vi.fn().mockResolvedValue(true) };
    queryParams = {};
    queryValues = {};
    await TestBed.configureTestingModule({
      imports: [ParticipantsPage],
      providers: [
        provideRouter([]),
        { provide: Router, useValue: router },
        { provide: NavController, useValue: { navigateBack: vi.fn() } },
        { provide: GroupsApiService, useValue: groupsApi },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: (name: string) => name === 'groupId' ? 'group-1' : name === 'sessionId' ? 'session-1' : null },
              queryParamMap: {
                get: (name: string) => queryParams[name] ?? null,
                getAll: (name: string) => queryValues[name] ?? [],
              },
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

  it('moves a member between available and selected and updates both counts', () => {
    fixture.detectChanges();
    membersResponse.next({
      id: 'group-1',
      name: 'Groupe de test',
      description: null,
      members: [
        { userId: 'aa11bb22-0000-0000-0000-000000000001', role: 'MEMBER' },
        { userId: 'bb22cc33-0000-0000-0000-000000000002', role: 'MEMBER' },
        { userId: 'cc33dd44-0000-0000-0000-000000000003', role: 'MEMBER' },
      ],
    });
    fixture.detectChanges();

    const addMember = fixture.nativeElement.querySelector(
      'button[aria-label="Ajouter aa11bb22-0000-0000-0000-000000000001"]',
    ) as HTMLButtonElement | null;
    expect(addMember).not.toBeNull();
    addMember?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Membres disponibles (2)');
    expect(fixture.nativeElement.textContent).toContain('Participants présents (1)');
    expect(fixture.nativeElement.querySelector('button[aria-label="Retirer aa11bb22-0000-0000-0000-000000000001"]')).not.toBeNull();

    const removeMember = fixture.nativeElement.querySelector(
      'button[aria-label="Retirer aa11bb22-0000-0000-0000-000000000001"]',
    ) as HTMLButtonElement | null;
    removeMember?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Membres disponibles (3)');
    expect(fixture.nativeElement.textContent).toContain('Participants présents (0)');
  });

  it('adds and removes all members without duplicates', () => {
    fixture.detectChanges();
    membersResponse.next({
      id: 'group-1',
      name: 'Groupe de test',
      description: null,
      members: [
        { userId: 'aa11bb22-0000-0000-0000-000000000001', role: 'MEMBER' },
        { userId: 'bb22cc33-0000-0000-0000-000000000002', role: 'MEMBER' },
        { userId: 'cc33dd44-0000-0000-0000-000000000003', role: 'MEMBER' },
      ],
    });
    fixture.detectChanges();

    const addAll = fixture.nativeElement.querySelector('button[aria-label="Tout ajouter"]') as HTMLButtonElement | null;
    expect(addAll).not.toBeNull();
    addAll?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Membres disponibles (0)');
    expect(fixture.nativeElement.textContent).toContain('Participants présents (3)');
    for (const userId of [
      'aa11bb22-0000-0000-0000-000000000001',
      'bb22cc33-0000-0000-0000-000000000002',
      'cc33dd44-0000-0000-0000-000000000003',
    ]) {
      expect((fixture.nativeElement.textContent as string).split(userId)).toHaveLength(2);
    }

    const removeAll = fixture.nativeElement.querySelector('button[aria-label="Tout retirer"]') as HTMLButtonElement | null;
    expect(removeAll).not.toBeNull();
    removeAll?.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Membres disponibles (3)');
    expect(fixture.nativeElement.textContent).toContain('Participants présents (0)');
  });

  it('requires two participants, shows the simultaneous combat maximum and warns for an odd count', () => {
    fixture.detectChanges();
    membersResponse.next({
      id: 'group-1',
      name: 'Groupe de test',
      description: null,
      members: [
        { userId: 'aa11bb22-0000-0000-0000-000000000001', role: 'MEMBER' },
        { userId: 'bb22cc33-0000-0000-0000-000000000002', role: 'MEMBER' },
        { userId: 'cc33dd44-0000-0000-0000-000000000003', role: 'MEMBER' },
      ],
    });
    fixture.detectChanges();

    const continueButton = [...fixture.nativeElement.querySelectorAll('ion-button')].find(
      (button: HTMLElement) => button.textContent?.includes('Continuer'),
    ) as (HTMLElement & { disabled: boolean }) | undefined;
    expect(continueButton?.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Participants sélectionnés : 0');
    expect(fixture.nativeElement.textContent).toContain('Combats simultanés maximum : 0');

    const addFirst = fixture.nativeElement.querySelector(
      'button[aria-label="Ajouter aa11bb22-0000-0000-0000-000000000001"]',
    ) as HTMLButtonElement | null;
    addFirst?.click();
    fixture.detectChanges();
    expect(continueButton?.disabled).toBe(true);

    const addSecond = fixture.nativeElement.querySelector(
      'button[aria-label="Ajouter bb22cc33-0000-0000-0000-000000000002"]',
    ) as HTMLButtonElement | null;
    addSecond?.click();
    fixture.detectChanges();
    expect(continueButton?.disabled).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('Participants sélectionnés : 2');
    expect(fixture.nativeElement.textContent).toContain('Combats simultanés maximum : 1');
    expect(fixture.nativeElement.textContent).not.toContain('restera sans adversaire');

    const addThird = fixture.nativeElement.querySelector(
      'button[aria-label="Ajouter cc33dd44-0000-0000-0000-000000000003"]',
    ) as HTMLButtonElement | null;
    addThird?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Participants sélectionnés : 3');
    expect(fixture.nativeElement.textContent).toContain('Combats simultanés maximum : 1');
    expect(fixture.nativeElement.textContent).toContain('restera sans adversaire');
  });

  it('restores valid selected IDs, preserves rounds on back, and sends IDs and rounds to suggestions', () => {
    queryParams = { roundCount: '8', roundDurationMinutes: '5', restDurationSeconds: '90' };
    queryValues = { participantIds: ['user-1', 'user-2', 'outside-group'] };
    fixture = TestBed.createComponent(ParticipantsPage);
    fixture.detectChanges();
    membersResponse.next({
      id: 'group-1',
      name: 'Groupe de test',
      description: null,
      members: [
        { userId: 'user-1', role: 'MEMBER' },
        { userId: 'user-2', role: 'ADMIN' },
        { userId: 'user-3', role: 'MEMBER' },
      ],
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Participants présents (2)');
    expect(fixture.nativeElement.querySelector('button[aria-label="Retirer user-1"]')).not.toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('outside-group');

    const backButton = fixture.nativeElement.querySelector(
      'ion-button[aria-label="Retour à la configuration"]',
    ) as HTMLElement | null;
    expect(backButton).not.toBeNull();
    backButton?.click();
    fixture.detectChanges();
    expect(router.navigate).toHaveBeenCalledWith(
      ['/groups', 'group-1', 'sessions', 'session-1', 'start'],
      {
        queryParams: {
          roundCount: 8,
          roundDurationMinutes: 5,
          restDurationSeconds: 90,
          participantIds: ['user-1', 'user-2'],
        },
      },
    );

    const continueButton = [...fixture.nativeElement.querySelectorAll('ion-button')].find(
      (button: HTMLElement) => button.textContent?.includes('Continuer'),
    ) as HTMLElement | undefined;
    continueButton?.click();
    expect(router.navigate).toHaveBeenCalledWith(
      ['/groups', 'group-1', 'sessions', 'session-1', 'ready'],
      {
        queryParams: {
          roundCount: 8,
          roundDurationMinutes: 5,
          restDurationSeconds: 90,
          participantIds: ['user-1', 'user-2'],
        },
      },
    );
  });
});
