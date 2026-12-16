import { Repository } from 'typeorm';
import { ChurchEvent, EventStatus } from './entities/event.entity';
import { EventParticipant } from './entities/event-participant.entity';
jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

import { EventsService } from './events.service';

describe('EventsService', () => {
  describe('cancelEvent', () => {
    it('marks the event as cancelled without deleting its record', async () => {
      const event = {
        id: 'event-id',
        status: EventStatus.SCHEDULED,
      } as ChurchEvent;
      const saveEvent = jest.fn((value: ChurchEvent) => Promise.resolve(value));
      const events = {
        findOne: jest.fn().mockResolvedValue(event),
        save: saveEvent,
      } as unknown as Repository<ChurchEvent>;
      const participants = {} as Repository<EventParticipant>;
      const service = new EventsService(events, participants);

      const result = await service.cancelEvent(event.id);

      expect(result.status).toBe(EventStatus.CANCELLED);
      expect(saveEvent).toHaveBeenCalledWith(event);
    });
  });
});
