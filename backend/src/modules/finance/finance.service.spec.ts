import type { Repository, SelectQueryBuilder } from 'typeorm';
import { Account } from './entities/account.entity';
import { Budget } from './entities/budget.entity';
import { Category } from './entities/category.entity';
import { CostCenter } from './entities/cost-center.entity';
import { Transaction, TransactionStatus } from './entities/transaction.entity';
import { FinanceService } from './finance.service';

jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => undefined,
}));

describe('FinanceService summary', () => {
  it('returns completed totals and fills the year chart with all months', async () => {
    const queryBuilder = {
      select: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      setParameters: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      groupBy: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getRawOne: jest.fn().mockResolvedValue({
        income: '280.75',
        expenses: '80.25',
        balance: '200.50',
      }),
      getRawMany: jest.fn().mockResolvedValue([
        { month: 1, income: '200.75', expenses: '0.00' },
        { month: 3, income: '80.00', expenses: '80.25' },
      ]),
    };
    const transactionRepository = {
      createQueryBuilder: jest.fn(
        () => queryBuilder as unknown as SelectQueryBuilder<Transaction>,
      ),
    };
    const service = new FinanceService(
      {} as unknown as Repository<Account>,
      {} as unknown as Repository<Category>,
      {} as unknown as Repository<CostCenter>,
      transactionRepository as unknown as Repository<Transaction>,
      {} as unknown as Repository<Budget>,
      undefined as never,
    );

    const summary = await service.getSummary(2026);

    expect(summary).toMatchObject({
      year: 2026,
      income: '280.75',
      expenses: '80.25',
      balance: '200.50',
    });
    expect(summary.monthly).toHaveLength(12);
    expect(summary.monthly[0]).toEqual({
      month: 1,
      income: '200.75',
      expenses: '0.00',
    });
    expect(summary.monthly[1]).toEqual({
      month: 2,
      income: '0.00',
      expenses: '0.00',
    });
    expect(summary.monthly[2]).toEqual({
      month: 3,
      income: '80.00',
      expenses: '80.25',
    });
    expect(summary.monthly[11]).toEqual({
      month: 12,
      income: '0.00',
      expenses: '0.00',
    });
    expect(transactionRepository.createQueryBuilder).toHaveBeenCalledTimes(2);
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'transaction.status = :status',
      { status: TransactionStatus.COMPLETED },
    );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'transaction.transaction_type IN (:...types)',
      { types: ['INCOME', 'EXPENSE'] },
    );
  });
});
