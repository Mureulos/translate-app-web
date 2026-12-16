import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { LanguageService } from '@core/services/language.service';
import { Language } from '@core/types/language.interface';
import { LoginResponse } from '@core/types/responses/auth-response.interface';
import { UtilsService } from '@shared/utils.service';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CarouselModule } from 'primeng/carousel';
import { InputTextModule } from 'primeng/inputtext';
import { Select, SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { catchError, finalize, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ButtonModule,
    ReactiveFormsModule,
    ToastModule,
    InputTextModule,
    CarouselModule,
    SelectModule,
    Select
],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private _authService = inject(AuthService);
  private _messageService = inject(MessageService);
  private _router = inject(Router);
  private _utilsService = inject(UtilsService);
  private _languageService = inject(LanguageService);

  public languages = toSignal(
    this._languageService.getLanguages().pipe(
      map((res) => res.response),
      catchError(() => {
        this._messageService.add({
          severity: 'error',
          summary: 'Failed connection',
          detail: 'Unable to load the list of languages.',
        });
        return of([] as Language[]);
      }),
    ),
    { initialValue: [] as Language[] },
  );

  public authScreens = [1, 2];
  public activePage: number = 0;

  /** true depois que a senha foi aceita e a API pediu o código do MFA. */
  protected mfaRequired = signal(false);

  protected loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
    mfaCode: new FormControl(''),
  });

  protected registerForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required]),
    lastName: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(72),
      // Pelo menos uma letra e um número (mesma regra da API)
      Validators.pattern(/^(?=.*[A-Za-zÀ-ÿ])(?=.*\d).+$/),
    ]),
    confirmPassword: new FormControl('', [Validators.required]),
    defaultLanguage: new FormControl(null, [Validators.required]),
  });

  onSubmitLogin(): void {
    if (this.loginForm.invalid) {
      this._messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Preencha os campos corretamente.',
      });
      return;
    }

    const { email, password, mfaCode } = this.loginForm.value;
    if (this.mfaRequired() && !/^\d{6}$/.test(mfaCode ?? '')) {
      this._messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Digite o código de 6 dígitos do app autenticador.',
      });
      return;
    }

    this._utilsService.show();

    this._authService
      .login({ email, password, mfaCode: this.mfaRequired() ? mfaCode : undefined })
      .pipe(finalize(() => this._utilsService.hide()))
      .subscribe({
        next: (response: LoginResponse) => {
          if (response?.mfaRequired) {
            this.mfaRequired.set(true);
            this._messageService.add({
              severity: 'info',
              summary: 'Verificação em duas etapas',
              detail: 'Digite o código do seu app autenticador.',
            });
            return;
          }

          if (response?.token) this._authService.setToken(response.token);

          this.mfaRequired.set(false);
          this.loginForm.reset();
          this._messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Login successful',
          });
          this._router.navigate(['']);
        },
        error: (error) => {
          this.loginForm.patchValue({ mfaCode: '' });
          this._messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: error?.error?.detail ?? 'Não foi possível entrar.',
          });
        },
      });
  }

  onSubmitRegister(): void {
    if (this.registerForm.valid) {
      const formValues = this.registerForm.value;

      if (formValues.password !== formValues.confirmPassword) {
        this._messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'As senhas não coincidem.',
        });
        return;
      }

      const registerPayload = {
        name: formValues.name,
        lastName: formValues.lastName,
        email: formValues.email,
        password: formValues.password,
        defaultLanguage: formValues.defaultLanguage,
      };

      this._utilsService.show();

      this._authService
        .signin(registerPayload)
        .pipe(
          switchMap(() =>
            this._authService.login({
              email: formValues.email,
              password: formValues.password,
            }),
          ),
          finalize(() => this._utilsService.hide()),
        )
        .subscribe({
          next: (response: LoginResponse) => {
            if (response && response.token) {
              this._authService.setToken(response.token);
            }
            this._messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Conta criada e login realizado com sucesso!',
            });
            this._router.navigate(['']);
          },
          error: (error) => {
            this._messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: error?.error?.detail ?? 'Falha ao registrar ou efetuar login.',
            });
          },
        });
    } else {
      this._messageService.add({
        severity: 'warn',
        summary: 'Atenção',
        detail: 'Preencha todos os campos corretamente.',
      });
      this.registerForm.markAllAsTouched();
    }
  }
}
