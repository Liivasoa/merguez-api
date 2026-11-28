import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../app.routes';
import { HomePage } from '../home/home.page';
import { environment } from '../../environments/environment';

describe('Create group navigation', () => {
  it('opens an accessible group creation form from the last group card', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/home', HomePage);

    httpTestingController
      .expectOne(
        (request) =>
          request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
      )
      .flush([]);
    harness.detectChanges();

    const createCard = harness.routeNativeElement?.querySelector('.group-card--create');
    createCard?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await harness.fixture.whenStable();
    harness.detectChanges();

    const page = harness.routeNativeElement;
    expect(page?.querySelector('h1')?.textContent).toContain('Créer un groupe');
    expect(page?.querySelector('input[aria-label="Nom du groupe"]')).toBeTruthy();
    expect(page?.querySelector('textarea[aria-label="Description (facultative)"]')).toBeTruthy();
    expect(page?.querySelector('input[aria-label="Identifiant UUID du participant"]')).toBeTruthy();
    expect(page?.textContent).toContain('UUID');

    httpTestingController.verify();
  });
});

describe('Create group submission', () => {
  it('creates a group and returns to the refreshed group list', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/groups/new');

    const page = harness.routeNativeElement;
    const name = page?.querySelector<HTMLInputElement>('input[name="name"]');
    const description = page?.querySelector<HTMLTextAreaElement>('textarea[name="description"]');
    const participants = page?.querySelector<HTMLInputElement>('input[name="participantIds"]');
    const submit = page?.querySelector<HTMLButtonElement>('button[type="submit"]');

    if (!name || !description || !participants || !submit) {
      throw new Error('The group creation form must expose its fields and a submit button.');
    }

    name.value = 'Club Atlas';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    description.value = 'Entraînements du mardi';
    description.dispatchEvent(new Event('input', { bubbles: true }));
    participants.value = '22222222-2222-2222-2222-222222222222';
    participants.dispatchEvent(new Event('input', { bubbles: true }));
    submit.click();

    const createRequest = httpTestingController.expectOne('/api/v1/groups');
    expect(createRequest.request.method).toBe('POST');
    expect(createRequest.request.body).toEqual({
      creatorId: environment.currentUserId,
      name: 'Club Atlas',
      description: 'Entraînements du mardi',
      participantIds: ['22222222-2222-2222-2222-222222222222'],
    });
    createRequest.flush({
      id: '33333333-3333-3333-3333-333333333333',
      name: 'Club Atlas',
      description: 'Entraînements du mardi',
      members: [],
    });

    await harness.fixture.whenStable();
    harness.detectChanges();

    httpTestingController
      .expectOne(
        (request) =>
          request.url === '/api/v1/groups' && request.params.get('userId') === environment.currentUserId,
      )
      .flush([
        {
          id: '33333333-3333-3333-3333-333333333333',
          name: 'Club Atlas',
          description: 'Entraînements du mardi',
          memberCount: 2,
          scheduledSessionCount: 0,
          admin: true,
        },
      ]);
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain('Mes groupes');
    expect(harness.routeNativeElement?.textContent).toContain('Club Atlas');
    httpTestingController.verify();
  });

  it('shows a server error and keeps the entered group details when creation fails', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/groups/new');

    const page = harness.routeNativeElement;
    const name = page?.querySelector<HTMLInputElement>('input[name="name"]');
    const description = page?.querySelector<HTMLTextAreaElement>('textarea[name="description"]');
    const participants = page?.querySelector<HTMLInputElement>('input[name="participantIds"]');
    const submit = page?.querySelector<HTMLButtonElement>('button[type="submit"]');

    if (!name || !description || !participants || !submit) {
      throw new Error('The group creation form must expose its fields and a submit button.');
    }

    name.value = 'Club Atlas';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    description.value = 'Entraînements du mardi';
    description.dispatchEvent(new Event('input', { bubbles: true }));
    participants.value = '22222222-2222-2222-2222-222222222222';
    participants.dispatchEvent(new Event('input', { bubbles: true }));
    submit.click();

    httpTestingController
      .expectOne('/api/v1/groups')
      .flush('server error', { status: 500, statusText: 'Server Error' });
    await harness.fixture.whenStable();
    harness.detectChanges();

    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain(
      'Impossible de créer le groupe',
    );
    expect(harness.routeNativeElement?.querySelector<HTMLInputElement>('input[name="name"]')?.value).toBe('Club Atlas');
    expect(
      harness.routeNativeElement?.querySelector<HTMLTextAreaElement>('textarea[name="description"]')?.value,
    ).toBe('Entraînements du mardi');
    httpTestingController.verify();
  });

  it('does not submit a participant list that is invalid or contains only the creator', async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const httpTestingController = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/groups/new');

    const page = harness.routeNativeElement;
    const participants = page?.querySelector<HTMLInputElement>('input[name="participantIds"]');
    const submit = page?.querySelector<HTMLButtonElement>('button[type="submit"]');

    if (!participants || !submit) {
      throw new Error('The participant field and submit button must be available.');
    }

    participants.value = 'not-a-uuid';
    participants.dispatchEvent(new Event('input', { bubbles: true }));
    submit.click();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain(
      'Identifiant UUID valide',
    );
    httpTestingController.expectNone('/api/v1/groups');

    participants.value = environment.currentUserId;
    participants.dispatchEvent(new Event('input', { bubbles: true }));
    submit.click();
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain(
      'au moins un autre membre',
    );
    httpTestingController.expectNone('/api/v1/groups');
    httpTestingController.verify();
  });
});
