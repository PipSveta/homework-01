import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SurveySummary } from '../../model/survey';
import { apiErrorMessage } from '../../surveys/api-error';
import { PollService } from './poll.service';

@Component({
  selector: 'app-admin-poll-list',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './admin-poll-list.component.html',
  styleUrl: './admin-poll-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPollListComponent implements OnInit {
  private readonly pollService = inject(PollService);

  readonly polls = signal<SurveySummary[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadPolls();
  }

  loadPolls(): void {
    this.loading.set(true);
    this.error.set(null);
    this.pollService.getPolls().subscribe({
      next: (polls) => {
        this.polls.set(polls);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не вдалося завантажити список опитувань.'));
        this.loading.set(false);
      },
    });
  }

  deletePoll(poll: SurveySummary): void {
    if (!window.confirm(`Видалити опитування «${poll.question}» і всі його голоси?`)) return;

    this.deletingId.set(poll.id);
    this.error.set(null);
    this.pollService.deletePoll(poll.id).subscribe({
      next: () => {
        this.polls.update((polls) => polls.filter((item) => item.id !== poll.id));
        this.deletingId.set(null);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не вдалося видалити опитування.'));
        this.deletingId.set(null);
      },
    });
  }
}
