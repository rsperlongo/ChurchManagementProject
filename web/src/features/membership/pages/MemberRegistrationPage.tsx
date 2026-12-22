import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, UserRoundPen } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  ActiveEcclesiasticalRole,
  CreatePersonInput,
  MemberEcclesiasticalStatus,
  Person,
} from '../../../shared/types/common.types';
import { QueryError, QueryLoading } from '../../../shared/ui/Feedback';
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
    'INACTIVE',
    'TRANSFERRED',
    'EXCLUDED',
    'DECEASED',
  ]),
  ecclesiasticalStatus: z.enum(['MEMBER', 'DEACON', 'ELDER', 'PASTOR']),
  dataProcessingConsent: z.boolean(),
  publicDirectory: z.boolean(),
});

type MemberFormValues = z.infer<typeof memberSchema>;
type SavePersonInput = Omit<
  CreatePersonInput,
  'preferredName' | 'email' | 'mobile' | 'phone' | 'birthDate'
> & {
  preferredName?: string | null;
  email?: string | null;
  mobile?: string | null;
  phone?: string | null;
  birthDate?: string | null;
};
type SavePersonRequest = {
  input: SavePersonInput;
  ecclesiasticalStatus: MemberEcclesiasticalStatus;
};

const defaultValues: MemberFormValues = {
  fullName: '',
  preferredName: '',
  email: '',
  mobile: '',
  phone: '',
  birthDate: '',
  membershipStatus: 'VISITOR',
  ecclesiasticalStatus: 'MEMBER',
  dataProcessingConsent: false,
  publicDirectory: false,
};

const statusOptions = [
  { value: 'VISITOR', label: 'Visitante' },
  { value: 'CONGREGANT', label: 'Congregado' },
  { value: 'NON_COMMUNING', label: 'Membro não comungante' },
  { value: 'COMMUNING', label: 'Membro comungante' },
  { value: 'INACTIVE', label: 'Inativo' },
  { value: 'TRANSFERRED', label: 'Transferido' },
  { value: 'EXCLUDED', label: 'Desligado' },
  { value: 'DECEASED', label: 'Falecido' },
];

function toMemberStatus(roleType?: string): MemberEcclesiasticalStatus {
  if (roleType === 'DEACON') return 'DEACON';
  if (roleType === 'ELDER') return 'ELDER';
  if (roleType === 'SENIOR_PASTOR' || roleType === 'ASSISTANT_PASTOR') {
    return 'PASTOR';
  }
  return 'MEMBER';
}

export function MemberRegistrationPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { id: personId } = useParams<{ id: string }>();
  const isEditing = Boolean(personId);
  const form = useForm<MemberFormValues>({
    resolver: zodResolver(memberSchema),
    defaultValues,
  });
  const personQuery = useQuery({
    queryKey: queryKeys.membership.person(personId ?? ''),
    queryFn: () => apiRequest<Person>(`/core/persons/${personId}`),
    enabled: isEditing,
  });
  const rolesQuery = useQuery({
    queryKey: queryKeys.governance.activeLeadershipRoles(),
    queryFn: () =>
      apiRequest<ActiveEcclesiasticalRole[]>(
        '/governance/roles/active-leadership',
      ),
    enabled: isEditing,
  });
  const currentEcclesiasticalStatus = toMemberStatus(
    rolesQuery.data?.find((role) => role.personId === personId)?.roleType,
  );
  const savePerson = useMutation({
    mutationFn: async ({ input, ecclesiasticalStatus }: SavePersonRequest) => {
      const person = await apiRequest<Person>(
        isEditing ? `/core/persons/${personId}` : '/core/persons',
        {
          method: isEditing ? 'PATCH' : 'POST',
          body: JSON.stringify(input),
        },
      );
      if (isEditing && ecclesiasticalStatus !== currentEcclesiasticalStatus) {
        await apiRequest(`/governance/persons/${person.id}/status`, {
          method: 'PATCH',
          body: JSON.stringify({ status: ecclesiasticalStatus }),
        });
      }
      return person;
    },
    onSuccess: async (person) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.membership.all,
      });
      await queryClient.invalidateQueries({
        queryKey: queryKeys.governance.activeLeadershipRoles(),
      });
      navigate('/membros', {
        replace: true,
        state: isEditing
          ? { updatedMemberName: person.preferredName || person.fullName }
          : { createdMemberName: person.preferredName || person.fullName },
      });
    },
  });

  useEffect(() => {
    const person = personQuery.data;
    if (!person || (isEditing && rolesQuery.isLoading)) return;

    form.reset({
      fullName: person.fullName,
      preferredName: person.preferredName ?? '',
      email: person.email ?? '',
      mobile: person.mobile ?? '',
      phone: person.phone ?? '',
      birthDate: person.birthDate?.slice(0, 10) ?? '',
      membershipStatus: person.membershipStatus,
      ecclesiasticalStatus: currentEcclesiasticalStatus,
      dataProcessingConsent: Boolean(person.dataProcessingConsent),
      publicDirectory: Boolean(person.publicDirectory),
    });
  }, [
    currentEcclesiasticalStatus,
    form,
    isEditing,
    personQuery.data,
    rolesQuery.isLoading,
  ]);

  const onSubmit = form.handleSubmit((values) => {
    const optionalValue = (value: string) =>
      value.trim() || (isEditing ? null : undefined);
    savePerson.mutate({
      input: {
        fullName: values.fullName.trim(),
        preferredName: optionalValue(values.preferredName),
        email: optionalValue(values.email),
        mobile: optionalValue(values.mobile),
        phone: optionalValue(values.phone),
        birthDate: optionalValue(values.birthDate),
        membershipStatus: values.membershipStatus,
        dataProcessingConsent: values.dataProcessingConsent,
        publicDirectory: values.dataProcessingConsent && values.publicDirectory,
      },
      ecclesiasticalStatus: values.ecclesiasticalStatus,
    });
  });

  const mutationError = savePerson.error;

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">MEMBRESIA</span>
          <h1>{isEditing ? 'Editar cadastro' : 'Cadastrar pessoa'}</h1>
          <p>
            {isEditing
              ? 'Atualize os dados da pessoa cadastrada.'
              : 'Adicione um membro ou visitante à comunidade.'}
          </p>
        </div>
        <Link to="/membros" className="button button--subtle">
          <ArrowLeft size={16} /> Voltar para membros
        </Link>
      </div>

      {isEditing && (personQuery.isLoading || rolesQuery.isLoading) ? (
        <section className="panel registration-panel">
          <QueryLoading label="Carregando cadastro..." />
        </section>
      ) : isEditing && (personQuery.isError || rolesQuery.isError) ? (
        <section className="panel registration-panel">
          <QueryError
            message={
              personQuery.error instanceof ApiError
                ? personQuery.error.message
                : rolesQuery.error instanceof ApiError
                  ? rolesQuery.error.message
                  : 'Não foi possível carregar o cadastro para edição.'
            }
          />
        </section>
      ) : (
        <section className="panel registration-panel">
          <header className="panel-header">
            <div>
              <h2>Dados da pessoa</h2>
              <p>Os campos com asterisco são obrigatórios.</p>
            </div>
            <span className="registration-icon">
              <UserRoundPen size={19} />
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
                    form.formState.errors.fullName
                      ? 'fullName-error'
                      : undefined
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
                  {(isEditing ? statusOptions : statusOptions.slice(0, 4)).map(
                    (option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ),
                  )}
                </select>
              </FormField>
              {isEditing && (
                <FormField id="ecclesiasticalStatus" label="Cargo" required>
                  <select
                    id="ecclesiasticalStatus"
                    className="form-control"
                    {...form.register('ecclesiasticalStatus')}
                  >
                    <option value="MEMBER">Não se aplica</option>
                    <option value="DEACON">Diácono</option>
                    <option value="ELDER">Presbítero</option>
                    <option value="PASTOR">Pastor</option>
                  </select>
                </FormField>
              )}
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
                disabled={savePerson.isPending}
              >
                {savePerson.isPending
                  ? 'Salvando...'
                  : isEditing
                    ? 'Salvar alterações'
                    : 'Salvar cadastro'}
              </button>
            </footer>
          </form>
        </section>
      )}
    </div>
  );
}
