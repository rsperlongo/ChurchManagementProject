import { zodResolver } from '@hookform/resolvers/zod';
import { MailPlus, Send } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
import { FormField } from '../../../shared/ui/FormField';
import { Panel } from '../../../shared/ui/Panel';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';

interface EligibleLeader {
  id: string;
  fullName: string;
  email: string;
}

interface InvitationResponse {
  email: string;
  expiresAt: string;
}

const invitationSchema = z.object({
  personId: z.string().uuid('Selecione uma liderança.'),
});

type InvitationValues = z.infer<typeof invitationSchema>;

export function AdminUserInvitationsPage() {
  const queryClient = useQueryClient();
  const form = useForm<InvitationValues>({
    resolver: zodResolver(invitationSchema),
    defaultValues: { personId: '' },
  });
  const leaders = useQuery({
    queryKey: ['auth', 'eligible-leaders'],
    queryFn: () =>
      apiRequest<EligibleLeader[]>('/auth/invitations/eligible-leaders'),
  });
  const eligibleLeaders = leaders.data ?? [];
  const sendInvitation = useMutation({
    mutationFn: (personId: string) =>
      apiRequest<InvitationResponse>('/auth/invitations', {
        method: 'POST',
        body: JSON.stringify({ personId }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['auth', 'eligible-leaders'],
      });
      form.reset();
    },
  });

  const onSubmit = form.handleSubmit(({ personId }) => {
    sendInvitation.mutate(personId);
  });

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Acessos administrativos</h1>
          <p>
            Convide pastores, presbíteros ou diáconos para criar uma conta
            ADMIN.
          </p>
        </div>
      </div>

      <Panel
        title="Convidar liderança"
        description="O convite será enviado ao e-mail cadastrado para a pessoa selecionada e expirará em 48 horas."
      >
        {leaders.isLoading ? (
          <QueryLoading label="Carregando lideranças elegíveis..." />
        ) : leaders.isError ? (
          <QueryError message="Não foi possível carregar as lideranças elegíveis." />
        ) : eligibleLeaders.length === 0 ? (
          <EmptyState message="Não há lideranças com cargo vigente, e-mail cadastrado e sem conta ou convite pendente." />
        ) : (
          <form
            className="registration-form invitation-form"
            onSubmit={onSubmit}
            noValidate
          >
            <FormField
              id="leader"
              label="Pessoa"
              required
              error={form.formState.errors.personId?.message}
            >
              <select
                id="leader"
                className="form-control"
                aria-invalid={Boolean(form.formState.errors.personId)}
                {...form.register('personId')}
              >
                <option value="">Selecione uma liderança</option>
                {eligibleLeaders.map((leader) => (
                  <option key={leader.id} value={leader.id}>
                    {leader.fullName} — {leader.email}
                  </option>
                ))}
              </select>
            </FormField>

            {sendInvitation.isError && (
              <div className="form-alert" role="alert">
                {sendInvitation.error instanceof ApiError
                  ? sendInvitation.error.message
                  : 'Não foi possível enviar o convite. Verifique a configuração de e-mail e tente novamente.'}
              </div>
            )}
            {sendInvitation.isSuccess && (
              <div className="form-success" role="status">
                Convite enviado para {sendInvitation.data.email}.
              </div>
            )}

            <div className="form-actions invitation-actions">
              <button
                className="button button--primary"
                type="submit"
                disabled={sendInvitation.isPending}
              >
                {sendInvitation.isPending ? (
                  <>
                    <MailPlus size={16} /> Enviando convite...
                  </>
                ) : (
                  <>
                    <Send size={16} /> Enviar convite
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Panel>
    </div>
  );
}
