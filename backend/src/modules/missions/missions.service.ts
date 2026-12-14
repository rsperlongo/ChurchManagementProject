import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { MissionField } from './entities/mission-field.entity';
import { Missionary } from './entities/missionary.entity';
import { SupportCommitment } from './entities/support-commitment.entity';

@Injectable()
export class MissionsService {
  constructor(
    @InjectRepository(MissionField)
    private readonly fields: Repository<MissionField>,
    @InjectRepository(Missionary)
    private readonly missionaries: Repository<Missionary>,
    @InjectRepository(SupportCommitment)
    private readonly commitments: Repository<SupportCommitment>,
  ) {}
  findFields(): Promise<MissionField[]> {
    return this.fields.find({ order: { name: 'ASC' } });
  }
  createField(dto: DeepPartial<MissionField>): Promise<MissionField> {
    return this.fields.save(this.fields.create(dto));
  }
  findMissionaries(): Promise<Missionary[]> {
    return this.missionaries.find({ order: { displayName: 'ASC' } });
  }
  async findMissionary(id: string): Promise<Missionary> {
    const item = await this.missionaries.findOne({ where: { id } });
    if (!item) throw new NotFoundException('Missionary not found');
    return item;
  }
  createMissionary(dto: DeepPartial<Missionary>): Promise<Missionary> {
    return this.missionaries.save(this.missionaries.create(dto));
  }
  findCommitments(): Promise<SupportCommitment[]> {
    return this.commitments.find({ order: { startDate: 'DESC' } });
  }
  createCommitment(
    dto: DeepPartial<SupportCommitment>,
  ): Promise<SupportCommitment> {
    if (dto.endDate && dto.startDate && dto.endDate < dto.startDate)
      throw new BadRequestException('endDate must be on or after startDate');
    return this.commitments.save(this.commitments.create(dto));
  }
}
