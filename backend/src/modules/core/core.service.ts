import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { Person, MembershipStatus } from './entities/person.entity';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { RedisService } from '../../common/redis/redis.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CoreService {
  private static readonly statisticsCacheKey = 'core:membership-statistics';

  constructor(
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
    private readonly redisService: RedisService,
    private readonly configService: ConfigService,
  ) {}

  // Create a new person
  async create(
    createPersonDto: CreatePersonDto,
    userId?: string,
  ): Promise<Person> {
    const person = this.personRepository.create({
      ...createPersonDto,
      createdBy: userId,
      updatedBy: userId,
    });

    // Set consent date if consent is true
    if (createPersonDto.dataProcessingConsent) {
      person.dataProcessingConsentDate = new Date();
    }

    const savedPerson = await this.personRepository.save(person);
    await this.invalidateStatisticsCache();
    return savedPerson;
  }

  // Find all persons with optional filters
  async findAll(options?: {
    membershipStatus?: MembershipStatus;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    data: Person[];
    total: number;
    page: number;
    lastPage: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const skip = (page - 1) * limit;

    const where: FindOptionsWhere<Person> = {};

    if (options?.membershipStatus) {
      where.membershipStatus = options.membershipStatus;
    }

    // Search by name
    if (options?.search) {
      where.fullName = ILike(`%${options.search}%`);
    }

    const [data, total] = await this.personRepository.findAndCount({
      where,
      skip,
      take: limit,
      order: { fullName: 'ASC' },
    });

    return {
      data,
      total,
      page,
      lastPage: Math.ceil(total / limit),
    };
  }

  // Find one person by ID
  async findOne(id: string): Promise<Person> {
    const person = await this.personRepository.findOne({
      where: { id },
    });

    if (!person) {
      throw new NotFoundException(`Person with ID ${id} not found`);
    }

    return person;
  }

  // Update a person
  async update(
    id: string,
    updatePersonDto: UpdatePersonDto,
    userId?: string,
  ): Promise<Person> {
    const person = await this.findOne(id);

    Object.assign(person, updatePersonDto);
    person.updatedBy = userId;

    // Update consent date if consent changed
    if (
      updatePersonDto.dataProcessingConsent &&
      !person.dataProcessingConsentDate
    ) {
      person.dataProcessingConsentDate = new Date();
    }

    const updatedPerson = await this.personRepository.save(person);
    if (updatePersonDto.membershipStatus !== undefined) {
      await this.invalidateStatisticsCache();
    }
    return updatedPerson;
  }

  // Soft delete (mark as inactive or deceased)
  async remove(id: string, userId?: string): Promise<Person> {
    const person = await this.findOne(id);

    person.membershipStatus = MembershipStatus.INACTIVE;
    person.inactiveDate = new Date();
    person.inactiveReason = 'Removed by system';
    person.updatedBy = userId;

    const removedPerson = await this.personRepository.save(person);
    await this.invalidateStatisticsCache();
    return removedPerson;
  }

  // Get statistics
  async getStatistics(): Promise<{
    total: number;
    byStatus: Record<MembershipStatus, number>;
  }> {
    const cached = await this.redisService.get<{
      total: number;
      byStatus: Record<MembershipStatus, number>;
    }>(CoreService.statisticsCacheKey);
    if (cached) {
      return cached;
    }

    const total = await this.personRepository.count();

    const byStatus = {} as Record<MembershipStatus, number>;

    for (const status of Object.values(MembershipStatus)) {
      byStatus[status] = await this.personRepository.count({
        where: { membershipStatus: status },
      });
    }

    const statistics = { total, byStatus };
    await this.redisService.set(
      CoreService.statisticsCacheKey,
      statistics,
      this.configService.get<number>('app.cache.ttlSeconds') ?? 30,
    );
    return statistics;
  }

  private async invalidateStatisticsCache(): Promise<void> {
    await this.redisService.delete(CoreService.statisticsCacheKey);
  }

  // Get communing members (for quorum calculations)
  async getCommuningMembers(): Promise<Person[]> {
    return await this.personRepository.find({
      where: { membershipStatus: MembershipStatus.COMMUNING },
      order: { fullName: 'ASC' },
    });
  }

  // Search persons by name (full-text search)
  async search(query: string): Promise<Person[]> {
    return await this.personRepository
      .createQueryBuilder('person')
      .where('person.full_name ILIKE :query', { query: `%${query}%` })
      .orWhere('person.preferred_name ILIKE :query', { query: `%${query}%` })
      .orWhere('person.email ILIKE :query', { query: `%${query}%` })
      .take(20)
      .getMany();
  }
}
