import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { API_URL } from '@core/tokens/api.token';
import { LoginRequest } from '@core/types/requests/auth-request.interface';
import {
  LoginResponse,
  MfaSetupResponse,
  MfaStatusResponse,
} from '@core/types/responses/auth-response.interface';
import { User } from '@core/types/user.interface';
import { MessageService } from 'primeng/api';
import { Observable, catchError, finalize, map, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly _apiUrl = inject(API_URL);
  private readonly _http = inject(HttpClient);
  private readonly _router = inject(Router);
  private readonly _messageService = inject(MessageService);

  private _autoLogoutTimeout: any;
  private _countdownInterval: any;

  public timeRemaining = signal<number>(0);

  public formattedTimeRemaining = computed(() => {
    const totalSeconds = Math.floor(this.timeRemaining() / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  });

  public signin(authRequest: LoginRequest): Observable<LoginResponse> {
    return this._http.post<LoginResponse>(
      `${this._apiUrl}auth/signin`,
      authRequest,
    );
  }

  public login(authRequest: LoginRequest): Observable<LoginResponse> {
    return this._http.post<LoginResponse>(
      `${this._apiUrl}auth/login`,
      authRequest,
    );
  }

  /** Revoga o token na API (ele deixa de valer na hora) e limpa a sessão local. */
  public logout(): Observable<void> {
    if (!this.getToken()) return of(undefined);

    return this._http.post<unknown>(`${this._apiUrl}auth/logout`, {}).pipe(
      map(() => undefined),
      catchError(() => of(undefined)),
      finalize(() => this.clearToken()),
    );
  }

  public me(): Observable<User> {
    return this._http
      .get<{ response: User }>(`${this._apiUrl}user/me`)
      .pipe(map((res) => res.response));
  }

  public mfaSetup(): Observable<MfaSetupResponse> {
    return this._http.post<MfaSetupResponse>(`${this._apiUrl}auth/mfa/setup`, {});
  }

  public mfaEnable(code: string): Observable<MfaStatusResponse> {
    return this._http.post<MfaStatusResponse>(`${this._apiUrl}auth/mfa/enable`, { code });
  }

  public mfaDisable(password: string, code: string): Observable<MfaStatusResponse> {
    return this._http.post<MfaStatusResponse>(`${this._apiUrl}auth/mfa/disable`, { password, code });
  }

  public setToken(token: string): void {
    localStorage.setItem('token', token);
    this.startTokenTimer(token);
  }

  public getToken(): string | null {
    return localStorage.getItem('token');
  }

  private isTokenExpired(token: string): boolean {
    if (!token) return true;

    try {
      const payload = token.split('.')[1];
      const decodedPayload = window.atob(payload);
      const parsedPayload = JSON.parse(decodedPayload);

      const expirationDate = parsedPayload.exp * 1000;
      const now = Date.now();

      return now >= expirationDate;
    } catch (e) {
      return true;
    }
  }

  public isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    if (this.isTokenExpired(token)) {
      this.clearToken();
      return false;
    }

    return true;
  }

  public clearToken(): void {
    localStorage.removeItem('token');
    this.stopTokenTimer();
  }

  public startTokenTimer(token: string): void {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));

      const expDate = payload.exp * 1000;
      const timeUntilExpiration = expDate - new Date().getTime();

      if (timeUntilExpiration > 0) {
        this._autoLogoutTimeout = setTimeout(() => {
          this.autoLogout();
        }, timeUntilExpiration);

        this.timeRemaining.set(timeUntilExpiration);
        this._countdownInterval = setInterval(() => {
          const remaining = expDate - new Date().getTime();
          if (remaining > 0) {
            this.timeRemaining.set(remaining);
          } else {
            this.timeRemaining.set(0);
            clearInterval(this._countdownInterval);
          }
        }, 1000);
      } else {
        this.autoLogout();
      }
    } catch (e) {
      console.error('Failed to parse the token', e);
      this.autoLogout();
    }
  }

  private stopTokenTimer(): void {
    if (this._autoLogoutTimeout) clearTimeout(this._autoLogoutTimeout);
    if (this._countdownInterval) clearInterval(this._countdownInterval);
    this.timeRemaining.set(0);
  }

  private autoLogout(): void {
    this.clearToken();
    this._router.navigate(['/login']);
    this._messageService.add({
      severity: 'warn',
      summary: 'Session expired',
      detail: 'Your session expired for security reasons. Please sign in again.',
    });
  }
}
