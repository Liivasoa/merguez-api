import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    httpTestingController
      .expectOne(
        (request) =>
          request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
      )
      .flush([]);
  });

  it('loads and displays the current user group summaries', () => {
    const request = httpTestingController.expectOne(
      (request) =>
        request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
    );

    expect(request.request.method).toBe('GET');
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain('Chargement des groupes');

    request.flush([
      {
        name: 'Club Atlas',
        description: 'Entraînements du club',
        memberCount: 8,
        scheduledSessionCount: 3,
        admin: true,
      },
    ]);
    fixture.detectChanges();

    const pageText = fixture.nativeElement.textContent as string;
    expect(pageText).toContain('Club Atlas');
    expect(pageText).toContain('Entraînements du club');
    expect(pageText).toContain('8 membres');
    expect(pageText).toContain('3 séances programmées');
    expect(pageText).toContain('Administrateur');
    expect(pageText).not.toContain('Grappling Club');
  });

  it('reloads the group list when the cached page is entered again', () => {
    httpTestingController
      .expectOne(
        (request) =>
          request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
      )
      .flush([]);
    fixture.detectChanges();

    component.ionViewWillEnter();
    httpTestingController.expectNone(
      (request) =>
        request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
    );

    component.ionViewWillEnter();
    const refreshRequest = httpTestingController.expectOne(
      (request) =>
        request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
    );
    expect(refreshRequest.request.method).toBe('GET');
    refreshRequest.flush([
      {
        id: '33333333-3333-3333-3333-333333333333',
        name: 'Club Atlas',
        description: null,
        memberCount: 2,
        scheduledSessionCount: 0,
        admin: true,
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Club Atlas');
  });

  it('shows an accessible empty state when the current user has no groups', () => {
    httpTestingController
      .expectOne(
        (request) =>
          request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
      )
      .flush([]);
    fixture.detectChanges();

    const emptyState = fixture.nativeElement.querySelector('[role="status"]');
    expect(emptyState?.textContent).toContain('Aucun groupe');
    expect(fixture.nativeElement.querySelectorAll('.group-card:not(.group-card--create)')).toHaveLength(0);
    expect(fixture.nativeElement.querySelector('.group-card--create')).toBeTruthy();
  });

  it('shows an accessible error state and can retry loading groups', () => {
    httpTestingController
      .expectOne(
        (request) =>
          request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
      )
      .flush('server error', { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const errorState = fixture.nativeElement.querySelector('[role="alert"]');
    expect(errorState?.textContent).toContain('Impossible de charger vos groupes');

    const retryButton = fixture.nativeElement.querySelector('button[aria-label="Réessayer"]');
    expect(retryButton).toBeTruthy();

    retryButton?.click();
    const retryRequest = httpTestingController.expectOne(
      (request) =>
        request.url === '/api/v1/groups' && request.params.get('userId') === '11111111-1111-1111-1111-111111111111',
    );
    retryRequest.flush([
      {
        name: 'Club Atlas',
        description: null,
        memberCount: 4,
        scheduledSessionCount: 1,
        admin: false,
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Club Atlas');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });
});
