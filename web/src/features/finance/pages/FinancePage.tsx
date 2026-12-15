import { ArrowDownRight, ArrowUpRight, CircleDollarSign } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  PaginatedResponse,
  Transaction,
} from '../../../shared/types/common.types';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';
import { StatCard } from '../../../shared/ui/StatCard';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});
const transactionDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function FinancePage() {
  const year = new Date().getFullYear();
  const transactions = useQuery({
    queryKey: queryKeys.finance.transactions(year),
    queryFn: () =>
      apiRequest<PaginatedResponse<Transaction>>(
        `/finance/transactions?from=${year}-01-01&to=${year}-12-31&limit=100`,
      ),
  });
  const rows = transactions.data?.data ?? [];
  const totalRecords = transactions.data?.total ?? 0;
  const sum = (type: Transaction['transactionType']) =>
    rows
      .filter(
        (item) => item.transactionType === type && item.status === 'COMPLETED',
      )
      .reduce((total, item) => total + Number(item.amount), 0);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Financeiro</h1>
          <p>Resumo das movimentações mais recentes de {year}.</p>
        </div>
        <div className="heading-count">
          <CircleDollarSign size={17} /> Últimos 100
        </div>
      </div>
      {transactions.isLoading ? (
        <QueryLoading label="Carregando lançamentos..." />
      ) : transactions.isError ? (
        <QueryError message="Não foi possível carregar os dados financeiros." />
      ) : (
        <>
          <div className="stats-grid stats-grid--three">
            <StatCard
              label="Receitas concluídas"
              value={currency.format(sum('INCOME'))}
              detail="Nos últimos lançamentos carregados"
              icon={ArrowUpRight}
              tone="teal"
            />
            <StatCard
              label="Despesas concluídas"
              value={currency.format(sum('EXPENSE'))}
              detail="Nos últimos lançamentos carregados"
              icon={ArrowDownRight}
              tone="amber"
            />
            <StatCard
              label="Saldo dos registros"
              value={currency.format(sum('INCOME') - sum('EXPENSE'))}
              detail="Receitas menos despesas carregadas"
              icon={CircleDollarSign}
              tone="blue"
            />
          </div>
          <Panel
            title="Lançamentos recentes"
            description={`Movimentações financeiras · ${year}`}
          >
            {!rows.length ? (
              <EmptyState message="Ainda não há lançamentos neste período." />
            ) : (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Descrição</th>
                      <th>Data</th>
                      <th>Tipo</th>
                      <th>Status</th>
                      <th className="align-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 20).map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.description}</strong>
                          {item.isSensitive && (
                            <span className="sensitive-tag">Sensível</span>
                          )}
                        </td>
                        <td>
                          {transactionDate.format(
                            new Date(`${item.transactionDate}T12:00:00`),
                          )}
                        </td>
                        <td>
                          <span
                            className={`type-label type-label--${item.transactionType.toLowerCase()}`}
                          >
                            {item.transactionType === 'INCOME'
                              ? 'Receita'
                              : item.transactionType === 'EXPENSE'
                                ? 'Despesa'
                                : 'Transferência'}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`status-pill status-pill--${item.status.toLowerCase()}`}
                          >
                            {formatLabel(item.status)}
                          </span>
                        </td>
                        <td className="align-right amount-cell">
                          {currency.format(Number(item.amount))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalRecords > rows.length && (
                  <p className="table-footnote">
                    Exibindo os 100 registros mais recentes de {totalRecords}{' '}
                    lançamentos.
                  </p>
                )}
              </div>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}

function formatLabel(value: string) {
  const labels: Record<string, string> = {
    COMPLETED: 'Concluído',
    PENDING: 'Pendente',
    CANCELLED: 'Cancelado',
    REVERSED: 'Estornado',
  };
  return labels[value] ?? value;
}
