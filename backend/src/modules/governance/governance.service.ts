import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Council } from './entities/council.entity';
import { EcclesiasticalRole } from './entities/ecclesiastical-role.entity';
import { Meeting } from './entities/meeting.entity';
import { Resolution } from './entities/resolution.entity';

@Injectable()
export class GovernanceService {
  constructor(
    @InjectRepository(EcclesiasticalRole)
    private readonly roles: Repository<EcclesiasticalRole>,
    @InjectRepository(Council) private readonly councils: Repository<Council>,
    @InjectRepository(Meeting) private readonly meetings: Repository<Meeting>,
    @InjectRepository(Resolution)
    private readonly resolutions: Repository<Resolution>,
  ) {}

  findRoles(): Promise<EcclesiasticalRole[]> {
    return this.roles.find({ order: { startDate: 'DESC' } });
  }
  createRole(
    dto: DeepPartial<EcclesiasticalRole>,
  ): Promise<EcclesiasticalRole> {
    return this.roles.save(this.roles.create(dto));
  }

  findCouncils(): Promise<Council[]> {
    return this.councils.find({ order: { name: 'ASC' } });
  }
  createCouncil(dto: DeepPartial<Council>): Promise<Council> {
    return this.councils.save(this.councils.create(dto));
  }

  findMeetings(): Promise<Meeting[]> {
    return this.meetings.find({ order: { meetingDate: 'DESC' } });
  }
  createMeeting(dto: DeepPartial<Meeting>): Promise<Meeting> {
    return this.meetings.save(this.meetings.create(dto));
  }

  findResolutions(meetingId?: string): Promise<Resolution[]> {
    return this.resolutions.find({
      where: meetingId ? { meetingId } : {},
      order: { createdAt: 'DESC' },
    });
  }
  createResolution(dto: DeepPartial<Resolution>): Promise<Resolution> {
    return this.resolutions.save(this.resolutions.create(dto));
  }

  async update<T extends object>(
    repository: Repository<T>,
    id: string,
    dto: DeepPartial<T>,
  ): Promise<T> {
    const entity = await repository.findOne({ where: { id } as never });
    if (!entity) throw new NotFoundException('Governance record not found');
    Object.assign(entity, dto);
    return repository.save(entity);
  }
}
