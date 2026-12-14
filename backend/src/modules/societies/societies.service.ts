import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { Society } from './entities/society.entity';
import { SocietyMembership } from './entities/society-membership.entity';
import { SocietyBoard } from './entities/society-board.entity';

@Injectable()
export class SocietiesService {
  constructor(
    @InjectRepository(Society) private readonly societies: Repository<Society>,
    @InjectRepository(SocietyMembership)
    private readonly memberships: Repository<SocietyMembership>,
    @InjectRepository(SocietyBoard)
    private readonly boards: Repository<SocietyBoard>,
  ) {}
  findSocieties(): Promise<Society[]> {
    return this.societies.find({ order: { name: 'ASC' } });
  }
  createSociety(dto: DeepPartial<Society>): Promise<Society> {
    return this.societies.save(this.societies.create(dto));
  }
  findMemberships(societyId?: string): Promise<SocietyMembership[]> {
    return this.memberships.find({
      where: societyId ? { societyId } : {},
      order: { startDate: 'DESC' },
    });
  }
  createMembership(
    dto: DeepPartial<SocietyMembership>,
  ): Promise<SocietyMembership> {
    return this.memberships.save(this.memberships.create(dto));
  }
  findBoards(societyId?: string): Promise<SocietyBoard[]> {
    return this.boards.find({
      where: societyId ? { societyId } : {},
      order: { termStart: 'DESC' },
    });
  }
  async createBoard(dto: DeepPartial<SocietyBoard>): Promise<SocietyBoard> {
    return this.boards.save(this.boards.create(dto));
  }
}
