import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../app.routes';
import { HomePage } from '../home/home.page';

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
