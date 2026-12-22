import { Save, Search, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  ActiveEcclesiasticalRole,
  MemberEcclesiasticalStatus,
} from '../../../shared/types/common.types';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';

const statusLabels: Record<MemberEcclesiasticalStatus, string> = {
  MEMBER: 'Não se aplica',
  DEACON: 'Diácono',
  ELDER: 'Presbítero',
  PASTOR: 'Pastor',
};

function toMemberStatus(roleType?: string): MemberEcclesiasticalStatus {
  if (roleType === 'DEACON') return 'DEACON';
  if (roleType === 'ELDER') return 'ELDER';
  if (roleType === 'SENIOR_PASTOR' || roleType === 'ASSISTANT_PASTOR') {
    return 'PASTOR';
  }
  return 'MEMBER';
}

interface MemberStatusRowProps {
  person: ActiveEcclesiasticalRole['person'];
  status: MemberEcclesiasticalStatus;
  isSaving: boolean;
  onSave: (status: MemberEcclesiasticalStatus) => void;
}

function MemberStatusRow({
  person,
  status,
  isSaving,
  onSave,
}: MemberStatusRowProps) {
  const [selectedStatus, setSelectedStatus] = useState(status);

  useEffect(() => {
    setSelectedStatus(status);
  }, [status]);

  return (
    <tr>
      <td>
        <div className="person-cell">
          <span className="person-avatar">
            {(person.preferredName ?? person.fullName)
              .slice(0, 1)
              .toUpperCase()}
          </span>
          <strong>{person.preferredName || person.fullName}</strong>
        </div>
      </td>
      <td>
        <span className={`status-pill status-pill--${status.toLowerCase()}`}>
          {statusLabels[status]}
        </span>
      </td>
      <td>
        <select
          className="ecclesiastical-status-select"
          value={selectedStatus}
          aria-label={`Cargo eclesiástico de ${person.fullName}`}
          onChange={(event) =>
            setSelectedStatus(event.target.value as MemberEcclesiasticalStatus)
          }
        >
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </td>
      <td>
        <button
          className="button button--primary"
          type="button"
          disabled={isSaving || selectedStatus === status}
          onClick={() => onSave(selectedStatus)}
        >
          <Save size={14} />
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>
      </td>
    </tr>
  );
}

export function EcclesiasticalRolesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [successMessage, setSuccessMessage] = useState('');
  const rolesQuery = useQuery({
    queryKey: queryKeys.governance.activeLeadershipRoles(),
    queryFn: () =>
      apiRequest<ActiveEcclesiasticalRole[]>(
        '/governance/roles/active-leadership',
      ),
  });
  const updateStatus = useMutation({
    mutationFn: ({
      personId,
      status,
    }: {
      personId: string;
      personName: string;
      status: MemberEcclesiasticalStatus;
    }) =>
      apiRequest(`/governance/persons/${personId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: async (_result, variables) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.governance.activeLeadershipRoles(),
      });
      setSuccessMessage(
        `Status de ${variables.personName} atualizado com sucesso.`,
      );
    },
  });

  const searchTerm = search.trim().toLocaleLowerCase();
  const filteredRoles = (rolesQuery.data ?? []).filter((role) =>
    `${role.person.preferredName ?? ''} ${role.person.fullName}`
      .toLocaleLowerCase()
      .includes(searchTerm),
  );
  const pageSize = 10;
  const lastPage = Math.ceil(filteredRoles.length / pageSize);
  const visibleRoles = filteredRoles.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  const saveStatus = (
    person: ActiveEcclesiasticalRole['person'],
    status: MemberEcclesiasticalStatus,
  ) => {
    setSuccessMessage('');
    updateStatus.mutate({
      personId: person.id,
      personName: person.preferredName || person.fullName,
      status,
    });
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Status eclesiástico</h1>
          <p>Atualize os cargos de diácono, presbítero e pastor dos membros.</p>
        </div>
        <div className="heading-count">
          <ShieldCheck size={17} /> Acesso restrito ao ADMIN
        </div>
      </div>
      {successMessage && (
        <div className="form-success" role="status">
          {successMessage}
        </div>
      )}
      {updateStatus.isError && (
        <div className="form-alert" role="alert">
          {updateStatus.error instanceof ApiError
            ? updateStatus.error.message
            : 'Não foi possível atualizar o status. Tente novamente.'}
        </div>
      )}
      <Panel
        title="Membros"
        description="A alteração ficará registrada no histórico de cargos eclesiásticos."
        action={
          <label className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Buscar pessoa..."
              aria-label="Buscar pessoas"
            />
          </label>
        }
      >
        {rolesQuery.isLoading ? (
          <QueryLoading label="Carregando cargos eclesiásticos..." />
        ) : rolesQuery.isError ? (
          <QueryError message="Não foi possível carregar os cargos eclesiásticos." />
        ) : visibleRoles.length === 0 ? (
          <EmptyState message="Nenhuma pessoa com cargo eclesiástico encontrada." />
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table ecclesiastical-status-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Status atual</th>
                    <th>Novo status</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRoles.map((role) => {
                    const person = role.person;
                    const status = toMemberStatus(role.roleType);
                    return (
                      <MemberStatusRow
                        key={role.id}
                        person={person}
                        status={status}
                        isSaving={
                          updateStatus.isPending &&
                          updateStatus.variables?.personId === person.id
                        }
                        onSave={(newStatus) => saveStatus(person, newStatus)}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                Página {page} de {Math.max(lastPage, 1)}
              </span>
              <div className="pagination">
                <button
                  className="button button--subtle"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Anterior
                </button>
                <button
                  className="button button--subtle"
                  disabled={page >= lastPage}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Próxima
                </button>
              </div>
            </div>
          </>
        )}
      </Panel>
    </div>
  );
}
