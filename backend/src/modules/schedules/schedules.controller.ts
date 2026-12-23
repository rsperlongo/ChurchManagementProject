import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { Department } from './entities/department.entity';
import { ScheduleAssignment } from './entities/schedule-assignment.entity';
import { ServiceSchedule } from './entities/schedule.entity';
import { Unavailability } from './entities/unavailability.entity';
import { SchedulesService } from './schedules.service';

@ApiTags('Schedules')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('schedules')
export class SchedulesController {
  constructor(private readonly service: SchedulesService) {}
  @Get('departments') findDepartments(): Promise<Department[]> {
    return this.service.findDepartments();
  }
  @Post('departments') createDepartment(
    @Body() dto: Partial<Department>,
  ): Promise<Department> {
    return this.service.createDepartment(dto);
  }
  @Get() findSchedules(
    @Query('date') date?: string,
  ): Promise<ServiceSchedule[]> {
    return this.service.findSchedules(date);
  }
  @Post() createSchedule(
    @Body() dto: Partial<ServiceSchedule>,
  ): Promise<ServiceSchedule> {
    return this.service.createSchedule(dto);
  }
  @Get(':id/assignments') findAssignments(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<ScheduleAssignment[]> {
    return this.service.findAssignments(id);
  }
  @Post(':id/assignments') assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<ScheduleAssignment>,
  ): Promise<ScheduleAssignment> {
    return this.service.assign(id, dto);
  }
  @Patch('assignments/:id') updateAssignment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<ScheduleAssignment>,
  ): Promise<ScheduleAssignment> {
    return this.service.updateAssignment(id, dto);
  }
  @Post('unavailabilities') createUnavailability(
    @Body() dto: Partial<Unavailability>,
  ): Promise<Unavailability> {
    return this.service.createUnavailability(dto);
  }
  @Get('unavailabilities') findUnavailabilities(
    @Query('personId') personId?: string,
  ): Promise<Unavailability[]> {
    return this.service.findUnavailabilities(personId);
  }
}
