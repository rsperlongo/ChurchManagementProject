import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  CreatePersonInput,
  Person,
} from '../../../shared/types/common.types';
import { FormField } from '../../../shared/ui/FormField';

const memberSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Informe o nome completo.')
    .max(255, 'O nome deve ter até 255 caracteres.'),
  preferredName: z.string().max(100, 'Use até 100 caracteres.'),
  email: z.union([
    z.literal(''),
    z.string().email('Informe um e-mail válido.').max(255),
  ]),
  mobile: z.string().max(20, 'Use até 20 caracteres.'),
  phone: z.string().max(20, 'Use até 20 caracteres.'),
  birthDate: z.string(),
  membershipStatus: z.enum([
    'VISITOR',
    'CONGREGANT',
    'NON_COMMUNING',
    'COMMUNING',
  ]),
  dataProcessingConsent: z.boolean(),
  publicDirectory: z.boolean(),
});

type MemberFormValues = z.infer<typeof memberSchema>;

const defaultValues: MemberFormValues = {
  fullName: '',
  preferredName: '',
  email: '',
  mobile: '',
  phone: '',
  birthDate: '',
  membershipStatus: 'VISITOR',
  dataProcessingConsent: false,
  publicDirectory: false,
};

const statusOptions = [
  { value: 'VISITOR', label: 'Visitante' },
  { value: 'CONGREGANT', label: 'Congregado' },
  { value: 'NON_COMMUNING', label: 'Membro não comungante' },
  { value: 'COMMUNING', label: 'Membro comungante' },
];

export function MemberRegistrationPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues,
  });
  const createMember = useMutation({
    mutationFn: (input: CreatePersonInput) =>
      apiRequest<Person>('/core/persons', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async (person) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.membership.all,
      });
      navigate('/membros', {
        replace: true,
        state: { createdMemberName: person.preferredName || person.fullName },
      });
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    const optionalValue = (value: string) => value.trim() || undefined;
    createMember.mutate({
      fullName: values.fullName.trim(),
      preferredName: optionalValue(values.preferredName),
      email: optionalValue(values.email),
      mobile: optionalValue(values.mobile),
      phone: optionalValue(values.phone),
      birthDate: optionalValue(values.birthDate),
      membershipStatus: values.membershipStatus,
      dataProcessingConsent: values.dataProcessingConsent,
      publicDirectory: values.dataProcessingConsent && values.publicDirectory,
    });
  });

  const mutationError = createMember.error;

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">MEMBRESIA</span>
          <h1>Cadastrar pessoa</h1>
          <p>Adicione um membro ou visitante à comunidade.</p>
        </div>
        <Link to="/membros" className="button button--subtle">
          <ArrowLeft size={16} /> Voltar para membros
        </Link>
      </div>

      <section className="panel registration-panel">
        <header className="panel-header">
          <div>
            <h2>Dados da pessoa</h2>
            <p>Os campos com asterisco são obrigatórios.</p>
          </div>
          <span className="registration-icon">
            <UserPlus size={19} />
          </span>
        </header>

        <form className="registration-form" onSubmit={onSubmit} noValidate>
          {mutationError && (
            <div className="form-alert" role="alert">
              {mutationError instanceof ApiError
                ? mutationError.message
                : 'Não foi possível salvar o cadastro. Tente novamente.'}
            </div>
          )}

          <div className="form-grid form-grid--two">
            <FormField
              id="fullName"
              label="Nome completo"
              required
              error={form.formState.errors.fullName?.message}
            >
              <input
                id="fullName"
                className="form-control"
                autoComplete="name"
                maxLength={255}
                aria-invalid={Boolean(form.formState.errors.fullName)}
                aria-describedby={
                  form.formState.errors.fullName ? 'fullName-error' : undefined
                }
                {...form.register('fullName')}
              />
            </FormField>
            <FormField
              id="preferredName"
              label="Como prefere ser chamado(a)?"
              error={form.formState.errors.preferredName?.message}
            >
              <input
                id="preferredName"
                className="form-control"
                maxLength={100}
                {...form.register('preferredName')}
              />
            </FormField>
            <FormField
              id="email"
              label="E-mail"
              error={form.formState.errors.email?.message}
            >
              <input
                id="email"
                type="email"
                className="form-control"
                autoComplete="email"
                maxLength={255}
                {...form.register('email')}
              />
            </FormField>
            <FormField
              id="mobile"
              label="Celular"
              error={form.formState.errors.mobile?.message}
            >
              <input
                id="mobile"
                type="tel"
                className="form-control"
                autoComplete="tel"
                maxLength={20}
                {...form.register('mobile')}
              />
            </FormField>
            <FormField
              id="phone"
              label="Telefone alternativo"
              error={form.formState.errors.phone?.message}
            >
              <input
                id="phone"
                type="tel"
                className="form-control"
                maxLength={20}
                {...form.register('phone')}
              />
            </FormField>
            <FormField
              id="birthDate"
              label="Data de nascimento"
              error={form.formState.errors.birthDate?.message}
            >
              <input
                id="birthDate"
                type="date"
                className="form-control"
                {...form.register('birthDate')}
              />
            </FormField>
            <FormField
              id="membershipStatus"
              label="Situação"
              required
              error={form.formState.errors.membershipStatus?.message}
            >
              <select
                id="membershipStatus"
                className="form-control"
                {...form.register('membershipStatus')}
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="privacy-options">
            <label className="checkbox-field">
              <input
                type="checkbox"
                {...form.register('dataProcessingConsent', {
                  onChange: (event) => {
                    if (!event.target.checked) {
                      form.setValue('publicDirectory', false);
                    }
                  },
                })}
              />
              <span>
                A pessoa autorizou o tratamento dos dados pessoais informados.
              </span>
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                disabled={!form.watch('dataProcessingConsent')}
                {...form.register('publicDirectory')}
              />
              <span>
                Autoriza exibir seus dados no diretório público da igreja.
              </span>
            </label>
          </div>

          <footer className="form-actions">
            <Link to="/membros" className="button button--subtle">
              Cancelar
            </Link>
            <button
              type="submit"
              className="button button--primary"
              disabled={createMember.isPending}
            >
              {createMember.isPending ? 'Salvando...' : 'Salvar cadastro'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
