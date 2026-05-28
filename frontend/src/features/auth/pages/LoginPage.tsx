import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/features/auth/services/authService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { accounts, isDemoLoginEnabled, type AccountRole } from '@/features/auth/constants/accounts';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Select } from '@/components/ui/Select';
import { useTheme } from '@/app/providers/ThemeProvider';

export function LoginPage() {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();
  const isRtl = i18n.resolvedLanguage !== 'en';
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<AccountRole | ''>('');
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  const [pendingLoginEmail, setPendingLoginEmail] = useState('');
  const [twoFactorHint, setTwoFactorHint] = useState('');
  const [twoFactorPreviewCode, setTwoFactorPreviewCode] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRoleChange = (role: AccountRole) => {
    if (!isDemoLoginEnabled) return;
    setSelectedRole(role);
    const account = accounts[role];
    if (account) {
      setEmail(account.email);
      setPassword(account.password);
    }
  };

  const selectedAccount = isDemoLoginEnabled && selectedRole ? accounts[selectedRole] : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const loginEmail = email || selectedAccount?.email || '';
      const loginPassword = password || selectedAccount?.password || '';
      const response = await authService.login({
        email: loginEmail,
        password: loginPassword,
        role: isDemoLoginEnabled && selectedRole ? selectedRole : undefined
      });
      const twoFactorPayload = response?.data;
      if (twoFactorPayload?.twoFactorRequired) {
        setTwoFactorRequired(true);
        setPendingLoginEmail(loginEmail);
        setTwoFactorCode('');
        setTwoFactorHint(twoFactorPayload?.challenge?.phoneMasked || '');
        setTwoFactorPreviewCode(twoFactorPayload?.challenge?.codePreview || '');
        setError('');
        return;
      }

      const payload = response?.data;
      const accessToken = payload?.tokens?.accessToken ?? payload?.token;
      const refreshToken = payload?.tokens?.refreshToken ?? payload?.refreshToken ?? null;

      if (!payload || payload.success !== true || !accessToken || !payload.user) {
        throw new Error('Invalid login response');
      }

      setAuth(payload.user, accessToken, refreshToken, rememberMe);
      queryClient.clear();
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      const axiosMessage =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof (error as { response?: { data?: { message?: unknown } } }).response?.data?.message === 'string'
          ? (error as { response: { data: { message: string } } }).response.data.message
          : '';
      const fallbackMessage = error instanceof Error ? error.message : '';
      setError(axiosMessage || fallbackMessage || t('login_error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyTwoFactor = async () => {
    if (!twoFactorCode.trim()) {
      setError(t('common.required_field', { defaultValue: 'Required field' }));
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      const response = await authService.verifyLoginTwoFactor({
        email: pendingLoginEmail || email || selectedAccount?.email || '',
        code: twoFactorCode.trim()
      });

      const payload = response?.data;
      const accessToken = payload?.tokens?.accessToken ?? payload?.token;
      const refreshToken = payload?.tokens?.refreshToken ?? payload?.refreshToken ?? null;
      if (!payload || payload.success !== true || !accessToken || !payload.user) {
        throw new Error('Invalid login response');
      }

      setAuth(payload.user, accessToken, refreshToken, rememberMe);
      queryClient.clear();
      navigate('/dashboard', { replace: true });
    } catch (error: unknown) {
      const axiosMessage =
        typeof error === 'object' &&
        error !== null &&
        'response' in error &&
        typeof (error as { response?: { data?: { message?: unknown } } }).response?.data?.message === 'string'
          ? (error as { response: { data: { message: string } } }).response.data.message
          : '';
      const fallbackMessage = error instanceof Error ? error.message : '';
      setError(axiosMessage || fallbackMessage || t('login_error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`relative min-h-screen overflow-hidden px-4 py-10 ${
      isDark
        ? 'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.14),_transparent_34%),linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.92))]'
        : 'bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.16),_transparent_32%),linear-gradient(135deg,rgba(248,250,252,0.98),rgba(226,232,240,0.96))]'
    }`}>
      <div className="login-ambient" aria-hidden="true">
        <span className="login-ambient-wave" />
        <span className="login-ambient-orb login-ambient-orb-1" />
        <span className="login-ambient-orb login-ambient-orb-2" />
        <span className="login-ambient-orb login-ambient-orb-3" />
        <span className="login-ambient-orb login-ambient-orb-4" />
      </div>
      <div className={`absolute inset-0 [background-image:linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] [background-size:32px_32px] ${isDark ? 'opacity-40' : 'opacity-70'}`} />
      <div className="login-page-split relative mx-auto w-full">
        <div className="login-form-column">
        <Card className={`login-form-panel surface-elevated relative z-10 w-full max-w-md shrink-0 overflow-visible border p-8 backdrop-blur-xl ${
          isDark
            ? 'border-white/10 bg-slate-950/80 shadow-[0_30px_120px_rgba(15,23,42,0.5)]'
            : 'border-slate-200/80 bg-white/85 shadow-[0_24px_80px_rgba(15,23,42,0.12)]'
        }`}>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div className={`inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl border p-2 ${isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-100/80'}`}>
              <ThemeToggle className="shrink-0" />
              <LanguageSwitcher compact />
            </div>
            <Button type="button" variant="ghost" size="sm" className="gap-2" onClick={() => navigate('/')}>
              <ArrowLeft className="h-4 w-4" />
              {t('common.back_to_home', { defaultValue: 'Back to Main' })}
            </Button>
          </div>

          <div className="space-y-3 text-center">
            <p className={`mx-auto inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] ${
              isDark ? 'border-cyan-300/30 bg-cyan-400/10 text-cyan-200' : 'border-sky-200 bg-sky-50 text-sky-700'
            }`}>
              {t('auth.secure_login_portal', { defaultValue: 'Secure Login Portal' })}
            </p>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-300">{t('common.welcome')}</p>
            <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{t('common.login_title')}</h1>
            <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{t('common.login_description')}</p>
          </div>

          {!twoFactorRequired ? (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {isDemoLoginEnabled && (
              <div className="space-y-2">
                <label htmlFor="role" className={`block text-sm font-medium ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>{t('common.select_role')}</label>
                <Select
                  id="role"
                  value={selectedRole}
                  placeholder={t('common.choose_role')}
                  options={Object.entries(accounts).map(([role, account]) => ({
                    value: role,
                    label: `${account.name} (${t(`common.${role}`)})`
                  }))}
                  onChange={(value) => handleRoleChange(value as AccountRole)}
                />
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('common.login_role_help')}</p>
              </div>
            )}

            <div className="space-y-2">
              <label htmlFor="email" className={`block text-sm font-medium ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>{t('common.email')}</label>
              <Input
                id="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                placeholder={t('common.login_placeholder_email')}
                className="bg-white/5"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className={`block text-sm font-medium ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>{t('common.password')}</label>
              <div className="relative">
                <Input
                  id="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  placeholder={t('common.login_placeholder_password')}
                  className={`bg-white/5 ${isRtl ? 'pl-12' : 'pr-12'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`absolute inset-y-0 ${isRtl ? 'left-0 pl-4' : 'right-0 pr-4'} flex items-center transition ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <label className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
              isDark ? 'border-white/10 bg-white/5 text-slate-200' : 'border-slate-200 bg-white/80 text-slate-700'
            }`}>
              <span className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-slate-900 text-sky-400 focus:ring-sky-400"
                />
                <span>{t('auth.remember_me', { defaultValue: 'Remember Me' })}</span>
              </span>
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{rememberMe ? t('auth.persistent_login', { defaultValue: 'Persistent login' }) : t('auth.session_only', { defaultValue: 'Session only' })}</span>
            </label>

            {error && <p className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

            <Button type="submit" className="w-full justify-center gap-2" disabled={isSubmitting}>
              <LogIn className="h-5 w-5" /> {isSubmitting ? t('common.loading') : t('common.sign_in')}
            </Button>
          </form>
          ) : (
          <div className="mt-8 space-y-6">
            <div className={`rounded-2xl border px-4 py-3 text-sm ${isDark ? 'border-cyan-300/30 bg-cyan-500/10 text-cyan-100' : 'border-sky-200 bg-sky-50 text-sky-700'}`}>
              {t('auth.two_factor_prompt', { defaultValue: 'Enter the 6-digit verification code to complete sign in.' })}
              {twoFactorHint ? ` (${twoFactorHint})` : ''}
            </div>
            {twoFactorPreviewCode ? (
              <div className={`rounded-2xl border px-4 py-3 text-xs ${isDark ? 'border-amber-300/30 bg-amber-500/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-700'}`}>
                {t('auth.dev_preview_code', { defaultValue: 'Development preview code' })}: <span className="font-semibold tracking-[0.2em]">{twoFactorPreviewCode}</span>
              </div>
            ) : null}

            <div className="space-y-2">
              <label htmlFor="twoFactorCode" className={`block text-sm font-medium ${isDark ? 'text-slate-100' : 'text-slate-700'}`}>
                {t('auth.verification_code', { defaultValue: 'Verification Code' })}
              </label>
              <Input
                id="twoFactorCode"
                value={twoFactorCode}
                onChange={(event) => setTwoFactorCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                inputMode="numeric"
                placeholder="123456"
                className="bg-white/5 text-center tracking-[0.45em]"
              />
            </div>

            {error && <p className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

            <div className="flex flex-wrap gap-3">
              <Button type="button" className="flex-1 justify-center gap-2" disabled={isSubmitting} onClick={handleVerifyTwoFactor}>
                <LogIn className="h-5 w-5" />
                {isSubmitting ? t('common.loading') : t('auth.verify_and_sign_in', { defaultValue: 'Verify and Sign In' })}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setTwoFactorRequired(false);
                  setTwoFactorCode('');
                  setPendingLoginEmail('');
                  setTwoFactorHint('');
                  setTwoFactorPreviewCode('');
                  setError('');
                }}
              >
                {t('common.back', { defaultValue: 'Back' })}
              </Button>
            </div>
          </div>
          )}

          <div className={`mt-6 space-y-3 text-center text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            <p>
              <span>{t('auth.no_account', { defaultValue: "Don't have an account?" })} </span>
              <Link to="/register" className={`font-semibold transition ${isDark ? 'text-sky-300 hover:text-sky-200' : 'text-sky-700 hover:text-sky-900'}`}>
                {t('auth.register_here', { defaultValue: 'Register here' })}
              </Link>
            </p>
            <p className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <Link to="/privacy" className="underline-offset-2 hover:underline">{t('legal.privacy_title')}</Link>
              <span aria-hidden="true">·</span>
              <Link to="/terms" className="underline-offset-2 hover:underline">{t('legal.terms_title')}</Link>
            </p>
          </div>
        </Card>
        </div>

        <div
          className={`login-story-stage login-story-column hidden shrink-0 xl:flex ${isDark ? 'login-story-stage-dark' : 'login-story-stage-light'}`}
          aria-hidden="true"
        >
          <div className="login-scene-stack">
          <div className="login-scene-inner">
            <div className="login-desk-workspace">
              <div className="login-scene-scale">
              <div className="login-cartoon-at-desk">
                <div className="login-cartoon-head">
                  <span className="login-cartoon-brow login-cartoon-brow-left" />
                  <span className="login-cartoon-brow login-cartoon-brow-right" />
                  <span className="login-cartoon-eye login-cartoon-eye-left" />
                  <span className="login-cartoon-eye login-cartoon-eye-right" />
                  <span className="login-cartoon-mouth" />
                </div>
                <div className="login-cartoon-neck" />
                <div className="login-cartoon-torso">
                  <div className="login-cartoon-arm login-cartoon-arm-left" />
                  <div className="login-cartoon-arm login-cartoon-arm-right" />
                </div>
              </div>

              <div className="login-hands-keyboard" aria-hidden="true">
                <span className="login-key-cap login-key-cap-1" />
                <span className="login-key-cap login-key-cap-2" />
                <span className="login-key-cap login-key-cap-3" />
                <span className="login-key-cap login-key-cap-4" />
                <span className="login-key-cap login-key-cap-5" />
                <span className="login-key-cap login-key-cap-6" />
                <span className="login-key-cap login-key-cap-7" />
                <span className="login-key-cap login-key-cap-8" />
              </div>

              <div className="login-computer-unit">
                <div className="login-monitor-assembly">
                  <div className="login-mini-monitor">
                    <div className="login-mini-topbar">
                      <span />
                      <span />
                      <span />
                    </div>
                    <div className="login-mini-screen">
                      <div className="login-mini-form">
                        <div className="login-mini-title">{t('common.login_title')}</div>
                        <div className="login-mini-field login-mini-field-1">
                          <span className="login-mini-field-label">{t('common.select_role')}</span>
                          <span className="login-mini-field-value">{t('common.choose_role')}</span>
                        </div>
                        <div className="login-mini-field login-mini-field-2">
                          <span className="login-mini-field-label">{t('common.email')}</span>
                          <span className="login-mini-field-value">{t('common.login_placeholder_email')}</span>
                        </div>
                        <div className="login-mini-field login-mini-field-password">
                          <span className="login-mini-field-label">{t('common.password')}</span>
                          <span className="login-mini-field-value">{t('common.login_placeholder_password')}</span>
                        </div>
                        <div className="login-mini-button login-mini-field-3">{t('common.sign_in')}</div>
                      </div>
                      <div className="login-monitor-axe" aria-hidden="true">🪓</div>
                      <div className="login-mini-crack" />
                      <span className="login-glass-shard login-glass-shard-1" />
                      <span className="login-glass-shard login-glass-shard-2" />
                      <span className="login-glass-shard login-glass-shard-3" />
                      <span className="login-glass-shard login-glass-shard-4" />
                      <span className="login-glass-shard login-glass-shard-5" />
                      <span className="login-glass-shard login-glass-shard-6" />
                      <span className="login-glass-shard login-glass-shard-7" />
                      <span className="login-glass-shard login-glass-shard-8" />
                    </div>
                  </div>
                  <div className="login-monitor-stand" />
                </div>
              </div>
              </div>

              <div className="login-desk-surface" />
            </div>
          </div>

          <div className="login-side-status" dir="rtl" lang="fa">
            <p className="login-side-status-line login-status-1">{t('auth.animation_attempt_1', { lng: 'fa', defaultValue: 'اولین تلاش اشتباه بود — نگاه به عقب' })}</p>
            <p className="login-side-status-line login-status-2">{t('auth.animation_attempt_2', { lng: 'fa', defaultValue: 'دومین تلاش اشتباه بود — ناراحت‌تر شد' })}</p>
            <p className="login-side-status-line login-status-3">{t('auth.animation_attempt_3', { lng: 'fa', defaultValue: 'سومین تلاش اشتباه بود — خشمگین‌تر' })}</p>
            <p className="login-side-status-line login-status-4">{t('auth.animation_attempt_4', { lng: 'fa', defaultValue: 'چهارمین تلاش اشتباه بود — بسیار عصبانی' })}</p>
            <p className="login-side-status-line login-status-5">{t('auth.animation_attempt_5', { lng: 'fa', defaultValue: 'پنجمین تلاش — صفحه شکسته شد!' })}</p>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
