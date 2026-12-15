import {
  ArrowUpRight,
  CalendarCheck2,
  CalendarDays,
  Church,
  CircleDollarSign,
  Users,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../../app/providers/useAuth';
import { apiRequest } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  ChurchEvent,
  MembershipStatistics,
  PaginatedResponse,
  ServiceSchedule,
  Transaction,
} from '../../../shared/types/common.types';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';
import { StatCard } from '../../../shared/ui/StatCard';

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

export function DashboardPage() {
  const { session } = useAuth();
  const isAdmin = session?.user.role === 'ADMIN';
  const year = new Date().getFullYear();

  const statistics = useQuery({
    queryKey: queryKeys.membership.statistics(),
    queryFn: () => apiRequest<MembershipStatistics>('/core/persons/statistics'),
  });
  const transactions = useQuery({
    queryKey: queryKeys.finance.transactions(year),
    queryFn: () =>
      apiRequest<PaginatedResponse<Transaction>>(
        `/finance/transactions?from=${year}-01-01&to=${year}-12-31&limit=100`,
      ),
    enabled: isAdmin,
  });
  const events = useQuery({
    queryKey: queryKeys.events.list(),
    queryFn: () => apiRequest<ChurchEvent[]>('/events'),
    enabled: isAdmin,
  });
  const schedules = useQuery({
    queryKey: queryKeys.schedules.list(new Date().toISOString().slice(0, 10)),
    queryFn: () => apiRequest<ServiceSchedule[]>('/schedules'),
    enabled: isAdmin,
  });

  const chartData = buildMonthlyTotals(transactions.data?.data ?? [], year);
  const income = (transactions.data?.data ?? [])
    .filter(
      (transaction) =>
        transaction.transactionType === 'INCOME' &&
        transaction.status === 'COMPLETED',
    )
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const expenses = (transactions.data?.data ?? [])
    .filter(
      (transaction) =>
        transaction.transactionType === 'EXPENSE' &&
        transaction.status === 'COMPLETED',
    )
    .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
  const upcomingEvents = (events.data ?? [])
    .filter((event) => event.startDate >= new Date().toISOString().slice(0, 10))
    .slice(0, 4);
  const upcomingSchedules = (schedules.data ?? [])
    .filter(
      (item) => item.scheduleDate >= new Date().toISOString().slice(0, 10),
    )
    .slice(0, 4);

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            {new Intl.DateTimeFormat('pt-BR', {
              weekday: 'long',
              day: '2-digit',
              month: 'short',
            })
              .format(new Date())
              .toUpperCase()}
          </span>
          <h1>
            Bom dia, {session?.user.username}{' '}
            <span className="heading-wave">✦</span>
          </h1>
          <p>Acompanhe os principais indicadores da comunidade.</p>
        </div>
        <div className="heading-badge">
          <span className="status-dot" /> Dados atualizados
        </div>
      </div>

      {statistics.isLoading ? (
        <QueryLoading label="Carregando indicadores..." />
      ) : statistics.isError ? (
        <QueryError message="Não foi possível carregar os indicadores de membresia." />
      ) : (
        <div className="stats-grid">
          <StatCard
            label="Pessoas cadastradas"
            value={statistics.data?.total.toLocaleString('pt-BR') ?? '0'}
            detail="Base completa da comunidade"
            icon={Users}
            tone="teal"
          />
          <StatCard
            label="Membros comungantes"
            value={(statistics.data?.byStatus.COMMUNING ?? 0).toLocaleString(
              'pt-BR',
            )}
            detail="Membros ativos na comunhão"
            icon={Church}
            tone="blue"
          />
          <StatCard
            label="Visitantes"
            value={(statistics.data?.byStatus.VISITOR ?? 0).toLocaleString(
              'pt-BR',
            )}
            detail="Registrados no sistema"
            icon={ArrowUpRight}
            tone="amber"
          />
          {isAdmin ? (
            <StatCard
              label="Eventos futuros"
              value={
                events.data
                  ?.filter(
                    (event) =>
                      event.startDate >= new Date().toISOString().slice(0, 10),
                  )
                  .length.toString() ?? '—'
              }
              detail="Programados no calendário"
              icon={CalendarDays}
              tone="violet"
            />
          ) : (
            <StatCard
              label="Seu acesso"
              value="Membresia"
              detail="Visão geral da comunidade"
              icon={CalendarCheck2}
              tone="violet"
            />
          )}
        </div>
      )}

      {isAdmin && (
        <div className="dashboard-grid">
          <Panel
            title="Resumo financeiro"
            description={`Últimos 100 lançamentos · ${year}`}
            className="chart-panel"
          >
            {transactions.isLoading ? (
              <QueryLoading />
            ) : transactions.isError ? (
              <QueryError message="Não foi possível carregar os lançamentos financeiros." />
            ) : (
              <>
                <div className="finance-totals">
                  <div>
                    <span className="legend-dot legend-dot--income" /> Receitas{' '}
                    <strong>{currencyFormatter.format(income)}</strong>
                  </div>
                  <div>
                    <span className="legend-dot legend-dot--expense" /> Despesas{' '}
                    <strong>{currencyFormatter.format(expenses)}</strong>
                  </div>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{ top: 12, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid stroke="#edf0f4" vertical={false} />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8a94a6', fontSize: 12 }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8a94a6', fontSize: 11 }}
                        tickFormatter={(value: number) =>
                          `${Math.round(value / 1000)}k`
                        }
                      />
                      <Tooltip
                        formatter={(value) =>
                          currencyFormatter.format(Number(value))
                        }
                      />
                      <Line
                        type="monotone"
                        dataKey="income"
                        name="Receitas"
                        stroke="#398f85"
                        strokeWidth={2.5}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="expense"
                        name="Despesas"
                        stroke="#e5a84b"
                        strokeWidth={2.5}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </Panel>

          <Panel
            title="Próximas atividades"
            description="Eventos e escalas programados"
            className="activities-panel"
          >
            {events.isLoading || schedules.isLoading ? (
              <QueryLoading />
            ) : events.isError || schedules.isError ? (
              <QueryError message="Não foi possível carregar a agenda." />
            ) : (
              <div className="activity-list">
                {[
                  ...upcomingEvents.map((event) => ({
                    id: event.id,
                    title: event.name,
                    date: event.startDate,
                    time: event.startTime,
                    kind: 'Evento',
                  })),
                  ...upcomingSchedules.map((item) => ({
                    id: item.id,
                    title: item.title,
                    date: item.scheduleDate,
                    time: item.startTime,
                    kind: 'Escala',
                  })),
                ]
                  .sort((a, b) => a.date.localeCompare(b.date))
                  .slice(0, 5)
                  .map((activity) => (
                    <div
                      className="activity-row"
                      key={`${activity.kind}-${activity.id}`}
                    >
                      <div className="activity-date">
                        <strong>
                          {new Date(`${activity.date}T12:00:00`)
                            .getDate()
                            .toString()
                            .padStart(2, '0')}
                        </strong>
                        <span>
                          {new Date(`${activity.date}T12:00:00`)
                            .toLocaleDateString('pt-BR', { month: 'short' })
                            .replace('.', '')}
                        </span>
                      </div>
                      <div className="activity-copy">
                        <strong>{activity.title}</strong>
                        <span>
                          {activity.kind}
                          {activity.time
                            ? ` · ${activity.time.slice(0, 5)}`
                            : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                {upcomingEvents.length === 0 &&
                  upcomingSchedules.length === 0 && (
                    <EmptyState message="Nenhuma atividade programada." />
                  )}
                <Link className="panel-link" to="/eventos">
                  Ver calendário <ArrowUpRight size={15} />
                </Link>
              </div>
            )}
          </Panel>
        </div>
      )}

      {!isAdmin && (
        <Panel
          title="Visão da comunidade"
          description="Distribuição atual das pessoas cadastradas"
        >
          {statistics.isError ? (
            <QueryError message="Não foi possível carregar a distribuição de membresia." />
          ) : (
            <div className="status-summary">
              {Object.entries(statistics.data?.byStatus ?? {}).map(
                ([status, count]) => (
                  <div className="status-summary-item" key={status}>
                    <span>{formatStatus(status)}</span>
                    <strong>{count}</strong>
                    <div className="progress-track">
                      <span
                        style={{
                          width: `${statistics.data?.total ? Math.min((count / statistics.data.total) * 100, 100) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ),
              )}
            </div>
          )}
        </Panel>
      )}

      <div className="dashboard-footer-note">
        <CircleDollarSign size={17} />
        <span>
          Os dados exibidos respeitam as permissões do seu perfil de acesso.
        </span>
      </div>
    </div>
  );
}

function buildMonthlyTotals(transactions: Transaction[], year: number) {
  const months = Array.from({ length: 12 }, (_, index) => ({
    month: new Date(year, index, 1)
      .toLocaleDateString('pt-BR', { month: 'short' })
      .replace('.', ''),
    income: 0,
    expense: 0,
  }));
  transactions.forEach((transaction) => {
    const monthIndex = new Date(
      `${transaction.transactionDate}T12:00:00`,
    ).getMonth();
    const month = months[monthIndex];
    if (month && transaction.status === 'COMPLETED') {
      if (transaction.transactionType === 'INCOME')
        month.income += Number(transaction.amount);
      if (transaction.transactionType === 'EXPENSE')
        month.expense += Number(transaction.amount);
    }
  });
  return months;
}

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());
}
