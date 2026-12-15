import { Plus, Search, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../app/providers/useAuth';
import { apiRequest } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  PaginatedResponse,
  Person,
} from '../../../shared/types/common.types';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';

const statuses: Record<string, string> = {
  VISITOR: 'Visitante',
  CONGREGANT: 'Congregado',
  NON_COMMUNING: 'Não comungante',
  COMMUNING: 'Comungante',
  INACTIVE: 'Inativo',
  TRANSFERRED: 'Transferido',
  EXCLUDED: 'Desligado',
  DECEASED: 'Falecido',
};

export function MembersPage() {
  const { session } = useAuth();
  const location = useLocation();
  const createdMemberName = (
    location.state as { createdMemberName?: string } | null
  )?.createdMemberName;
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const result = useQuery({
    queryKey: queryKeys.membership.persons(page, search),
    queryFn: () =>
      apiRequest<PaginatedResponse<Person>>(
        `/core/persons?page=${page}&limit=10${search ? `&search=${encodeURIComponent(search)}` : ''}`,
      ),
    placeholderData: (previousData) => previousData,
  });

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CADASTROS</span>
          <h1>Membros e visitantes</h1>
          <p>Acompanhe as pessoas cadastradas na comunidade.</p>
        </div>
        <div className="page-heading-actions">
          <div className="heading-count">
            <Users size={17} /> {result.data?.total ?? '—'} registros
          </div>
          {session?.user.role === 'ADMIN' && (
            <Link to="/membros/novo" className="button button--primary">
              <Plus size={16} /> Cadastrar pessoa
            </Link>
          )}
        </div>
      </div>
      {createdMemberName && (
        <div className="form-success" role="status">
          Cadastro de {createdMemberName} realizado com sucesso.
        </div>
      )}
      <Panel
        title="Pessoas"
        description="Pesquise por nome para encontrar um cadastro."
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
        {result.isLoading ? (
          <QueryLoading label="Carregando pessoas..." />
        ) : result.isError ? (
          <QueryError message="Não foi possível carregar os cadastros." />
        ) : !result.data?.data.length ? (
          <EmptyState message="Nenhuma pessoa encontrada para esta busca." />
        ) : (
          <>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>E-mail</th>
                    <th>Contato</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {result.data.data.map((person) => (
                    <tr key={person.id}>
                      <td>
                        <div className="person-cell">
                          <span className="person-avatar">
                            {(person.preferredName ?? person.fullName)
                              .slice(0, 1)
                              .toUpperCase()}
                          </span>
                          <strong>
                            {person.preferredName || person.fullName}
                          </strong>
                        </div>
                      </td>
                      <td>
                        {person.email || (
                          <span className="muted-cell">Não informado</span>
                        )}
                      </td>
                      <td>
                        {person.mobile || person.phone || (
                          <span className="muted-cell">Não informado</span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`status-pill status-pill--${person.membershipStatus.toLowerCase()}`}
                        >
                          {statuses[person.membershipStatus] ??
                            person.membershipStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>
                Página {result.data.page} de {Math.max(result.data.lastPage, 1)}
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
                  disabled={page >= result.data.lastPage}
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
