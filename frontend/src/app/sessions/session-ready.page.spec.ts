import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { vi } from 'vitest';

import { SessionReadyPage } from './session-ready.page';

describe('SessionReadyPage', () => {
  it('shows the combat-suggestion step without the rounds recap and preserves state on back', async () => {
    const queryParams: Record<string, string> = {
      roundCount: '8',
      roundDurationMinutes: '5',
      restDurationSeconds: '90',
    };
    const participantIds = ['user-1', 'user-2'];
    await TestBed.configureTestingModule({
      imports: [SessionReadyPage],
      providers: [
        provideRouter([]),
        { provide: NavController, useValue: { navigateBack: vi.fn() } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (name: string) =>
                  name === 'groupId' ? 'group-1' : name === 'sessionId' ? 'session-1' : null,
              },
              queryParamMap: {
                get: (name: string) => queryParams[name] ?? null,
                getAll: (name: string) => (name === 'participantIds' ? participantIds : []),
              },
            },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(SessionReadyPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Suggestion des combats');
    expect(fixture.nativeElement.textContent).toContain('3 sur 3');
    expect(fixture.nativeElement.textContent).not.toContain('Récapitulatif des rounds');

    const backButton = fixture.nativeElement.querySelector('ion-back-button') as
      | (HTMLElement & { defaultHref: string })
      | null;
    expect(backButton?.defaultHref).toContain('/groups/group-1/sessions/session-1/participants');
    expect(backButton?.defaultHref).toContain('roundCount=8');
    expect(backButton?.defaultHref).toContain('roundDurationMinutes=5');
    expect(backButton?.defaultHref).toContain('restDurationSeconds=90');
    expect(backButton?.defaultHref).toContain('participantIds=user-1');
    expect(backButton?.defaultHref).toContain('participantIds=user-2');
  });
});
