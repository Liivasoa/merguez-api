import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { of } from 'rxjs';
import { vi } from 'vitest';

import type { GroupSession } from '../groups/group-session.model';
import { GroupSessionsApiService } from '../groups/group-sessions-api.service';

import { SessionsPage } from './sessions.page';

describe('SessionsPage', () => {
  let fixture: ComponentFixture<SessionsPage>;
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    router = { navigate: vi.fn().mockResolvedValue(true) };
    const sessions: GroupSession[] = [
      {
        groupId: 'group-1',
        id: 'session-1',
        name: 'Karate',
        day: 'MONDAY',
        startTime: '18:30:00',
      },
    ];

    await TestBed.configureTestingModule({
      imports: [SessionsPage],
      providers: [
        provideRouter([]),
        { provide: NavController, useValue: { navigateBack: vi.fn() } },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: (name: string) => name === 'groupId' ? 'group-1' : null },
              queryParamMap: { get: (name: string) => name === 'groupName' ? 'Club' : null },
            },
          },
        },
        { provide: GroupSessionsApiService, useValue: { listGroupSessions: () => of(sessions) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SessionsPage);
    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
  });

  it('lets a scheduled session be opened as the start of its round configuration', () => {
    const sessionButton = fixture.nativeElement.querySelector(
      'button[aria-label="Karate, lundi à 18:30"]',
    ) as HTMLButtonElement | null;

    expect(sessionButton).not.toBeNull();
    sessionButton?.click();

    expect(router.navigate).toHaveBeenCalledWith(
      ['/groups', 'group-1', 'sessions', 'session-1', 'start'],
      { queryParams: { groupName: 'Club' } },
    );
  });
});
