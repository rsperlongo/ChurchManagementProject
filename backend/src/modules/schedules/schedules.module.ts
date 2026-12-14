import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Department } from './entities/department.entity';
import { ScheduleAssignment } from './entities/schedule-assignment.entity';
import { ServiceSchedule } from './entities/schedule.entity';
import { Unavailability } from './entities/unavailability.entity';
import { SchedulesController } from './schedules.controller';
import { SchedulesService } from './schedules.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Department,
      ServiceSchedule,
      ScheduleAssignment,
      Unavailability,
    ]),
  ],
  controllers: [SchedulesController],
  providers: [SchedulesService],
})
export class SchedulesModule {}
