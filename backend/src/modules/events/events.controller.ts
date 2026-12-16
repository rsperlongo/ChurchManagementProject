import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { ChurchEvent } from './entities/event.entity';
import { EventParticipant } from './entities/event-participant.entity';
import { EventsService } from './events.service';

@ApiTags('Events')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('events')
export class EventsController {
  constructor(private readonly service: EventsService) {}
  @Get() findEvents(@Query('scope') scope?: string): Promise<ChurchEvent[]> {
    return this.service.findEvents(scope);
  }
  @Get(':id') findEvent(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ChurchEvent> {
    return this.service.findEvent(id);
  }
  @Post() createEvent(@Body() dto: Partial<ChurchEvent>): Promise<ChurchEvent> {
    return this.service.createEvent(dto);
  }
  @Patch(':id') updateEvent(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<ChurchEvent>,
  ): Promise<ChurchEvent> {
    return this.service.updateEvent(id, dto);
  }
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  removeEvent(@Param('id', ParseUUIDPipe) id: string): Promise<ChurchEvent> {
    return this.service.cancelEvent(id);
  }
  @Get(':id/participants') findParticipants(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<EventParticipant[]> {
    return this.service.findParticipants(id);
  }
  @Post(':id/participants') registerParticipant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<EventParticipant>,
  ): Promise<EventParticipant> {
    return this.service.registerParticipant({ ...dto, eventId: id });
  }
  @Post('participants/:participantId/check-in') checkIn(
    @Param('participantId', ParseUUIDPipe) participantId: string,
  ): Promise<EventParticipant> {
    return this.service.checkIn(participantId);
  }
}
