import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PublicSurvey } from '../model/survey';
import { apiErrorMessage } from './api-error';
import { SurveyService } from './survey.service';

@Component({
  selector: 'app-survey-detail',
  imports: [RouterLink],
  templateUrl: './survey-detail.component.html',
  styleUrl: './survey-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SurveyDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly surveysApi = inject(SurveyService);

  readonly survey = signal<PublicSurvey | null>(null);
  readonly selectedOption = signal<string | null>(null);
  readonly alreadyVoted = signal(false);
  readonly loading = signal(true);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  publicId = '';

  ngOnInit(): void {
    this.publicId = this.route.snapshot.paramMap.get('publicId') ?? '';
    if (!this.publicId) {
      this.error.set('Не вказано ідентифікатор опитування.');
      this.loading.set(false);
      return;
    }

    forkJoin({
      survey: this.surveysApi.getPublicSurvey(this.publicId),
      userSurveys: this.surveysApi.getUserSurveys(),
    }).subscribe({
      next: ({ survey, userSurveys }) => {
        this.survey.set(survey);
        this.alreadyVoted.set(
          userSurveys.some((item) => item.publicId === this.publicId && item.hasVoted),
        );
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не вдалося завантажити опитування.'));
        this.loading.set(false);
      },
    });
  }

  selectOption(optionId: string): void {
    this.selectedOption.set(optionId);
  }

  submitVote(): void {
    const optionId = this.selectedOption();
    if (!optionId || this.submitting()) return;

    this.submitting.set(true);
    this.error.set(null);
    this.surveysApi.vote(this.publicId, optionId).subscribe({
      next: () => this.router.navigate(['/surveys', this.publicId, 'results']),
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 409) {
          this.alreadyVoted.set(true);
          this.error.set('Ви вже голосували в цьому опитуванні.');
        } else {
          this.error.set(apiErrorMessage(error, 'Не вдалося зберегти ваш голос.'));
        }
        this.submitting.set(false);
      },
      complete: () => this.submitting.set(false),
    });
  }
}
