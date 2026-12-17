import { Component, effect, inject, model, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '@core/auth/services/auth.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { toDataURL } from 'qrcode';

const CODE_PATTERN = /^\d{6}$/;

/** Liga e desliga a verificação em duas etapas (TOTP) da conta logada. */
@Component({
  selector: 'app-mfa-settings',
  standalone: true,
  imports: [DialogModule, ButtonModule, InputTextModule, ReactiveFormsModule],
  templateUrl: './mfa-settings.component.html',
})
export class MfaSettingsComponent {
  private _authService = inject(AuthService);
  private _messageService = inject(MessageService);

  public visible = model(false);

  protected loading = signal(false);
  protected mfaEnabled = signal<boolean | null>(null);
  protected secret = signal<string | null>(null);
  protected qrCode = signal<string | null>(null);

  protected enableForm = new FormGroup({
    code: new FormControl('', [Validators.required, Validators.pattern(CODE_PATTERN)]),
  });

  protected disableForm = new FormGroup({
    password: new FormControl('', [Validators.required]),
    code: new FormControl('', [Validators.required, Validators.pattern(CODE_PATTERN)]),
  });

  constructor() {
    effect(() => {
      if (this.visible()) this.loadStatus();
    });
  }

  private loadStatus(): void {
    this.secret.set(null);
    this.qrCode.set(null);
    this.enableForm.reset();
    this.disableForm.reset();

    this._authService.me().subscribe({
      next: (user) => this.mfaEnabled.set(user.mfaEnabled),
      error: () => this.mfaEnabled.set(false),
    });
  }

  protected startSetup(): void {
    this.loading.set(true);
    this._authService.mfaSetup().subscribe({
      next: async (res) => {
        this.secret.set(res.secret);
        this.qrCode.set(await toDataURL(res.otpAuthUri, { margin: 1, width: 200 }));
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => this.fail(error),
    });
  }

  protected confirmEnable(): void {
    if (this.enableForm.invalid) return;

    this.loading.set(true);
    this._authService.mfaEnable(this.enableForm.value.code!).subscribe({
      next: () => {
        this.loading.set(false);
        this.mfaEnabled.set(true);
        this.secret.set(null);
        this.qrCode.set(null);
        this._messageService.add({
          severity: 'success',
          summary: '2FA enabled',
          detail: 'Starting with your next sign-in, you will be asked for a code from your authenticator app.',
        });
      },
      error: (error: HttpErrorResponse) => this.fail(error),
    });
  }

  protected confirmDisable(): void {
    if (this.disableForm.invalid) return;

    const { password, code } = this.disableForm.value;
    this.loading.set(true);
    this._authService.mfaDisable(password!, code!).subscribe({
      next: () => {
        this.loading.set(false);
        this.mfaEnabled.set(false);
        this.disableForm.reset();
        this._messageService.add({ severity: 'warn', summary: '2FA disabled', detail: 'Your account now uses only your password.' });
      },
      error: (error: HttpErrorResponse) => this.fail(error),
    });
  }

  private fail(error: HttpErrorResponse): void {
    this.loading.set(false);
    this._messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: error.error?.detail ?? 'Something went wrong. Please try again.',
    });
  }
}
