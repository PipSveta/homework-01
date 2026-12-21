import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, Subject, throwError } from 'rxjs';
import { SurveySummary } from '../../model/survey';
import { PollService } from './poll.service';
import { AdminPollListComponent } from './admin-poll-list.component';

describe('AdminPollListComponent', () => {
  let fixture: ComponentFixture<AdminPollListComponent>;
  let pollService: jasmine.SpyObj<PollService>;

  const poll: SurveySummary = {
    id: 'poll-id',
    publicId: 'public-id',
    question: 'Яке ваше улюблене місто?',
    createdAt: '2026-01-01T00:00:00.000Z',
    totalVotes: 2,
  };

  beforeEach(() => {
    pollService = jasmine.createSpyObj<PollService>('PollService', ['getPolls', 'deletePoll']);
    pollService.getPolls.and.returnValue(of([poll]));

    TestBed.configureTestingModule({
      imports: [AdminPollListComponent],
      providers: [
        provideRouter([]),
        { provide: PollService, useValue: pollService },
      ],
    });
    fixture = TestBed.createComponent(AdminPollListComponent);
  });

  it('shows the poll title as an admin detail link and links to create a poll', () => {
    fixture.detectChanges();

    const links = Array.from(fixture.nativeElement.querySelectorAll('a')) as HTMLAnchorElement[];
    expect(links.some((link) => link.textContent?.includes(poll.question) && link.getAttribute('href') === '/admin/polls/poll-id')).toBeTrue();
    expect(links.some((link) => link.textContent?.includes('Створити опитування') && link.getAttribute('href') === '/admin/polls/new')).toBeTrue();
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });

  it('shows an empty state when there are no polls', () => {
    pollService.getPolls.and.returnValue(of([]));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Опитувань поки немає');
  });

  it('shows a loading state while the request is pending', () => {
    pollService.getPolls.and.returnValue(new Subject<SurveySummary[]>());
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain('Завантажуємо');
  });

  it('shows a recoverable error when the list request fails', () => {
    pollService.getPolls.and.returnValue(throwError(() => new Error('offline')));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain('Не вдалося завантажити');
    expect(fixture.nativeElement.textContent).not.toContain('Опитувань поки немає');
  });

  it('deletes a poll after confirmation and removes it from the list', () => {
    pollService.deletePoll.and.returnValue(of(void 0));
    spyOn(window, 'confirm').and.returnValue(true);
    fixture.detectChanges();

    const deleteButton = fixture.nativeElement.querySelector('.danger') as HTMLButtonElement;
    deleteButton.click();
    fixture.detectChanges();

    expect(pollService.deletePoll).toHaveBeenCalledOnceWith(poll.id);
    expect(fixture.nativeElement.textContent).toContain('Опитувань поки немає');
  });
});
