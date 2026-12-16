import { CalendarDays, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../../app/providers/useAuth';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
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
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();
  const routeMessage = location.state as {
    createdEventName?: string;
    updatedEventName?: string;
  } | null;
  const [actionMessage, setActionMessage] = useState('');
  const result = useQuery({
    queryKey: queryKeys.events.list(),
    queryFn: () => apiRequest<ChurchEvent[]>('/events'),
  });
  const cancelEvent = useMutation({
    mutationFn: (event: ChurchEvent) =>
      apiRequest<ChurchEvent>(`/events/${event.id}`, { method: 'DELETE' }),
    onSuccess: async (event) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      setActionMessage(`O evento ${event.name} foi cancelado.`);
    },
  });
  const events = result.data ?? [];
  const isAdmin = session?.user.role === 'ADMIN';

  const confirmCancel = (event: ChurchEvent) => {
    if (
      !window.confirm(
        `Excluir o evento ${event.name}? Ele será marcado como cancelado e seu histórico será preservado.`,
      )
    ) {
      return;
    }

    setActionMessage('');
    cancelEvent.mutate(event);
  };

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
          {isAdmin && (
            <Link to="/eventos/novo" className="button button--primary">
              <Plus size={16} /> Cadastrar evento
            </Link>
          )}
        </div>
      </div>
      {routeMessage?.createdEventName && (
        <div className="form-success" role="status">
          Evento {routeMessage.createdEventName} cadastrado com sucesso.
        </div>
      )}
      {routeMessage?.updatedEventName && (
        <div className="form-success" role="status">
          Evento {routeMessage.updatedEventName} atualizado com sucesso.
        </div>
      )}
      {actionMessage && (
        <div className="form-success" role="status">
          {actionMessage}
        </div>
      )}
      {cancelEvent.isError && (
        <div className="form-alert" role="alert">
          {cancelEvent.error instanceof ApiError
            ? cancelEvent.error.message
            : 'Não foi possível cancelar o evento. Tente novamente.'}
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
                    {eventStatuses[event.status] ?? event.status}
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
                {isAdmin && (
                  <div className="event-card-actions">
                    <Link
                      to={`/eventos/${event.id}/editar`}
                      className="row-action"
                      aria-label={`Editar ${event.name}`}
                      title="Editar evento"
                    >
                      <Pencil size={15} />
                    </Link>
                    {event.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        className="row-action row-action--danger"
                        aria-label={`Excluir ${event.name}`}
                        title="Cancelar evento"
                        onClick={() => confirmCancel(event)}
                        disabled={cancelEvent.isPending}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

const eventStatuses: Record<string, string> = {
  SCHEDULED: 'Programado',
  CANCELLED: 'Cancelado',
  COMPLETED: 'Concluído',
  DRAFT: 'Rascunho',
  IN_PROGRESS: 'Em andamento',
};

function formatName(value: string) {
  return value
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^\w/, (letter) => letter.toUpperCase());
}
