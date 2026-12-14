import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { SurveyService } from './survey.service';

describe('SurveyService', () => {
  let service: SurveyService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SurveyService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('submits a vote for the selected option', () => {
    service.vote('public-id', 'option-id').subscribe((response) => {
      expect(response.ok).toBeTrue();
    });

    const request = httpTesting.expectOne(
      `${environment.apiBaseUrl}/surveys/public/public-id/vote`,
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ optionId: 'option-id' });
    request.flush({ ok: true });
  });
});
