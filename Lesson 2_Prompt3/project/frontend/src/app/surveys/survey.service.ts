import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  AdminSurvey,
  CreateSurveyRequest,
  PublicSurvey,
  SurveyResults,
  SurveySummary,
  UpdateSurveyRequest,
} from '../model/survey';

@Injectable({ providedIn: 'root' })
export class SurveyService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiBaseUrl}/surveys`;

  getUserSurveys(): Observable<SurveySummary[]> {
    return this.http.get<SurveySummary[]>(`${this.apiUrl}/list`);
  }

  getAdminSurveys(): Observable<SurveySummary[]> {
    return this.http.get<SurveySummary[]>(this.apiUrl);
  }

  getPublicSurvey(publicId: string): Observable<PublicSurvey> {
    return this.http.get<PublicSurvey>(`${this.apiUrl}/public/${encodeURIComponent(publicId)}`);
  }

  getAdminSurvey(id: string): Observable<AdminSurvey> {
    return this.http.get<AdminSurvey>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }

  getResults(publicId: string): Observable<SurveyResults> {
    return this.http.get<SurveyResults>(`${this.apiUrl}/public/${encodeURIComponent(publicId)}/results`);
  }

  vote(publicId: string, optionId: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(
      `${this.apiUrl}/public/${encodeURIComponent(publicId)}/vote`,
      { optionId },
    );
  }

  createSurvey(request: CreateSurveyRequest): Observable<AdminSurvey> {
    return this.http.post<AdminSurvey>(this.apiUrl, request);
  }

  updateSurvey(id: string, request: UpdateSurveyRequest): Observable<AdminSurvey> {
    return this.http.put<AdminSurvey>(`${this.apiUrl}/${encodeURIComponent(id)}`, request);
  }

  deleteSurvey(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(id)}`);
  }
}
