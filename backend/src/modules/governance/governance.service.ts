import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, DeepPartial, In, Repository } from 'typeorm';
import { Council } from './entities/council.entity';
import {
  EcclesiasticalRole,
  EcclesiasticalRoleType,
} from './entities/ecclesiastical-role.entity';
import { Person } from '../core/entities/person.entity';
import { Meeting } from './entities/meeting.entity';
import { Resolution } from './entities/resolution.entity';
import { MemberEcclesiasticalStatus } from './dto/update-member-status.dto';

const leadershipRoleTypes = [
  EcclesiasticalRoleType.DEACON,
  EcclesiasticalRoleType.ELDER,
  EcclesiasticalRoleType.SENIOR_PASTOR,
  EcclesiasticalRoleType.ASSISTANT_PASTOR,
];

export type ActiveLeadershipAssignment = EcclesiasticalRole & {
  person: Pick<Person, 'id' | 'fullName' | 'preferredName'>;
};

@Injectable()
export class GovernanceService {
  constructor(
    @InjectRepository(EcclesiasticalRole)
    private readonly roles: Repository<EcclesiasticalRole>,
    @InjectRepository(Council) private readonly councils: Repository<Council>,
    @InjectRepository(Meeting) private readonly meetings: Repository<Meeting>,
    @InjectRepository(Resolution)
    private readonly resolutions: Repository<Resolution>,
    @InjectRepository(Person)
    private readonly people: Repository<Person>,
    private readonly dataSource: DataSource,
  ) {}

  findRoles(): Promise<EcclesiasticalRole[]> {
    return this.roles.find({ order: { startDate: 'DESC' } });
  }

  async findActiveLeadershipRoles(): Promise<ActiveLeadershipAssignment[]> {
    const today = new Date().toISOString().slice(0, 10);
    const roles = await this.roles.find({
      where: { roleType: In(leadershipRoleTypes), isActive: true },
      order: { startDate: 'DESC' },
    });
    const activeRoles = roles.filter(
      (role) => !role.endDate || role.endDate >= today,
    );
    if (activeRoles.length === 0) return [];

    const people = await this.people.findBy({
      id: In(activeRoles.map((role) => role.personId)),
    });
    const peopleById = new Map(people.map((person) => [person.id, person]));

    return activeRoles.map((role) => {
      const person = peopleById.get(role.personId);
      if (!person) {
        throw new NotFoundException(
          `Person with ID ${role.personId} not found`,
        );
      }

      return {
        ...role,
        person: {
          id: person.id,
          fullName: person.fullName,
          preferredName: person.preferredName,
        },
      };
    });
  }

  async updateMemberStatus(
    personId: string,
    status: MemberEcclesiasticalStatus,
    userId: string,
  ): Promise<{ personId: string; status: MemberEcclesiasticalStatus }> {
    return this.dataSource.transaction(async (manager) => {
      const person = await manager.findOne(Person, {
        where: { id: personId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!person) {
        throw new NotFoundException(`Person with ID ${personId} not found`);
      }

      const today = new Date().toISOString().slice(0, 10);
      const roles = await manager.find(EcclesiasticalRole, {
        where: {
          personId,
          roleType: In(leadershipRoleTypes),
          isActive: true,
        },
      });
      const currentRoles = roles.filter(
        (role) => !role.endDate || role.endDate >= today,
      );
      const currentStatus = currentRoles[0]
        ? this.toMemberStatus(currentRoles[0].roleType)
        : MemberEcclesiasticalStatus.MEMBER;

      if (currentStatus === status && currentRoles.length === 1) {
        return { personId, status };
      }

      for (const role of roles) {
        role.isActive = false;
        role.updatedBy = userId;
        if (!role.endDate || role.endDate >= today) {
          role.endDate = today;
        }
      }
      if (roles.length > 0) {
        await manager.save(EcclesiasticalRole, roles);
      }

      if (status !== MemberEcclesiasticalStatus.MEMBER) {
        const roleType = this.toRoleType(status);
        const role = manager.create(EcclesiasticalRole, {
          personId,
          roleType,
          startDate: today,
          isActive: true,
          createdBy: userId,
          updatedBy: userId,
        });
        await manager.save(EcclesiasticalRole, role);
      }

      return { personId, status };
    });
  }

  private toMemberStatus(
    roleType: EcclesiasticalRoleType,
  ): MemberEcclesiasticalStatus {
    if (roleType === EcclesiasticalRoleType.DEACON) {
      return MemberEcclesiasticalStatus.DEACON;
    }
    if (roleType === EcclesiasticalRoleType.ELDER) {
      return MemberEcclesiasticalStatus.ELDER;
    }
    return MemberEcclesiasticalStatus.PASTOR;
  }

  private toRoleType(
    status: Exclude<
      MemberEcclesiasticalStatus,
      MemberEcclesiasticalStatus.MEMBER
    >,
  ): EcclesiasticalRoleType {
    if (status === MemberEcclesiasticalStatus.DEACON) {
      return EcclesiasticalRoleType.DEACON;
    }
    if (status === MemberEcclesiasticalStatus.ELDER) {
      return EcclesiasticalRoleType.ELDER;
    }
    return EcclesiasticalRoleType.SENIOR_PASTOR;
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
