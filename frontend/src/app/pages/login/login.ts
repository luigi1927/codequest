import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/game.service';

type Mode = 'login' | 'register' | 'recovery';
type RecoveryStep = 'request' | 'verify' | 'reset';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="flex min-h-screen items-center justify-center px-4 py-10">
      <div class="card grid w-full max-w-4xl overflow-hidden lg:grid-cols-[1fr_1.1fr]">
        <section
          class="relative hidden flex-col justify-between overflow-hidden bg-[#0a0722] p-8 text-white lg:flex"
        >
          <div class="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-brand/50 blur-3xl"></div>
          <div class="pointer-events-none absolute -right-16 top-1/3 h-56 w-56 rounded-full bg-sky/30 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-20 left-1/4 h-56 w-56 rounded-full bg-candy/30 blur-3xl"></div>
          <div
            class="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(124,58,237,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.12)_1px,transparent_1px)] [background-size:36px_36px] opacity-70 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_78%)]"
          ></div>

          <div class="relative">
            <p class="font-display text-2xl font-extrabold">
              ⚔️ Code<span class="neon-text">Quest</span>
            </p>
            <p class="mt-1 text-sm font-bold text-white/60">Aprende a programar como un héroe</p>
          </div>

          <div class="relative mx-auto my-6 w-64">
            <div class="absolute inset-0 animate-pulse rounded-full bg-white/10 blur-2xl"></div>
            <span class="float-rune absolute -left-6 top-2 font-mono text-3xl font-black text-sun">;</span>
            <span class="float-rune absolute -right-4 top-10 font-mono text-xl font-black text-mint" style="animation-delay: 0.8s">&#123; &#125;</span>
            <span class="float-rune absolute -left-10 bottom-14 font-mono text-xl font-black text-sky" style="animation-delay: 1.6s">=&gt;</span>
            <span class="float-rune absolute -right-8 bottom-4 font-mono text-2xl font-black text-candy" style="animation-delay: 2.2s">( )</span>
            <img
              src="/avatars/mago.svg"
              alt="Mago del código"
              class="bob relative w-full drop-shadow-[0_12px_0_rgba(0,0,0,0.18)]"
            />
          </div>

          <ul class="relative space-y-2 text-sm font-bold">
            <li class="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur">
              🗺️ Elige lenguaje y arquitectura
            </li>
            <li class="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur">
              🪙 Monedas, cofres y misiones
            </li>
            <li class="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 backdrop-blur">
              🏆 Rangos, logros y ranking
            </li>
          </ul>
        </section>

        <section class="p-6 sm:p-10">
          <div class="mb-6 lg:hidden">
            <p class="font-display text-xl font-extrabold">⚔️ CodeQuest</p>
          </div>

          <div class="mb-6 grid grid-cols-2 gap-1 rounded-2xl border-[3px] border-ink/10 bg-indigo-50 p-1">
            <button
              type="button"
              (click)="switchMode('login')"
              [class]="mode() === 'login' ? 'bg-white text-brand shadow-[0_2px_0_rgba(36,26,74,0.15)]' : 'text-ink/50'"
              class="rounded-xl px-3 py-2 font-display text-sm font-extrabold transition"
            >
              Ingresar
            </button>
            <button
              type="button"
              (click)="switchMode('register')"
              [class]="mode() === 'register' ? 'bg-white text-brand shadow-[0_2px_0_rgba(36,26,74,0.15)]' : 'text-ink/50'"
              class="rounded-xl px-3 py-2 font-display text-sm font-extrabold transition"
            >
              Crear cuenta
            </button>
          </div>

          <h1 class="text-3xl">
            {{
              mode() === 'login'
                ? '¡Bienvenido de vuelta!'
                : mode() === 'register'
                  ? '¡Empieza tu aventura!'
                  : 'Recupera tu acceso'
            }}
          </h1>
          <p class="mt-1 text-sm font-semibold text-ink/55">
            {{
              mode() === 'login'
                ? 'Tu héroe te estaba esperando.'
                : mode() === 'register'
                  ? 'Elige tu nombre de héroe y entra al castillo.'
                  : 'Te ayudaremos a recuperar tu contraseña en unos pasos.'
            }}
          </p>

          <form class="mt-6 space-y-4" (ngSubmit)="submit()">
            @if (mode() === 'recovery') {
              <div>
                <label class="label" for="recovery-username">Usuario</label>
                <input
                  id="recovery-username"
                  name="recovery-username"
                  class="input"
                  [(ngModel)]="recoveryUsername"
                  placeholder="luna_dev"
                  autocomplete="username"
                />
              </div>
              <div>
                <label class="label" for="recovery-email">Email de la cuenta</label>
                <input
                  id="recovery-email"
                  name="recovery-email"
                  type="email"
                  class="input"
                  [(ngModel)]="recoveryEmail"
                  placeholder="heroe@castillo.com"
                  autocomplete="email"
                />
              </div>

              <div>
                <label class="label" for="recovery-key">Clave de recuperación</label>
                <input
                  id="recovery-key"
                  name="recovery-key"
                  class="input uppercase"
                  [(ngModel)]="recoveryCode"
                  placeholder="KQ-AB12-CD34"
                  autocomplete="off"
                />
              </div>

              @if (recoveryStep() === 'reset') {
                <div>
                  <label class="label" for="new-password">Nueva contraseña</label>
                  <div class="relative">
                    <input
                      id="new-password"
                      name="new-password"
                      [type]="showPassword() ? 'text' : 'password'"
                      class="input pr-12"
                      [(ngModel)]="newPassword"
                      placeholder="Mínimo 6 caracteres"
                      autocomplete="new-password"
                    />
                    <button
                      type="button"
                      class="absolute inset-y-1.5 right-2 flex items-center justify-center rounded-lg border border-ink/10 bg-white/80 px-2 text-xs font-extrabold text-ink/70 transition hover:text-brand"
                      (click)="togglePasswordVisibility()"
                      [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                    >
                      {{ showPassword() ? '🙈' : '👁️' }}
                    </button>
                  </div>
                </div>
              }

              <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" class="text-xs font-extrabold text-brand transition hover:text-violet-700" (click)="backToLogin()">
                  ← Volver al login
                </button>
                <button
                  type="button"
                  class="btn btn-primary sm:w-auto"
                  [disabled]="loading()"
                  (click)="
                    recoveryStep() === 'request'
                      ? checkRecoveryKey()
                      : resetPasswordWithRecoveryKey()
                  "
                >
                  @if (loading()) {
                    <span class="animate-pulse">Procesando…</span>
                  } @else {
                    {{ recoveryStep() === 'request' ? 'Validar clave' : 'Actualizar contraseña' }}
                  }
                </button>
              </div>
            } @else {
              @if (mode() === 'register') {
                <div>
                  <label class="label" for="username">Nombre de héroe</label>
                  <input
                    id="username"
                    name="username"
                    class="input"
                    [(ngModel)]="username"
                    placeholder="p. ej. luna_dev"
                    autocomplete="username"
                  />
                </div>
                <div>
                  <label class="label" for="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    class="input"
                    [(ngModel)]="email"
                    placeholder="heroe@castillo.com"
                    autocomplete="email"
                  />
                </div>
              } @else {
                <div>
                  <label class="label" for="identifier">Usuario o email</label>
                  <input
                    id="identifier"
                    name="identifier"
                    class="input"
                    [(ngModel)]="identifier"
                    placeholder="luna_dev"
                    autocomplete="username"
                  />
                </div>
              }

              <div>
                <label class="label" for="password">Contraseña</label>
                <div class="relative">
                  <input
                    id="password"
                    name="password"
                    [type]="showPassword() ? 'text' : 'password'"
                    class="input pr-12"
                    [(ngModel)]="password"
                    placeholder="Mínimo 6 caracteres"
                    [autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
                  />
                  <button
                    type="button"
                    class="absolute inset-y-1.5 right-2 flex items-center justify-center rounded-lg border border-ink/10 bg-white/80 px-2 text-xs font-extrabold text-ink/70 transition hover:text-brand"
                    (click)="togglePasswordVisibility()"
                    [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  >
                    {{ showPassword() ? '🙈' : '👁️' }}
                  </button>
                </div>
              </div>

              @if (mode() === 'login') {
                <div class="flex items-center justify-end">
                  <button
                    type="button"
                    class="text-xs font-extrabold text-brand transition hover:text-violet-700"
                    (click)="recoverAccount()"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              }

              <button type="submit" class="btn btn-primary w-full" [disabled]="loading()">
                @if (loading()) {
                  <span class="animate-pulse">Invocando…</span>
                } @else {
                  {{ mode() === 'login' ? 'Entrar al castillo' : 'Crear mi héroe' }} →
                }
              </button>
            }

            @if (recoveryNotice()) {
              <p class="rounded-2xl border-[3px] border-sky-200 bg-sky-50 px-4 py-3 text-sm font-bold text-sky-800">
                🔐 {{ recoveryNotice() }}
              </p>
            }

            @if (error()) {
              <p class="pop-in rounded-2xl border-[3px] border-rose-300 bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700">
                ⚠️ {{ error() }}
              </p>
            }
          </form>
        </section>
      </div>
    </div>
  `,
})
export class LoginPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly mode = signal<Mode>('login');
  readonly recoveryStep = signal<RecoveryStep>('request');
  readonly error = signal('');
  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly recoveryNotice = signal('');

  username = '';
  email = '';
  identifier = '';
  password = '';
  recoveryEmail = '';
  recoveryCode = '';
  newPassword = '';
  recoveryUsername = '';

  ngOnInit(): void {
    if (this.auth.hasToken()) {
      this.router.navigateByUrl('/dashboard');
      return;
    }

    if (this.auth.sessionExpired()) {
      this.error.set('Tu sesión expiró o la cuenta ya no existe. Vuelve a entrar.');
      this.auth.sessionExpired.set(false);
    }
  }

  switchMode(mode: Mode): void {
    this.mode.set(mode);
    this.error.set('');
    this.recoveryNotice.set('');
    if (mode !== 'recovery') {
      this.recoveryStep.set('request');
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((value) => !value);
  }

  recoverAccount(): void {
    this.mode.set('recovery');
    this.recoveryStep.set('request');
    this.error.set('');
    this.recoveryNotice.set('Introduce tu usuario, email y la clave de recuperación.');
  }

  backToLogin(): void {
    this.mode.set('login');
    this.recoveryStep.set('request');
    this.error.set('');
    this.recoveryNotice.set('');
  }

  checkRecoveryKey(): void {
    const username = this.recoveryUsername.trim();
    const email = this.recoveryEmail.trim();
    const recoveryKey = this.recoveryCode.trim();

    if (!username || !email || !recoveryKey) {
      this.error.set('Escribe tu usuario, email y la clave de recuperación.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.verifyRecoveryKey(username, email, recoveryKey).subscribe({
      next: () => {
        this.loading.set(false);
        this.recoveryStep.set('reset');
        this.recoveryNotice.set('Clave verificada. Ahora crea tu nueva contraseña.');
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      },
    });
  }

  resetPasswordWithRecoveryKey(): void {
    const username = this.recoveryUsername.trim();
    const email = this.recoveryEmail.trim();
    const recoveryKey = this.recoveryCode.trim();

    if (!username || !email || !recoveryKey || this.newPassword.length < 6) {
      this.error.set('Completa usuario, email, clave y una contraseña nueva con al menos 6 caracteres.');
      return;
    }

    this.loading.set(true);
    this.error.set('');

    this.auth.resetPasswordWithKey(username, email, recoveryKey, this.newPassword).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.recoveryNotice.set(
          response.recoveryKey
            ? `Contraseña actualizada. Tu nueva clave de recuperación es ${response.recoveryKey}. Guárdala en un lugar seguro.`
            : 'Contraseña actualizada correctamente. Ya puedes volver a iniciar sesión.',
        );
        this.recoveryStep.set('request');
        this.recoveryUsername = '';
        this.recoveryEmail = '';
        this.recoveryCode = '';
        this.newPassword = '';
        this.mode.set('login');
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      },
    });
  }

  submit(): void {
    this.error.set('');

    if (this.mode() === 'register') {
      if (!this.username.trim() || !this.email.trim() || this.password.length < 6) {
        this.error.set('Completa todos los campos. La contraseña necesita 6 caracteres o más.');
        return;
      }
    } else if (!this.identifier.trim() || !this.password) {
      this.error.set('Escribe tu usuario/email y tu contraseña.');
      return;
    }

    this.loading.set(true);
    const request =
      this.mode() === 'register'
        ? this.auth.register(this.username.trim(), this.email.trim(), this.password)
        : this.auth.login(this.identifier.trim(), this.password);

    request.subscribe({
      next: (response) => {
        this.loading.set(false);
        this.router.navigateByUrl(response.user.pathId ? '/dashboard' : '/choose-path');
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(errorMessage(error));
      },
    });
  }
}
