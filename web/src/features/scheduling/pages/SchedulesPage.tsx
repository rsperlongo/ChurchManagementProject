import { CalendarCheck2, Clock3 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type { ServiceSchedule } from '../../../shared/types/common.types';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

export function SchedulesPage() {
  const today = new Date().toISOString().slice(0, 10);
  const result = useQuery({
    queryKey: queryKeys.schedules.list(today),
    queryFn: () => apiRequest<ServiceSchedule[]>('/schedules'),
  });
  const upcoming = (result.data ?? []).filter(
    (item) => item.scheduleDate >= today,
  );

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SERVIÇO E VOLUNTARIADO</span>
          <h1>Escalas</h1>
          <p>Organização das equipes e próximos serviços.</p>
        </div>
        <div className="heading-count">
          <CalendarCheck2 size={17} /> {upcoming.length} próximas
        </div>
      </div>
      <Panel
        title="Próximas escalas"
        description="Programações a partir de hoje"
      >
        {result.isLoading ? (
          <QueryLoading label="Carregando escalas..." />
        ) : result.isError ? (
          <QueryError message="Não foi possível carregar as escalas." />
        ) : !upcoming.length ? (
          <EmptyState message="Não há escalas futuras cadastradas." />
        ) : (
          <div className="schedule-list">
            {upcoming.map((schedule) => (
              <article className="schedule-row" key={schedule.id}>
                <div className="schedule-day">
                  <strong>
                    {new Date(`${schedule.scheduleDate}T12:00:00`)
                      .getDate()
                      .toString()
                      .padStart(2, '0')}
                  </strong>
                  <span>
                    {new Date(`${schedule.scheduleDate}T12:00:00`)
                      .toLocaleDateString('pt-BR', { month: 'short' })
                      .replace('.', '')}
                  </span>
                </div>
                <div className="schedule-copy">
                  <strong>{schedule.title}</strong>
                  <span>
                    {dateFormat.format(
                      new Date(`${schedule.scheduleDate}T12:00:00`),
                    )}
                  </span>
                </div>
                <div className="schedule-meta">
                  <span
                    className={`status-pill status-pill--${schedule.status.toLowerCase()}`}
                  >
                    {formatStatus(schedule.status)}
                  </span>
                  {schedule.startTime && (
                    <span className="schedule-time">
                      <Clock3 size={14} />
                      {schedule.startTime.slice(0, 5)}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

function formatStatus(status: string) {
  const labels: Record<string, string> = {
    PUBLISHED: 'Publicada',
    DRAFT: 'Rascunho',
    COMPLETED: 'Concluída',
    CANCELLED: 'Cancelada',
  };
  return labels[status] ?? status;
}
