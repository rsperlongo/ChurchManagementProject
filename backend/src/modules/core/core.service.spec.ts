import { FindManyOptions, Repository } from 'typeorm';
import type { ConfigService } from '@nestjs/config';
import type { RedisService } from '../../common/redis/redis.service';
import { MembershipStatus, Person } from './entities/person.entity';
jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));
jest.mock('@nestjs/config', () => ({
  ConfigService: class ConfigService {},
}));

import { CoreService } from './core.service';

describe('CoreService membership statistics cache', () => {
  let service: CoreService;
  let personRepository: jest.Mocked<Partial<Repository<Person>>>;
  let redisService: jest.Mocked<Pick<RedisService, 'get' | 'set' | 'delete'>>;
  let countMock: jest.MockedFunction<
    (options?: FindManyOptions<Person>) => Promise<number>
  >;

  beforeEach(() => {
    countMock = jest.fn((options?: FindManyOptions<Person>): Promise<number> =>
      Promise.resolve(options?.where ? 2 : 5),
    );
    personRepository = {
      count: countMock,
    };
    redisService = {
      get: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
    };
    service = new CoreService(
      personRepository as Repository<Person>,
      redisService as RedisService,
      { get: jest.fn().mockReturnValue(30) } as ConfigService,
    );
  });

  it('returns cached statistics without querying PostgreSQL', async () => {
    const cached = {
      total: 3,
      byStatus: { [MembershipStatus.COMMUNING]: 3 } as Record<
        MembershipStatus,
        number
      >,
    };
    redisService.get.mockResolvedValue(cached);

    await expect(service.getStatistics()).resolves.toEqual(cached);
    expect(personRepository.count).not.toHaveBeenCalled();
  });

  it('loads and caches statistics when the cache is empty', async () => {
    redisService.get.mockResolvedValue(undefined);
    countMock.mockClear();

    const statistics = await service.getStatistics();

    expect(statistics.total).toBe(5);
    expect(statistics.byStatus[MembershipStatus.COMMUNING]).toBe(2);
    expect(redisService.set).toHaveBeenCalledWith(
      'core:membership-statistics',
      statistics,
      expect.any(Number),
    );
  });
});
