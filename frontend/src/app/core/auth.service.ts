import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, tap } from 'rxjs';
import { API_URL, AuthResponse, User } from './models';

export const TOKEN_KEY = 'codequest_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly user = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.token() !== null);
  readonly sessionExpired = signal(false);

  constructor() {
    if (this.token()) {
      // Un fallo de red no debe cerrar la sesión; solo un token inválido lo hace.
      this.refresh().subscribe({
        error: (error) => {
          if (error.status === 401) this.clearSession();
        },
      });
    }
  }

  hasToken(): boolean {
    return this.token() !== null;
  }

  login(identifier: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/login`, { identifier, password })
      .pipe(tap((response) => this.startSession(response)));
  }

  register(username: string, email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/auth/register`, { username, email, password })
      .pipe(tap((response) => this.startSession(response)));
  }

  verifyRecoveryKey(username: string, email: string, recoveryKey: string): Observable<{ message: string; userId: number }> {
    return this.http.post<{ message: string; userId: number }>(`${API_URL}/auth/recovery/key`, {
      username,
      email,
      recoveryKey,
    });
  }

  resetPasswordWithKey(
    username: string,
    email: string,
    recoveryKey: string,
    newPassword: string,
  ): Observable<{ message: string; recoveryKey?: string }> {
    return this.http.post<{ message: string; recoveryKey?: string }>(
      `${API_URL}/auth/recovery/reset-with-key`,
      {
        username,
        email,
        recoveryKey,
        newPassword,
      },
    );
  }

  refresh(): Observable<User> {
    return this.http.get<User>(`${API_URL}/users/me`).pipe(tap((user) => this.user.set(user)));
  }

  ensureUser(): Observable<User> {
    const current = this.user();
    return current ? of(current) : this.refresh();
  }

  choosePath(pathId: number): Observable<User> {
    return this.http
      .put<User>(`${API_URL}/users/me/path`, { pathId })
      .pipe(tap((user) => this.user.set(user)));
  }

  setUser(user: User): void {
    this.user.set(user);
  }

  logout(): void {
    this.sessionExpired.set(false);
    this.clearSession();
    this.router.navigateByUrl('/login');
  }

  expireSession(): void {
    this.clearSession();
    this.sessionExpired.set(true);
    this.router.navigateByUrl('/login');
  }

  private startSession(response: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, response.token);
    this.token.set(response.token);
    this.user.set(response.user);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    this.user.set(null);
  }
}
