import { CalendarDays, MapPin, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'react-router-dom';
import { apiRequest } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type { ChurchEvent } from '../../../shared/types/common.types';
import {
  EmptyState,
  QueryError,
  QueryLoading,
} from '../../../shared/ui/Feedback';
import { Panel } from '../../../shared/ui/Panel';

const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

export function EventsPage() {
  const location = useLocation();
  const createdEventName = (
    location.state as { createdEventName?: string } | null
  )?.createdEventName;
  const result = useQuery({
    queryKey: queryKeys.events.list(),
    queryFn: () => apiRequest<ChurchEvent[]>('/events'),
  });
  const events = result.data ?? [];

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">AGENDA DA COMUNIDADE</span>
          <h1>Eventos</h1>
          <p>Programação da igreja e atividades do Recanto.</p>
        </div>
        <div className="page-heading-actions">
          <div className="heading-count">
            <CalendarDays size={17} /> {events.length} eventos
          </div>
          <Link to="/eventos/novo" className="button button--primary">
            <Plus size={16} /> Cadastrar evento
          </Link>
        </div>
      </div>
      {createdEventName && (
        <div className="form-success" role="status">
          Evento {createdEventName} cadastrado com sucesso.
        </div>
      )}
      <Panel title="Programação" description="Eventos cadastrados no sistema">
        {result.isLoading ? (
          <QueryLoading label="Carregando eventos..." />
        ) : result.isError ? (
          <QueryError message="Não foi possível carregar os eventos." />
        ) : !events.length ? (
          <EmptyState message="Nenhum evento cadastrado." />
        ) : (
          <div className="event-grid">
            {events.map((event) => (
              <article className="event-card" key={event.id}>
                <div className="event-card-date">
                  <CalendarDays size={19} />
                  <span>
                    {dateFormat.format(new Date(`${event.startDate}T12:00:00`))}
                  </span>
                </div>
                <div className="event-card-title">
                  <h3>{event.name}</h3>
                  <span
                    className={`status-pill status-pill--${event.status.toLowerCase()}`}
                  >
                    {event.status === 'SCHEDULED' ? 'Programado' : event.status}
                  </span>
                </div>
                <p>
                  {event.eventType
                    ? formatName(event.eventType)
                    : event.eventScope === 'RECANTO'
                      ? 'Recanto'
                      : 'Igreja'}
                  {event.startTime ? ` · ${event.startTime.slice(0, 5)}` : ''}
                </p>
                {event.location && (
                  <span className="event-location">
                    <MapPin size={15} />
                    {event.location}
                  </span>
                )}
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

function formatName(value: string) {
  return value
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());
}
