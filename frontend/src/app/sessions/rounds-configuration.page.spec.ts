import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { vi } from 'vitest';

import { RoundsConfigurationPage } from './rounds-configuration.page';

describe('RoundsConfigurationPage', () => {
  let fixture: ComponentFixture<RoundsConfigurationPage>;
  let router: { navigate: ReturnType<typeof vi.fn> };
  let queryParams: Record<string, string>;
  let participantIds: string[];

  beforeEach(async () => {
    router = { navigate: vi.fn().mockResolvedValue(true) };
    queryParams = {};
    participantIds = [];
    await TestBed.configureTestingModule({
      imports: [RoundsConfigurationPage],
      providers: [
        provideRouter([]),
        { provide: NavController, useValue: { navigateBack: vi.fn() } },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: (name: string) => (name === 'groupId' ? 'group-1' : name === 'sessionId' ? 'session-1' : null),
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

    fixture = TestBed.createComponent(RoundsConfigurationPage);
    fixture.detectChanges();
  });

  function button(label: string): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector(`button[aria-label="${label}"]`);
  }

  function click(label: string): void {
    const control = button(label);
    expect(control, `Expected a button named "${label}"`).not.toBeNull();
    control?.click();
    fixture.detectChanges();
  }

  it('shows the default values, quick choices and estimated session duration', () => {
    const pageText = fixture.nativeElement.textContent as string;

    expect(fixture.nativeElement.querySelector('h1')?.textContent).toContain('Démarrer une séance');
    expect(pageText).not.toContain('Nouvelle session');
    expect(pageText).toContain('5 rounds');
    expect(pageText).toContain('6 min');
    expect(pageText).toContain('01:00');
    expect(pageText).toContain('30 s');
    expect(pageText).toContain('1 min 30');
    expect(pageText).toContain('2 min');
    expect(pageText).toContain('30 min');
    expect(pageText).toContain('4 min');
    expect(pageText).toContain('34 min');
    expect(pageText).toContain('1 sur 3');

    expect(button('3 rounds')?.getAttribute('aria-pressed')).toBe('false');
    expect(button('5 rounds')?.getAttribute('aria-pressed')).toBe('true');
    expect(button('6 minutes')?.getAttribute('aria-pressed')).toBe('true');
    expect(button('1 minute de pause')?.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelector('[aria-label="Alternance des rounds et des pauses"]')).not.toBeNull();
  });

  it('changes each value by its step, selects shortcuts and disables decreases at the minimum', () => {
    click('Augmenter le nombre de rounds');
    expect(fixture.nativeElement.textContent).toContain('6 rounds');
    click('Diminuer le nombre de rounds');
    expect(fixture.nativeElement.textContent).toContain('5 rounds');
    click('8 rounds');
    expect(button('8 rounds')?.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('8 rounds');

    click('Augmenter la durée d’un round');
    expect(fixture.nativeElement.textContent).toContain('7 min');
    click('5 minutes');
    expect(button('5 minutes')?.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('5 min');

    click('Augmenter la durée de pause');
    expect(fixture.nativeElement.textContent).toContain('01:15');
    click('1 minute 30 de pause');
    expect(button('1 minute 30 de pause')?.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('01:30');

    for (let count = 0; count < 10; count += 1) {
      click('Diminuer le nombre de rounds');
    }
    for (let count = 0; count < 10; count += 1) {
      click('Diminuer la durée d’un round');
    }
    for (let count = 0; count < 10; count += 1) {
      click('Diminuer la durée de pause');
    }

    expect(button('Diminuer le nombre de rounds')?.disabled).toBe(true);
    expect(button('Diminuer la durée d’un round')?.disabled).toBe(true);
    expect(button('Diminuer la durée de pause')?.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('1 round');
    expect(fixture.nativeElement.textContent).toContain('00:00');
  });

  it('recalculates the estimate for a single round without a rest interval', () => {
    click('1 round');
    click('Aucune pause');

    const pageText = fixture.nativeElement.textContent as string;
    expect(pageText).toContain('6 min');
    expect(pageText).toContain('0 min');
    expect(pageText).toContain('Durée totale estimée');
    expect(pageText).toContain('6 min');
    expect(fixture.nativeElement.querySelectorAll('[data-segment="rest"]')).toHaveLength(0);
  });

  it.each(['101', '4294967296'])('bounds restored round count %s and disables increasing at the maximum', (count) => {
    queryParams = { roundCount: count };
    fixture = TestBed.createComponent(RoundsConfigurationPage);
    fixture.detectChanges();

    expect(fixture.componentInstance.roundCount).toBe(100);
    expect(fixture.nativeElement.querySelectorAll('[data-segment="round"]')).toHaveLength(100);
    expect(button('Augmenter le nombre de rounds')?.disabled).toBe(true);
    fixture.componentInstance.increaseRoundCount();
    expect(fixture.componentInstance.roundCount).toBe(100);
    fixture.componentInstance.selectRoundCount(101);
    expect(fixture.componentInstance.roundCount).toBe(100);
    click('Diminuer le nombre de rounds');
    expect(button('Augmenter le nombre de rounds')?.disabled).toBe(false);
    click('Augmenter le nombre de rounds');
    expect(fixture.componentInstance.roundCount).toBe(100);
  });

  it('restores rounds and carries them and the participant selection to the participants step', () => {
    queryParams = { roundCount: '8', roundDurationMinutes: '5', restDurationSeconds: '90' };
    participantIds = ['user-1', 'user-2'];
    fixture = TestBed.createComponent(RoundsConfigurationPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('8 rounds');
    expect(fixture.nativeElement.textContent).toContain('5 min');
    expect(fixture.nativeElement.textContent).toContain('01:30');

    const continueButton = [...fixture.nativeElement.querySelectorAll('ion-button')].find((button: HTMLElement) =>
      button.textContent?.includes('Continuer'),
    ) as HTMLElement | undefined;
    expect(continueButton).toBeDefined();
    continueButton?.click();

    expect(router.navigate).toHaveBeenCalledWith(['/groups', 'group-1', 'sessions', 'session-1', 'participants'], {
      queryParams: {
        roundCount: 8,
        roundDurationMinutes: 5,
        restDurationSeconds: 90,
        participantIds,
      },
    });
  });
});
