import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SurveySummary } from '../model/survey';
import { apiErrorMessage } from './api-error';
import { SurveyService } from './survey.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-survey-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './survey-list.component.html',
  styleUrl: './survey-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SurveyListComponent implements OnInit {
  private readonly surveysApi = inject(SurveyService);
  private readonly auth = inject(AuthService);

  readonly isAdmin = this.auth.isAdmin();
  readonly surveys = signal<SurveySummary[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);

  ngOnInit(): void {
    this.loadSurveys();
  }

  loadSurveys(): void {
    this.loading.set(true);
    this.error.set(null);
    const request = this.isAdmin
      ? this.surveysApi.getAdminSurveys()
      : this.surveysApi.getUserSurveys();

    request.subscribe({
      next: (surveys) => {
        this.surveys.set(surveys);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не удалось загрузить список опросов.'));
        this.loading.set(false);
      },
    });
  }

  deleteSurvey(survey: SurveySummary): void {
    if (!window.confirm(`Видалити опитування «${survey.question}» і всі його голоси?`)) return;

    this.deletingId.set(survey.id);
    this.error.set(null);
    this.surveysApi.deleteSurvey(survey.id).subscribe({
      next: () => {
        this.surveys.update((surveys) => surveys.filter((item) => item.id !== survey.id));
        this.deletingId.set(null);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не вдалося видалити опитування.'));
        this.deletingId.set(null);
      },
    });
  }
}
