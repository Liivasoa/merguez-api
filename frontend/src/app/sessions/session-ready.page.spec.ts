import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { vi } from 'vitest';

import { SessionReadyPage } from './session-ready.page';

describe('SessionReadyPage', () => {
  it.each([
    [{ roundCount: '8', roundDurationMinutes: '5', restDurationSeconds: '90' }, '50 min 30 s'],
    [{ roundCount: '2', roundDurationMinutes: '3', restDurationSeconds: '15' }, '6 min 15 s'],
    [{ roundCount: '1', roundDurationMinutes: '6', restDurationSeconds: '0' }, '6 min'],
  ])('displays the complete estimated duration', async (params, expected) => {
    const queryParams: Record<string, string> = params;
    await TestBed.configureTestingModule({
      imports: [SessionReadyPage],
      providers: [
        provideRouter([]),
        { provide: NavController, useValue: { navigateBack: vi.fn() } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: { get: () => null },
              queryParamMap: { get: (name: string) => queryParams[name] ?? null },
            },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(SessionReadyPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(expected);
  });
});
