import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../../../app/providers/useAuth';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';

type LeaderAccessStatus =
  | 'ACTIVE'
  | 'INVITATION_PENDING'
  | 'USER_ACCOUNT'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'NO_EMAIL'
  | 'AVAILABLE';

interface LeaderAccess {
  personId: string;
  fullName: string;
  email: string | null;
  roleTypes: string[];
  userId: string | null;
  status: LeaderAccessStatus;
  enabled: boolean;
  canToggle: boolean;
  invitationExpiresAt: string | null;
}

const accessStatusLabels: Record<LeaderAccessStatus, string> = {
  ACTIVE: 'Acesso ativo',
  INVITATION_PENDING: 'Convite pendente',
  USER_ACCOUNT: 'Conta USER',
  INACTIVE: 'Acesso revogado',
  SUSPENDED: 'Conta suspensa',
  NO_EMAIL: 'E-mail não cadastrado',
  AVAILABLE: 'Sem acesso',
};

const leadershipRoleLabels: Record<string, string> = {
  SENIOR_PASTOR: 'Pastor titular',
  ASSISTANT_PASTOR: 'Pastor auxiliar',
  ELDER: 'Presbítero',
  DEACON: 'Diácono',
};

export function AdminUserInvitationsPage() {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [actionMessage, setActionMessage] = useState('');
  const leaders = useQuery({
    queryKey: queryKeys.auth.leadershipAccess(),
    queryFn: () => apiRequest<LeaderAccess[]>('/auth/invitations/leaders'),
  });
  const updateAccess = useMutation({
    mutationFn: ({
      personId,
      enabled,
    }: {
      personId: string;
      enabled: boolean;
    }) =>
      apiRequest<LeaderAccess>(`/auth/invitations/${personId}/access`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled }),
      }),
    onSuccess: async (leader) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.auth.leadershipAccess(),
      });
      setActionMessage(getActionMessage(leader));
    },
  });

  const setAccess = (leader: LeaderAccess, enabled: boolean) => {
    if (
      !enabled &&
      !window.confirm(
        `Desativar o acesso de ${leader.fullName}? A conta será desativada e convites pendentes serão cancelados.`,
      )
    ) {
      return;
    }

    setActionMessage('');
    updateAccess.mutate({ personId: leader.personId, enabled });
  };

  const eligibleLeaders = leaders.data ?? [];

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Acessos administrativos</h1>
          <p>
            Consulte as lideranças com cargo vigente e gerencie o acesso
            administrativo.
          </p>
        </div>
      </div>

      {actionMessage && (
        <div className="form-success" role="status">
          {actionMessage}
        </div>
      )}
      {updateAccess.isError && (
        <div className="form-alert" role="alert">
          {updateAccess.error instanceof ApiError
            ? updateAccess.error.message
            : 'Não foi possível atualizar o acesso. Tente novamente.'}
        </div>
      )}

      <Panel
        title="Lideranças"
        description="Ao habilitar uma liderança sem conta, o sistema envia um convite para o e-mail cadastrado. Desabilitar revoga o acesso ou cancela convites pendentes."
      >
        {leaders.isLoading ? (
          <QueryLoading label="Carregando lideranças..." />
        ) : leaders.isError ? (
          <QueryError message="Não foi possível carregar as lideranças." />
        ) : eligibleLeaders.length === 0 ? (
          <EmptyState message="Nenhuma liderança com cargo vigente encontrada." />
        ) : (
          <div className="table-scroll">
            <table className="data-table leadership-access-table">
              <thead>
                <tr>
                  <th>Liderança</th>
                  <th>Cargo</th>
                  <th>E-mail</th>
                  <th>Acesso administrativo</th>
                </tr>
              </thead>
              <tbody>
                {eligibleLeaders.map((leader) => {
                  const isCurrentUser = leader.userId === session?.user.id;
                  const isToggleDisabled =
                    !leader.canToggle ||
                    updateAccess.isPending ||
                    isCurrentUser;

                  return (
                    <tr key={leader.personId}>
                      <td>
                        <div className="person-cell">
                          <span className="person-avatar">
                            {leader.fullName.slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{leader.fullName}</strong>
                        </div>
                      </td>
                      <td>
                        {leader.roleTypes
                          .map(
                            (role) =>
                              leadershipRoleLabels[role] ?? formatName(role),
                          )
                          .join(', ')}
                      </td>
                      <td>
                        {leader.email || (
                          <span className="muted-cell">Não informado</span>
                        )}
                      </td>
                      <td>
                        <div className="access-control">
                          <label className="access-toggle">
                            <input
                              type="checkbox"
                              role="switch"
                              checked={leader.enabled}
                              disabled={isToggleDisabled}
                              aria-label={`Acesso administrativo para ${leader.fullName}`}
                              onChange={(event) =>
                                setAccess(leader, event.target.checked)
                              }
                            />
                            <span className="access-toggle-track" />
                          </label>
                          <span
                            className={`status-pill status-pill--${getStatusClass(leader.status)}`}
                          >
                            {isCurrentUser
                              ? 'Seu acesso'
                              : accessStatusLabels[leader.status]}
                          </span>
                          {leader.status === 'INVITATION_PENDING' &&
                            leader.invitationExpiresAt && (
                              <span className="access-expiry">
                                Expira em{' '}
                                {new Intl.DateTimeFormat('pt-BR').format(
                                  new Date(leader.invitationExpiresAt),
                                )}
                              </span>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function getActionMessage(leader: LeaderAccess): string {
  if (leader.status === 'INVITATION_PENDING') {
    return `Convite enviado para ${leader.email}.`;
  }
  if (leader.status === 'ACTIVE') {
    return `Acesso administrativo habilitado para ${leader.fullName}.`;
  }
  if (leader.status === 'INACTIVE') {
    return `Acesso de ${leader.fullName} revogado; a conta foi desativada.`;
  }
  return `Convite pendente de ${leader.fullName} cancelado.`;
}

function getStatusClass(status: LeaderAccessStatus): string {
  if (status === 'ACTIVE') return 'scheduled';
  if (status === 'INVITATION_PENDING') return 'pending';
  if (status === 'INACTIVE' || status === 'SUSPENDED') return 'inactive';
  return 'draft';
}

function formatName(value: string): string {
  return value
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());
}
