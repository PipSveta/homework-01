import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, signal, inject } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import type { AuthUser } from '../model/auth-user';
import type { AuthResponse } from '../model/auth-response';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private static readonly STORAGE_KEY = 'auth_token';
  private static readonly USER_STORAGE_KEY = 'auth_user';

  readonly token = signal<string | null>(AuthService.readStoredToken());
  readonly currentUser = signal<AuthUser | null>(AuthService.readStoredUser());

  isAuthenticated(): boolean { return !!this.token(); }
  role(): string | null { return this.currentUser()?.role ?? null; }
  isAdmin(): boolean { return this.role() === "admin"; }

  restoreSession() {
    if (!this.token()) return of(undefined);

    return this.http.get<AuthUser>(`${environment.apiBaseUrl}/users/me`).pipe(
      tap((user) => this.setUser({ id: user.id, email: user.email, role: user.role })),
      map(() => undefined),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.logout();
        } else {
          console.error('Не вдалося перевірити збережену сесію:', error);
        }
        return of(undefined);
      }),
    );
  }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, { email, password }).pipe(
      tap((res) => { this.setToken(res.token); this.setUser(res.user); })
    );
  }

  register(email: string, password: string) {
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/register`, { email, password }).pipe(
      tap((res) => { this.setToken(res.token); this.setUser(res.user); })
    );
  }

  logout(): void {
    this.setToken(null);
    this.setUser(null);
  }

  private setToken(token: string | null): void {
    this.token.set(token);
    if (typeof localStorage === 'undefined') return;
    if (token) localStorage.setItem(AuthService.STORAGE_KEY, token);
    else localStorage.removeItem(AuthService.STORAGE_KEY);
  }

  private setUser(user: AuthUser | null): void {
    this.currentUser.set(user);
    if (typeof localStorage === 'undefined') return;
    if (user) localStorage.setItem(AuthService.USER_STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(AuthService.USER_STORAGE_KEY);
  }

  private static readStoredToken(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(AuthService.STORAGE_KEY);
  }

  private static readStoredUser(): AuthUser | null {
    if (typeof localStorage === 'undefined') return null;
    const storedUser = localStorage.getItem(AuthService.USER_STORAGE_KEY);
    if (!storedUser) return null;

    try {
      const user: unknown = JSON.parse(storedUser);
      if (
        typeof user === 'object' &&
        user !== null &&
        'id' in user &&
        typeof user.id === 'string' &&
        'email' in user &&
        typeof user.email === 'string' &&
        'role' in user &&
        (user.role === 'admin' || user.role === 'user')
      ) {
        return { id: user.id, email: user.email, role: user.role };
      }
    } catch (error) {
      console.error('Не вдалося прочитати збережений профіль:', error);
    }

    localStorage.removeItem(AuthService.USER_STORAGE_KEY);
    return null;
  }
}
