import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CalendarPlus } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { apiRequest, ApiError } from '../../../shared/api/http-client';
import { queryKeys } from '../../../shared/api/query-keys';
import type {
  ChurchEvent,
  CreateChurchEventInput,
} from '../../../shared/types/common.types';
import { FormField } from '../../../shared/ui/FormField';

const eventSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, 'Informe o nome do evento.')
      .max(255, 'O nome deve ter até 255 caracteres.'),
    eventScope: z.enum(['CHURCH', 'RECANTO']),
    eventType: z.string(),
    startDate: z.string().min(1, 'Informe a data de início.'),
    endDate: z.string(),
    startTime: z.string(),
    location: z.string().max(255, 'Use até 255 caracteres.'),
    description: z.string(),
  })
  .superRefine((values, context) => {
    if (values.endDate && values.endDate < values.startDate) {
      context.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'A data de término deve ser igual ou posterior ao início.',
      });
    }
  });

type EventFormValues = z.infer<typeof eventSchema>;

function localDate(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

const defaultValues: EventFormValues = {
  name: '',
  eventScope: 'CHURCH',
  eventType: '',
  startDate: localDate(),
  endDate: '',
  startTime: '',
  location: '',
  description: '',
};

const eventTypes = [
  { value: 'WORSHIP_SERVICE', label: 'Culto' },
  { value: 'PRAYER_MEETING', label: 'Reunião de oração' },
  { value: 'BIBLE_STUDY', label: 'Estudo bíblico' },
  { value: 'RETREAT', label: 'Retiro' },
  { value: 'CONFERENCE', label: 'Conferência' },
  { value: 'SPECIAL_EVENT', label: 'Evento especial' },
  { value: 'WEDDING', label: 'Casamento' },
  { value: 'FUNERAL', label: 'Funeral' },
  { value: 'BAPTISM_SERVICE', label: 'Batismo' },
  { value: 'COMMUNION', label: 'Santa Ceia' },
  { value: 'OTHER', label: 'Outro' },
];

export function EventRegistrationPage() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { id: eventId } = useParams<{ id: string }>();
  const eventQuery = useQuery({
    queryKey: queryKeys.events.event(eventId ?? ''),
    queryFn: () => apiRequest<ChurchEvent>(`/events/${eventId}`),
    enabled: Boolean(eventId),
  });
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues,
  });
  useEffect(() => {
    const event = eventQuery.data;
    if (!event) return;
    form.reset({
      name: event.name,
      eventScope: event.eventScope,
      eventType: event.eventType ?? '',
      startDate: event.startDate.slice(0, 10),
      endDate: event.endDate?.slice(0, 10) ?? '',
      startTime: event.startTime?.slice(0, 5) ?? '',
      location: event.location ?? '',
      description: event.description ?? '',
    });
  }, [eventQuery.data, form]);
  const saveEvent = useMutation({
    mutationFn: (input: CreateChurchEventInput) =>
      apiRequest<ChurchEvent>(eventId ? `/events/${eventId}` : '/events', {
        method: eventId ? 'PATCH' : 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async (event) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.events.all });
      navigate('/eventos', {
        replace: true,
        state: eventId
          ? { updatedEventName: event.name }
          : { createdEventName: event.name },
      });
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    const optionalValue = (value: string) =>
      value.trim() || (eventId ? null : undefined);
    saveEvent.mutate({
      name: values.name.trim(),
      eventScope: values.eventScope,
      eventType: optionalValue(values.eventType),
      startDate: values.startDate,
      endDate: optionalValue(values.endDate),
      startTime: optionalValue(values.startTime),
      location: optionalValue(values.location),
      description: optionalValue(values.description),
    });
  });

  const mutationError = saveEvent.error;

  if (eventId && eventQuery.isPending) {
    return <div className="page-loading">Carregando evento...</div>;
  }

  if (eventId && eventQuery.error) {
    return (
      <div className="page-stack">
        <div className="form-alert" role="alert">
          {eventQuery.error instanceof ApiError
            ? eventQuery.error.message
            : 'Não foi possível carregar o evento.'}
        </div>
        <Link to="/eventos" className="button button--subtle">
          <ArrowLeft size={16} /> Voltar para eventos
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div>
          <span className="eyebrow">AGENDA DA COMUNIDADE</span>
          <h1>{eventId ? 'Editar evento' : 'Cadastrar evento'}</h1>
          <p>
            {eventId
              ? 'Atualize os dados da programação.'
              : 'Adicione uma programação da igreja ou do Recanto.'}
          </p>
        </div>
        <Link to="/eventos" className="button button--subtle">
          <ArrowLeft size={16} /> Voltar para eventos
        </Link>
      </div>

      <section className="panel registration-panel">
        <header className="panel-header">
          <div>
            <h2>Detalhes do evento</h2>
            <p>Informe os dados principais da programação.</p>
          </div>
          <span className="registration-icon">
            <CalendarPlus size={19} />
          </span>
        </header>

        <form className="registration-form" onSubmit={onSubmit} noValidate>
          {mutationError && (
            <div className="form-alert" role="alert">
              {mutationError instanceof ApiError
                ? mutationError.message
                : 'Não foi possível salvar o evento. Tente novamente.'}
            </div>
          )}

          <div className="form-grid form-grid--two">
            <FormField
              id="name"
              label="Nome do evento"
              required
              error={form.formState.errors.name?.message}
            >
              <input
                id="name"
                className="form-control"
                maxLength={255}
                aria-invalid={Boolean(form.formState.errors.name)}
                aria-describedby={
                  form.formState.errors.name ? 'name-error' : undefined
                }
                {...form.register('name')}
              />
            </FormField>
            <FormField
              id="eventScope"
              label="Local / unidade"
              required
              error={form.formState.errors.eventScope?.message}
            >
              <select
                id="eventScope"
                className="form-control"
                {...form.register('eventScope')}
              >
                <option value="CHURCH">Igreja</option>
                <option value="RECANTO">Recanto Presbiteriano</option>
              </select>
            </FormField>
            <FormField
              id="eventType"
              label="Tipo de evento"
              error={form.formState.errors.eventType?.message}
            >
              <select
                id="eventType"
                className="form-control"
                {...form.register('eventType')}
              >
                <option value="">Selecione um tipo</option>
                {eventTypes.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField
              id="startDate"
              label="Data de início"
              required
              error={form.formState.errors.startDate?.message}
            >
              <input
                id="startDate"
                type="date"
                className="form-control"
                aria-invalid={Boolean(form.formState.errors.startDate)}
                aria-describedby={
                  form.formState.errors.startDate
                    ? 'startDate-error'
                    : undefined
                }
                {...form.register('startDate')}
              />
            </FormField>
            <FormField
              id="endDate"
              label="Data de término"
              error={form.formState.errors.endDate?.message}
            >
              <input
                id="endDate"
                type="date"
                className="form-control"
                min={form.watch('startDate')}
                {...form.register('endDate')}
              />
            </FormField>
            <FormField
              id="startTime"
              label="Horário de início"
              error={form.formState.errors.startTime?.message}
            >
              <input
                id="startTime"
                type="time"
                className="form-control"
                {...form.register('startTime')}
              />
            </FormField>
            <FormField
              id="location"
              label="Local"
              error={form.formState.errors.location?.message}
            >
              <input
                id="location"
                className="form-control"
                maxLength={255}
                {...form.register('location')}
              />
            </FormField>
            <FormField
              id="description"
              label="Descrição"
              error={form.formState.errors.description?.message}
              className="form-field--wide"
            >
              <textarea
                id="description"
                className="form-control form-control--textarea"
                rows={4}
                {...form.register('description')}
              />
            </FormField>
          </div>

          <footer className="form-actions">
            <Link to="/eventos" className="button button--subtle">
              Cancelar
            </Link>
            <button
              type="submit"
              className="button button--primary"
              disabled={saveEvent.isPending}
            >
              {saveEvent.isPending
                ? 'Salvando...'
                : eventId
                  ? 'Salvar alterações'
                  : 'Salvar evento'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
