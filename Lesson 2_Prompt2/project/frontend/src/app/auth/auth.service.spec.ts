import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { AuthUser } from '../model/auth-user';

describe('AuthService', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('restores the saved user profile and role from the API', () => {
    const user: AuthUser = { id: 'user-id', email: 'admin@example.com', role: 'admin' };
    localStorage.setItem('auth_token', 'saved-token');
    const auth = TestBed.inject(AuthService);

    auth.restoreSession().subscribe();

    const request = httpTesting.expectOne(`${environment.apiBaseUrl}/users/me`);
    expect(request.request.method).toBe('GET');
    request.flush({ ...user, history: [] });

    expect(auth.currentUser()).toEqual(user);
    expect(auth.isAdmin()).toBeTrue();
    expect(JSON.parse(localStorage.getItem('auth_user') ?? 'null')).toEqual(user);
  });

  it('clears an expired saved session', () => {
    localStorage.setItem('auth_token', 'expired-token');
    const auth = TestBed.inject(AuthService);

    auth.restoreSession().subscribe();
    httpTesting.expectOne(`${environment.apiBaseUrl}/users/me`).flush(
      { error: 'Invalid token' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(auth.isAuthenticated()).toBeFalse();
    expect(localStorage.getItem('auth_token')).toBeNull();
  });
});
