import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Church,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../../../app/providers/useAuth';
import { ApiError } from '../../../shared/api/http-client';

const loginSchema = z.object({
  username: z.string().min(1, 'Informe seu usuário ou e-mail.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.'),
});
type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { session, isLoading, signIn } = useAuth();
  const [error, setError] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });
  const returnTo = (location.state as { from?: { pathname?: string } } | null)
    ?.from?.pathname;
  const signOutWarning = (location.state as { signOutWarning?: boolean } | null)
    ?.signOutWarning;

  if (isLoading)
    return <main className="loading-screen">Verificando sessão...</main>;
  if (session) return <Navigate to="/" replace />;

  const onSubmit = form.handleSubmit(async ({ username, password }) => {
    setError('');
    try {
      await signIn(username, password);
      navigate(returnTo ?? '/', { replace: true });
    } catch (loginError) {
      setError(
        loginError instanceof ApiError
          ? loginError.message
          : 'Não foi possível conectar à API. Verifique a conexão e tente novamente.',
      );
    }
  });

  return (
    <main className="login-page">
      <section className="login-aside">
        <div className="login-brand">
          <span>
            <Church size={25} />
          </span>
          <strong>Comunidade</strong>
        </div>
        <div className="login-message">
          <span className="eyebrow">GESTÃO COM PROPÓSITO</span>
          <h1>Cuidando de pessoas, fortalecendo a comunidade.</h1>
          <p>
            Um espaço simples e seguro para acompanhar a vida e o trabalho da
            igreja.
          </p>
        </div>
        <span className="login-aside-foot">
          Igreja Presbiteriana · Gestão integrada
        </span>
      </section>
      <section className="login-content">
        <div className="login-card">
          <div className="login-mobile-mark">
            <Church size={25} />
          </div>
          <span className="eyebrow">BEM-VINDO DE VOLTA</span>
          <h2>Acesse sua conta</h2>
          <p className="login-subtitle">
            Entre com suas credenciais para continuar.
          </p>
          {signOutWarning && (
            <div className="form-alert" role="status">
              A sessão local foi encerrada, mas a API não confirmou a
              invalidação do token.
            </div>
          )}
          <form onSubmit={onSubmit} noValidate>
            <label className="field-label" htmlFor="username">
              Usuário ou e-mail
            </label>
            <div className="input-wrap">
              <Mail size={18} />
              <input
                id="username"
                autoComplete="username"
                placeholder="seu.usuario"
                {...form.register('username')}
              />
            </div>
            {form.formState.errors.username && (
              <span className="field-error">
                {form.formState.errors.username.message}
              </span>
            )}
            <label className="field-label password-label" htmlFor="password">
              Senha
            </label>
            <div className="input-wrap">
              <LockKeyhole size={18} />
              <input
                id="password"
                type={isPasswordVisible ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Sua senha"
                {...form.register('password')}
              />
              <button
                type="button"
                className="password-visibility"
                aria-label={
                  isPasswordVisible ? 'Ocultar senha' : 'Exibir senha'
                }
                aria-pressed={isPasswordVisible}
                onClick={() => setIsPasswordVisible((visible) => !visible)}
              >
                {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {form.formState.errors.password && (
              <span className="field-error">
                {form.formState.errors.password.message}
              </span>
            )}
            {error && (
              <div className="form-alert" role="alert">
                {error}
              </div>
            )}
            <button
              className="button button--primary login-submit"
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting
                ? 'Entrando...'
                : 'Entrar na plataforma'}
              {!form.formState.isSubmitting && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="login-security">
            Acesso protegido pela autenticação da sua igreja.
          </p>
        </div>
      </section>
    </main>
  );
}
