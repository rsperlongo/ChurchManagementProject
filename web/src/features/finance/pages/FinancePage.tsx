import { ArrowDownRight, ArrowUpRight, CircleDollarSign } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiRequest } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  FinanceSummary,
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
const compactCurrency = new Intl.NumberFormat('pt-BR', {
  notation: 'compact',
  maximumFractionDigits: 1,
});
const transactionDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function FinancePage() {
  const year = new Date().getFullYear();
  const summary = useQuery({
    queryKey: queryKeys.finance.summary(year),
    queryFn: () => apiRequest<FinanceSummary>(`/finance/summary?year=${year}`),
  });
  const recentTransactions = useQuery({
    queryKey: queryKeys.finance.recentTransactions(),
    queryFn: () =>
      apiRequest<PaginatedResponse<Transaction>>(
        '/finance/transactions?page=1&limit=20',
      ),
  });
  const rows = recentTransactions.data?.data ?? [];
  const totalRecords = recentTransactions.data?.total ?? 0;
  const chartData = (summary.data?.monthly ?? []).map((item) => ({
    ...item,
    monthLabel: new Date(year, item.month - 1, 1)
      .toLocaleDateString('pt-BR', { month: 'short' })
      .replace('.', ''),
  }));
  const isLoading = summary.isLoading || recentTransactions.isLoading;
  const isError = summary.isError || recentTransactions.isError;

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ADMINISTRAÇÃO</span>
          <h1>Financeiro</h1>
          <p>Resumo anual e lançamentos mais recentes.</p>
        </div>
        <div className="heading-count">
          <CircleDollarSign size={17} /> Exercício {year}
        </div>
      </div>
      {isLoading ? (
        <QueryLoading label="Carregando dados financeiros..." />
      ) : isError || !summary.data ? (
        <QueryError message="Não foi possível carregar os dados financeiros." />
      ) : (
        <>
          <div className="stats-grid stats-grid--three">
            <StatCard
              label="Receitas concluídas"
              value={currency.format(Number(summary.data.income))}
              detail={`Total do exercício ${year}`}
              icon={ArrowUpRight}
              tone="teal"
            />
            <StatCard
              label="Despesas concluídas"
              value={currency.format(Number(summary.data.expenses))}
              detail={`Total do exercício ${year}`}
              icon={ArrowDownRight}
              tone="amber"
            />
            <StatCard
              label="Saldo dos registros"
              value={currency.format(Number(summary.data.balance))}
              detail="Receitas menos despesas concluídas"
              icon={CircleDollarSign}
              tone="blue"
            />
          </div>
          <Panel
            title="Receitas e despesas"
            description={`Valores concluídos por mês · ${year}`}
          >
            <div className="chart-container finance-chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
                  barCategoryGap="24%"
                >
                  <CartesianGrid stroke="#edf0f4" vertical={false} />
                  <XAxis
                    dataKey="monthLabel"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8a94a6', fontSize: 11 }}
                  />
                  <YAxis
                    width={72}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8a94a6', fontSize: 10 }}
                    tickFormatter={(value: number) =>
                      compactCurrency.format(value)
                    }
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      currency.format(Number(value)),
                      name,
                    ]}
                  />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Receitas"
                    fill="#398f85"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Despesas"
                    fill="#e5a84b"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
          <Panel
            title="Lançamentos recentes"
            description="Movimentações financeiras mais recentes, de todos os períodos."
          >
            {!rows.length ? (
              <EmptyState message="Ainda não há lançamentos financeiros." />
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
                    {rows.map((item) => (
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
                    Exibindo os {rows.length} lançamentos mais recentes de{' '}
                    {totalRecords} registros.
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
