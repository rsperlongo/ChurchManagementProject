import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChurchEvent } from './entities/event.entity';
import { EventParticipant } from './entities/event-participant.entity';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';

@Module({
  imports: [TypeOrmModule.forFeature([ChurchEvent, EventParticipant])],
  controllers: [EventsController],
  providers: [EventsService],
})
export class EventsModule {}
