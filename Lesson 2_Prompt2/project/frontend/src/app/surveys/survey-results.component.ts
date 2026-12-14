import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SurveyResults } from '../model/survey';
import { apiErrorMessage } from './api-error';
import { SurveyService } from './survey.service';

@Component({
  selector: 'app-survey-results',
  imports: [RouterLink],
  templateUrl: './survey-results.component.html',
  styleUrl: './survey-results.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SurveyResultsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly surveysApi = inject(SurveyService);

  readonly results = signal<SurveyResults | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  voteLabel(count: number): string {
    const form = new Intl.PluralRules('uk').select(count);
    if (form === 'one') return 'голос';
    if (form === 'few') return 'голоси';
    return 'голосів';
  }

  ngOnInit(): void {
    const publicId = this.route.snapshot.paramMap.get('publicId');
    if (!publicId) {
      this.error.set('Не вказано ідентифікатор опитування.');
      this.loading.set(false);
      return;
    }

    this.surveysApi.getResults(publicId).subscribe({
      next: (results) => {
        this.results.set(results);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не вдалося завантажити результати.'));
        this.loading.set(false);
      },
    });
  }
}
