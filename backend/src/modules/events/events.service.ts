import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { ChurchEvent, EventStatus } from './entities/event.entity';
import { EventParticipant } from './entities/event-participant.entity';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(ChurchEvent)
    private readonly events: Repository<ChurchEvent>,
    @InjectRepository(EventParticipant)
    private readonly participants: Repository<EventParticipant>,
  ) {}
  findEvents(scope?: string): Promise<ChurchEvent[]> {
    return this.events.find({
      where: scope ? { eventScope: scope as ChurchEvent['eventScope'] } : {},
      order: { startDate: 'DESC' },
    });
  }
  async findEvent(id: string): Promise<ChurchEvent> {
    const event = await this.events.findOne({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }
  createEvent(dto: DeepPartial<ChurchEvent>): Promise<ChurchEvent> {
    return this.events.save(this.events.create(dto));
  }
  async updateEvent(
    id: string,
    dto: DeepPartial<ChurchEvent>,
  ): Promise<ChurchEvent> {
    const event = await this.findEvent(id);
    Object.assign(event, dto);
    return this.events.save(event);
  }
  async cancelEvent(id: string): Promise<ChurchEvent> {
    const event = await this.findEvent(id);
    event.status = EventStatus.CANCELLED;
    return this.events.save(event);
  }
  findParticipants(eventId: string): Promise<EventParticipant[]> {
    return this.participants.find({
      where: { eventId },
      order: { registrationDate: 'DESC' },
    });
  }
  registerParticipant(
    dto: DeepPartial<EventParticipant>,
  ): Promise<EventParticipant> {
    return this.participants.save(this.participants.create(dto));
  }
  async checkIn(id: string): Promise<EventParticipant> {
    const participant = await this.participants.findOne({ where: { id } });
    if (!participant) throw new NotFoundException('Participant not found');
    participant.checkedIn = true;
    participant.checkInTime = new Date();
    return this.participants.save(participant);
  }
}
