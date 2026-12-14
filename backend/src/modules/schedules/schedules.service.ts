import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { ScheduleAssignment } from './entities/schedule-assignment.entity';
import { ServiceSchedule } from './entities/schedule.entity';
import { Unavailability } from './entities/unavailability.entity';

@Injectable()
export class SchedulesService {
  constructor(
    @InjectRepository(Department)
    private readonly departments: Repository<Department>,
    @InjectRepository(ServiceSchedule)
    private readonly schedules: Repository<ServiceSchedule>,
    @InjectRepository(ScheduleAssignment)
    private readonly assignments: Repository<ScheduleAssignment>,
    @InjectRepository(Unavailability)
    private readonly unavailabilities: Repository<Unavailability>,
  ) {}
  findDepartments(): Promise<Department[]> {
    return this.departments.find({ order: { name: 'ASC' } });
  }
  createDepartment(dto: DeepPartial<Department>): Promise<Department> {
    return this.departments.save(this.departments.create(dto));
  }
  findSchedules(date?: string): Promise<ServiceSchedule[]> {
    return this.schedules.find({
      where: date ? { scheduleDate: date } : {},
      order: { scheduleDate: 'ASC', startTime: 'ASC' },
    });
  }
  async createSchedule(
    dto: DeepPartial<ServiceSchedule>,
  ): Promise<ServiceSchedule> {
    return this.schedules.save(this.schedules.create(dto));
  }
  findAssignments(scheduleId: string): Promise<ScheduleAssignment[]> {
    return this.assignments.find({
      where: { scheduleId },
      order: { createdAt: 'ASC' },
    });
  }
  async assign(
    scheduleId: string,
    dto: DeepPartial<ScheduleAssignment>,
  ): Promise<ScheduleAssignment> {
    const schedule = await this.schedules.findOne({
      where: { id: scheduleId },
    });
    if (!schedule) throw new NotFoundException('Schedule not found');
    return this.assignments.save(
      this.assignments.create({ ...dto, scheduleId }),
    );
  }
  async updateAssignment(
    id: string,
    dto: DeepPartial<ScheduleAssignment>,
  ): Promise<ScheduleAssignment> {
    const assignment = await this.assignments.findOne({ where: { id } });
    if (!assignment) throw new NotFoundException('Assignment not found');
    Object.assign(assignment, dto);
    return this.assignments.save(assignment);
  }
  createUnavailability(
    dto: DeepPartial<Unavailability>,
  ): Promise<Unavailability> {
    if (dto.startDate && dto.endDate && dto.endDate < dto.startDate)
      throw new BadRequestException('endDate must be on or after startDate');
    return this.unavailabilities.save(this.unavailabilities.create(dto));
  }
  findUnavailabilities(personId?: string): Promise<Unavailability[]> {
    return this.unavailabilities.find({
      where: personId ? { personId } : {},
      order: { startDate: 'ASC' },
    });
  }
}
