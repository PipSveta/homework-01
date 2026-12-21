import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { adminGuard, authGuard } from './auth/auth.guards';
import { SurveyDetailComponent } from './surveys/survey-detail.component';
import { SurveyEditorComponent } from './surveys/survey-editor.component';
import { SurveyListComponent } from './surveys/survey-list.component';
import { SurveyResultsComponent } from './surveys/survey-results.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'surveys/new', component: SurveyEditorComponent, canActivate: [adminGuard] },
  { path: 'surveys/:id/edit', component: SurveyEditorComponent, canActivate: [adminGuard] },
  { path: 'surveys/:publicId/results', component: SurveyResultsComponent, canActivate: [authGuard] },
  { path: 'surveys/:publicId', component: SurveyDetailComponent, canActivate: [authGuard] },
  { path: '', component: SurveyListComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
