import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UpdateSurveyRequest } from '../model/survey';
import { apiErrorMessage } from './api-error';
import { SurveyService } from './survey.service';

@Component({
  selector: 'app-survey-editor',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './survey-editor.component.html',
  styleUrl: './survey-editor.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SurveyEditorComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly surveysApi = inject(SurveyService);

  readonly question = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(5), Validators.maxLength(300)],
  });
  readonly options = new FormArray<FormControl<string>>([]);
  readonly form = new FormGroup({
    question: this.question,
    options: this.options,
  });
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly totalVotes = signal(0);

  private surveyId: string | null = null;
  private optionIds: Array<string | undefined> = [];

  get isEditing(): boolean {
    return this.surveyId !== null;
  }

  ngOnInit(): void {
    this.surveyId = this.route.snapshot.paramMap.get('id');
    if (!this.surveyId) {
      this.addOption();
      this.addOption();
      return;
    }

    this.loading.set(true);
    this.surveysApi.getAdminSurvey(this.surveyId).subscribe({
      next: (survey) => {
        this.question.setValue(survey.question);
        this.totalVotes.set(survey.totalVotes);
        this.options.clear();
        this.optionIds = [];
        for (const option of survey.options) {
          this.options.push(this.createOptionControl(option.text));
          this.optionIds.push(option.id);
        }
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(apiErrorMessage(error, 'Не вдалося завантажити опитування.'));
        this.loading.set(false);
      },
    });
  }

  addOption(): void {
    if (this.options.length >= 10) return;
    this.options.push(this.createOptionControl(''));
    this.optionIds.push(undefined);
  }

  removeOption(index: number): void {
    if (this.options.length <= 2) return;
    this.options.removeAt(index);
    this.optionIds.splice(index, 1);
  }

  save(): void {
    if (this.form.invalid || this.saving() || this.totalVotes() > 0) {
      this.form.markAllAsTouched();
      return;
    }

    const question = this.question.value.trim();
    const options = this.options.controls.map((control) => control.value.trim());
    if (new Set(options.map((option) => option.toLocaleLowerCase())).size !== options.length) {
      this.error.set('Варіанти відповіді не мають повторюватися.');
      return;
    }

    this.error.set(null);
    this.saving.set(true);
    if (this.surveyId) {
      const request: UpdateSurveyRequest = {
        question,
        options: options.map((text, index) => {
          const id = this.optionIds[index];
          return id ? { id, text } : { text };
        }),
      };
      this.surveysApi.updateSurvey(this.surveyId, request).subscribe({
        next: () => this.router.navigate(['/']),
        error: (error: unknown) => this.handleSaveError(error),
        complete: () => this.saving.set(false),
      });
      return;
    }

    this.surveysApi.createSurvey({ question, options }).subscribe({
      next: () => this.router.navigate(['/']),
      error: (error: unknown) => this.handleSaveError(error),
      complete: () => this.saving.set(false),
    });
  }

  private createOptionControl(value: string): FormControl<string> {
    return new FormControl(value, {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    });
  }

  private handleSaveError(error: unknown): void {
    this.error.set(apiErrorMessage(error, 'Не вдалося зберегти опитування.'));
    this.saving.set(false);
  }
}
