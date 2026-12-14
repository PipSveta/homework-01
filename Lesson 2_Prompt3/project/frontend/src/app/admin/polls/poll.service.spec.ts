import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { PollService } from './poll.service';

describe('PollService', () => {
  let service: PollService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PollService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('loads the administrator poll list', () => {
    service.getPolls().subscribe((polls) => expect(polls).toEqual([]));

    const request = httpTesting.expectOne(`${environment.apiBaseUrl}/surveys`);
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('deletes a poll by id', () => {
    service.deletePoll('poll-id').subscribe();

    const request = httpTesting.expectOne(`${environment.apiBaseUrl}/surveys/poll-id`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });
});
