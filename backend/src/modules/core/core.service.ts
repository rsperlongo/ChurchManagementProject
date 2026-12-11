import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, ILike } from 'typeorm';
import { Person, MembershipStatus } from './entities/person.entity';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';

@Injectable()
export class CoreService {
  constructor(
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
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

    return await this.personRepository.save(person);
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

    return await this.personRepository.save(person);
  }

  // Soft delete (mark as inactive or deceased)
  async remove(id: string, userId?: string): Promise<Person> {
    const person = await this.findOne(id);

    person.membershipStatus = MembershipStatus.INACTIVE;
    person.inactiveDate = new Date();
    person.inactiveReason = 'Removed by system';
    person.updatedBy = userId;

    return await this.personRepository.save(person);
  }

  // Get statistics
  async getStatistics(): Promise<{
    total: number;
    byStatus: Record<MembershipStatus, number>;
  }> {
    const total = await this.personRepository.count();

    const byStatus = {} as Record<MembershipStatus, number>;

    for (const status of Object.values(MembershipStatus)) {
      byStatus[status] = await this.personRepository.count({
        where: { membershipStatus: status },
      });
    }

    return { total, byStatus };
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
