import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Church, LockKeyhole, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { apiRequest, ApiError } from '../../../shared/api/http-client';

const acceptInvitationSchema = z
  .object({
    username: z
      .string()
      .min(3, 'O usuário deve ter pelo menos 3 caracteres.')
      .max(100)
      .regex(
        /^[a-zA-Z0-9._-]+$/,
        'Use letras, números, ponto, hífen ou sublinhado.',
      ),
    password: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .max(100)
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/,
        'Use letra maiúscula, minúscula, número e caractere especial.',
      ),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas não coincidem.',
  });

type AcceptInvitationValues = z.infer<typeof acceptInvitationSchema>;

export function AcceptInvitationPage() {
  const location = useLocation();
  const token =
    new URLSearchParams(location.hash.slice(1)).get('token') ??
    new URLSearchParams(location.search).get('token') ??
    '';
  const [error, setError] = useState('');
  const [accepted, setAccepted] = useState(false);
  const form = useForm<AcceptInvitationValues>({
    resolver: zodResolver(acceptInvitationSchema),
  });

  const onSubmit = form.handleSubmit(async ({ username, password }) => {
    setError('');
    try {
      await apiRequest<{ message: string }>(
        '/auth/invitations/accept',
        {
          method: 'POST',
          body: JSON.stringify({ token, username, password }),
        },
        false,
      );
      setAccepted(true);
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : 'Não foi possível criar a conta. Tente novamente.',
      );
    }
  });

  return (
    <main className="invitation-page">
      <section className="invitation-card">
        <span className="invitation-brand">
          <Church size={22} />
        </span>
        {accepted ? (
          <div className="invitation-complete">
            <CheckCircle2 size={36} />
            <span className="eyebrow">CONTA CRIADA</span>
            <h1>Seu acesso está pronto</h1>
            <p>
              Entre usando o usuário e a senha que você acabou de cadastrar.
            </p>
            <Link to="/login" className="button button--primary">
              Ir para o login
            </Link>
          </div>
        ) : (
          <>
            <span className="eyebrow">CONVITE DA IGREJA</span>
            <h1>Crie sua conta</h1>
            <p className="invitation-description">
              Defina seu usuário e uma senha segura para concluir o acesso.
            </p>
            {!token ? (
              <div className="form-alert" role="alert">
                O link de convite está incompleto ou inválido.
              </div>
            ) : (
              <form
                className="invitation-accept-form"
                onSubmit={onSubmit}
                noValidate
              >
                <label className="field-label" htmlFor="username">
                  Usuário
                </label>
                <div className="input-wrap">
                  <UserRound size={18} />
                  <input
                    id="username"
                    autoComplete="username"
                    maxLength={100}
                    {...form.register('username')}
                  />
                </div>
                {form.formState.errors.username && (
                  <span className="field-error">
                    {form.formState.errors.username.message}
                  </span>
                )}

                <label
                  className="field-label invitation-password-label"
                  htmlFor="password"
                >
                  Senha
                </label>
                <div className="input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    {...form.register('password')}
                  />
                </div>
                {form.formState.errors.password && (
                  <span className="field-error">
                    {form.formState.errors.password.message}
                  </span>
                )}

                <label
                  className="field-label invitation-password-label"
                  htmlFor="confirmPassword"
                >
                  Confirmar senha
                </label>
                <div className="input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    {...form.register('confirmPassword')}
                  />
                </div>
                {form.formState.errors.confirmPassword && (
                  <span className="field-error">
                    {form.formState.errors.confirmPassword.message}
                  </span>
                )}

                {error && (
                  <div className="form-alert" role="alert">
                    {error}
                  </div>
                )}
                <button
                  className="button button--primary invitation-submit"
                  type="submit"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting
                    ? 'Criando conta...'
                    : 'Criar conta'}
                </button>
              </form>
            )}
            <Link to="/login" className="invitation-back-link">
              Voltar para o login
            </Link>
          </>
        )}
      </section>
    </main>
  );
}
