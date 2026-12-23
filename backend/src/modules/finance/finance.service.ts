import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindOptionsWhere,
  ObjectLiteral,
  QueryFailedError,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { Person } from '../core/entities/person.entity';
import { Account } from './entities/account.entity';
import { Budget } from './entities/budget.entity';
import { Category, CategoryType } from './entities/category.entity';
import { CostCenter } from './entities/cost-center.entity';
import {
  Transaction,
  TransactionStatus,
  TransactionType,
} from './entities/transaction.entity';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateCostCenterDto } from './dto/create-cost-center.dto';
import { UpdateCostCenterDto } from './dto/update-cost-center.dto';
import { FindTransactionsQueryDto } from './dto/find-transactions-query.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import {
  assertCategoryMatchesTransaction,
  assertTransactionShape,
} from './finance.rules';

export interface BudgetWithActual extends Budget {
  actualAmount: string;
}

export interface FinanceMonthlySummary {
  month: number;
  income: string;
  expenses: string;
}

export interface FinanceSummary {
  year: number;
  income: string;
  expenses: string;
  balance: string;
  monthly: FinanceMonthlySummary[];
}

function isUniqueConstraintViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) {
    return false;
  }

  const driverError: unknown = error.driverError;
  return (
    typeof driverError === 'object' &&
    driverError !== null &&
    'code' in driverError &&
    driverError.code === '23505'
  );
}

function rejectNullFields(fields: Record<string, unknown>): void {
  for (const [field, value] of Object.entries(fields)) {
    if (value === null) {
      throw new BadRequestException(`${field} cannot be null`);
    }
  }
}

@Injectable()
export class FinanceService {
  constructor(
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(CostCenter)
    private readonly costCenterRepository: Repository<CostCenter>,
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
    @InjectRepository(Person)
    private readonly personRepository: Repository<Person>,
  ) {}

  async findAccounts(): Promise<Account[]> {
    return this.accountRepository.find({ order: { name: 'ASC' } });
  }

  async createAccount(dto: CreateAccountDto): Promise<Account> {
    rejectNullFields({ isActive: dto.isActive });
    await this.ensureActiveCostCenter(dto.costCenterId);
    const account = this.accountRepository.create({
      ...dto,
      initialBalance:
        dto.initialBalance === undefined
          ? '0.00'
          : (dto.initialBalance?.toFixed(2) ?? null),
    });
    return this.saveUnique(this.accountRepository, account);
  }

  async updateAccount(id: string, dto: UpdateAccountDto): Promise<Account> {
    rejectNullFields({
      name: dto.name,
      accountType: dto.accountType,
      isActive: dto.isActive,
    });
    const account = await this.getAccount(id);
    if (dto.costCenterId !== undefined) {
      await this.ensureActiveCostCenter(dto.costCenterId);
    }

    Object.assign(account, dto);
    if (dto.initialBalance !== undefined) {
      account.initialBalance = dto.initialBalance?.toFixed(2) ?? null;
    }
    return this.saveUnique(this.accountRepository, account);
  }

  async deactivateAccount(id: string): Promise<Account> {
    const account = await this.getAccount(id);
    account.isActive = false;
    return this.accountRepository.save(account);
  }

  async findCategories(): Promise<Category[]> {
    return this.categoryRepository.find({ order: { name: 'ASC' } });
  }

  async createCategory(dto: CreateCategoryDto): Promise<Category> {
    rejectNullFields({
      code: dto.code,
      name: dto.name,
      categoryType: dto.categoryType,
      isActive: dto.isActive,
    });
    await this.ensureCategoryParent(dto.parentId, undefined, dto.categoryType);
    return this.saveUnique(
      this.categoryRepository,
      this.categoryRepository.create(dto),
    );
  }

  async updateCategory(id: string, dto: UpdateCategoryDto): Promise<Category> {
    rejectNullFields({
      code: dto.code,
      name: dto.name,
      categoryType: dto.categoryType,
      isActive: dto.isActive,
    });
    const category = await this.getCategory(id);
    await this.ensureCategoryParent(
      dto.parentId === undefined ? category.parentId : dto.parentId,
      id,
      dto.categoryType ?? category.categoryType,
    );

    Object.assign(category, dto);
    return this.saveUnique(this.categoryRepository, category);
  }

  async deactivateCategory(id: string): Promise<Category> {
    const category = await this.getCategory(id);
    category.isActive = false;
    return this.categoryRepository.save(category);
  }

  async findCostCenters(): Promise<CostCenter[]> {
    return this.costCenterRepository.find({ order: { name: 'ASC' } });
  }

  async createCostCenter(dto: CreateCostCenterDto): Promise<CostCenter> {
    rejectNullFields({
      code: dto.code,
      name: dto.name,
      centerType: dto.centerType,
      isActive: dto.isActive,
    });
    await this.ensureCostCenterParent(dto.parentId);
    return this.saveUnique(
      this.costCenterRepository,
      this.costCenterRepository.create(dto),
    );
  }

  async updateCostCenter(
    id: string,
    dto: UpdateCostCenterDto,
  ): Promise<CostCenter> {
    rejectNullFields({
      code: dto.code,
      name: dto.name,
      centerType: dto.centerType,
      isActive: dto.isActive,
    });
    const costCenter = await this.getCostCenter(id);
    await this.ensureCostCenterParent(
      dto.parentId === undefined ? costCenter.parentId : dto.parentId,
      id,
    );

    Object.assign(costCenter, dto);
    return this.saveUnique(this.costCenterRepository, costCenter);
  }

  async deactivateCostCenter(id: string): Promise<CostCenter> {
    const costCenter = await this.getCostCenter(id);
    costCenter.isActive = false;
    return this.costCenterRepository.save(costCenter);
  }

  async findTransactions(query: FindTransactionsQueryDto): Promise<{
    data: Transaction[];
    total: number;
    page: number;
    lastPage: number;
  }> {
    if (query.from && query.to && query.from > query.to) {
      throw new BadRequestException(
        'The from date must be before or equal to the to date',
      );
    }

    const builder =
      this.transactionRepository.createQueryBuilder('transaction');
    const where: FindOptionsWhere<Transaction> = {};

    if (query.transactionType) where.transactionType = query.transactionType;
    if (query.status) where.status = query.status;
    if (query.accountId) where.accountId = query.accountId;
    if (query.costCenterId) where.costCenterId = query.costCenterId;
    builder.where(where);
    if (query.from) {
      builder.andWhere('transaction.transaction_date >= :from', {
        from: query.from,
      });
    }
    if (query.to) {
      builder.andWhere('transaction.transaction_date <= :to', { to: query.to });
    }

    const [data, total] = await builder
      .orderBy('transaction.transaction_date', 'DESC')
      .addOrderBy('transaction.created_at', 'DESC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();

    return {
      data,
      total,
      page: query.page,
      lastPage: Math.ceil(total / query.limit),
    };
  }

  async getSummary(year: number): Promise<FinanceSummary> {
    const from = `${year}-01-01`;
    const to = `${year}-12-31`;
    const totals = await this.completedTransactionsBetween(from, to)
      .select(
        'COALESCE(SUM(CASE WHEN transaction.transaction_type = :incomeType THEN transaction.amount ELSE 0 END), 0)',
        'income',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN transaction.transaction_type = :expenseType THEN transaction.amount ELSE 0 END), 0)',
        'expenses',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN transaction.transaction_type = :incomeType THEN transaction.amount WHEN transaction.transaction_type = :expenseType THEN -transaction.amount ELSE 0 END), 0)',
        'balance',
      )
      .setParameters({
        incomeType: TransactionType.INCOME,
        expenseType: TransactionType.EXPENSE,
      })
      .getRawOne<{
        income: string | null;
        expenses: string | null;
        balance: string | null;
      }>();

    const monthlyTotals = await this.completedTransactionsBetween(from, to)
      .select('EXTRACT(MONTH FROM transaction.transaction_date)::int', 'month')
      .addSelect(
        'COALESCE(SUM(CASE WHEN transaction.transaction_type = :incomeType THEN transaction.amount ELSE 0 END), 0)',
        'income',
      )
      .addSelect(
        'COALESCE(SUM(CASE WHEN transaction.transaction_type = :expenseType THEN transaction.amount ELSE 0 END), 0)',
        'expenses',
      )
      .setParameters({
        incomeType: TransactionType.INCOME,
        expenseType: TransactionType.EXPENSE,
      })
      .groupBy('EXTRACT(MONTH FROM transaction.transaction_date)')
      .orderBy('month', 'ASC')
      .getRawMany<{
        month: number | string;
        income: string | null;
        expenses: string | null;
      }>();

    const monthly = Array.from({ length: 12 }, (_, index) => ({
      month: index + 1,
      income: '0.00',
      expenses: '0.00',
    }));
    for (const row of monthlyTotals) {
      const month = Number(row.month);
      if (month >= 1 && month <= 12) {
        monthly[month - 1] = {
          month,
          income: row.income ?? '0.00',
          expenses: row.expenses ?? '0.00',
        };
      }
    }

    return {
      year,
      income: totals?.income ?? '0.00',
      expenses: totals?.expenses ?? '0.00',
      balance: totals?.balance ?? '0.00',
      monthly,
    };
  }

  async findTransaction(id: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOneBy({ id });
    if (!transaction) {
      throw new NotFoundException(`Transaction ${id} was not found`);
    }
    return transaction;
  }

  async createTransaction(
    dto: CreateTransactionDto,
    userId: string,
  ): Promise<Transaction> {
    rejectNullFields({
      transactionTime: dto.transactionTime,
      isRecurring: dto.isRecurring,
      status: dto.status,
      isSensitive: dto.isSensitive,
    });
    if (
      dto.status === TransactionStatus.CANCELLED ||
      dto.status === TransactionStatus.REVERSED
    ) {
      throw new BadRequestException(
        'Transactions cannot be created as cancelled or reversed',
      );
    }

    await this.validateTransactionReferences(dto);
    const transaction = this.transactionRepository.create({
      ...dto,
      amount: dto.amount.toFixed(2),
      createdBy: userId,
      updatedBy: userId,
    });
    return this.transactionRepository.save(transaction);
  }

  async updateTransaction(
    id: string,
    dto: UpdateTransactionDto,
    userId: string,
  ): Promise<Transaction> {
    rejectNullFields({
      transactionType: dto.transactionType,
      transactionDate: dto.transactionDate,
      transactionTime: dto.transactionTime,
      amount: dto.amount,
      accountId: dto.accountId,
      costCenterId: dto.costCenterId,
      description: dto.description,
      isRecurring: dto.isRecurring,
      isSensitive: dto.isSensitive,
    });
    const transaction = await this.findTransaction(id);
    if (transaction.reconciled) {
      throw new ConflictException('A reconciled transaction cannot be changed');
    }
    if (
      transaction.status === TransactionStatus.CANCELLED ||
      transaction.status === TransactionStatus.REVERSED
    ) {
      throw new ConflictException(
        'A cancelled or reversed transaction cannot be changed',
      );
    }

    const updated = { ...transaction, ...dto };
    await this.validateTransactionReferences(updated);
    Object.assign(transaction, dto);
    if (dto.amount !== undefined) {
      transaction.amount = dto.amount.toFixed(2);
    }
    transaction.updatedBy = userId;
    return this.transactionRepository.save(transaction);
  }

  async cancelTransaction(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.findTransaction(id);
    if (transaction.reconciled) {
      throw new ConflictException(
        'A reconciled transaction cannot be cancelled',
      );
    }
    if (transaction.status === TransactionStatus.REVERSED) {
      throw new ConflictException('A reversed transaction cannot be cancelled');
    }
    transaction.status = TransactionStatus.CANCELLED;
    transaction.updatedBy = userId;
    return this.transactionRepository.save(transaction);
  }

  async reconcileTransaction(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.findTransaction(id);
    if (transaction.status !== TransactionStatus.COMPLETED) {
      throw new ConflictException(
        'Only completed transactions can be reconciled',
      );
    }
    if (transaction.reconciled) {
      throw new ConflictException('Transaction is already reconciled');
    }
    transaction.reconciled = true;
    transaction.reconciledAt = new Date();
    transaction.reconciledBy = userId;
    transaction.updatedBy = userId;
    return this.transactionRepository.save(transaction);
  }

  async findBudgets(): Promise<BudgetWithActual[]> {
    const budgets = await this.budgetRepository.find({
      where: { isActive: true },
      order: { startDate: 'DESC' },
    });
    return this.addBudgetActuals(budgets);
  }

  async findBudget(id: string): Promise<BudgetWithActual> {
    const budget = await this.budgetRepository.findOneBy({ id });
    if (!budget) {
      throw new NotFoundException(`Budget ${id} was not found`);
    }
    const [withActual] = await this.addBudgetActuals([budget]);
    return withActual;
  }

  async createBudget(
    dto: CreateBudgetDto,
    userId: string,
  ): Promise<BudgetWithActual> {
    rejectNullFields({
      costCenterId: dto.costCenterId,
      startDate: dto.startDate,
      endDate: dto.endDate,
      plannedAmount: dto.plannedAmount,
      isActive: dto.isActive,
    });
    this.validateBudgetPeriod(dto.startDate, dto.endDate);
    await this.ensureActiveCostCenter(dto.costCenterId);
    await this.ensureExpenseCategory(dto.categoryId);
    const budget = this.budgetRepository.create({
      ...dto,
      plannedAmount: dto.plannedAmount.toFixed(2),
      createdBy: userId,
      updatedBy: userId,
    });
    return this.findBudget((await this.budgetRepository.save(budget)).id);
  }

  async updateBudget(
    id: string,
    dto: UpdateBudgetDto,
    userId: string,
  ): Promise<BudgetWithActual> {
    rejectNullFields({
      costCenterId: dto.costCenterId,
      startDate: dto.startDate,
      endDate: dto.endDate,
      plannedAmount: dto.plannedAmount,
      isActive: dto.isActive,
    });
    const budget = await this.getBudget(id);
    const startDate = dto.startDate ?? budget.startDate;
    const endDate = dto.endDate ?? budget.endDate;
    this.validateBudgetPeriod(startDate, endDate);

    if (dto.costCenterId !== undefined) {
      await this.ensureActiveCostCenter(dto.costCenterId);
    }
    if (dto.categoryId !== undefined) {
      await this.ensureExpenseCategory(dto.categoryId);
    }

    Object.assign(budget, dto);
    if (dto.plannedAmount !== undefined) {
      budget.plannedAmount = dto.plannedAmount.toFixed(2);
    }
    budget.updatedBy = userId;
    await this.budgetRepository.save(budget);
    return this.findBudget(id);
  }

  async deactivateBudget(id: string, userId: string): Promise<Budget> {
    const budget = await this.getBudget(id);
    budget.isActive = false;
    budget.updatedBy = userId;
    return this.budgetRepository.save(budget);
  }

  private async validateTransactionReferences(
    transaction: Pick<
      Transaction,
      | 'transactionType'
      | 'accountId'
      | 'destinationAccountId'
      | 'categoryId'
      | 'costCenterId'
      | 'personId'
    >,
  ): Promise<void> {
    assertTransactionShape(transaction);

    const account = await this.getAccount(transaction.accountId);
    if (!account.isActive) {
      throw new BadRequestException('The source account is inactive');
    }

    const costCenter = await this.getCostCenter(transaction.costCenterId);
    if (!costCenter.isActive) {
      throw new BadRequestException('The cost center is inactive');
    }
    if (account.costCenterId && account.costCenterId !== costCenter.id) {
      throw new BadRequestException(
        'The source account must belong to the transaction cost center',
      );
    }

    if (transaction.transactionType === TransactionType.TRANSFER) {
      const destinationAccountId = transaction.destinationAccountId;
      if (!destinationAccountId) {
        throw new BadRequestException(
          'A destination account is required for transfers',
        );
      }
      const destination = await this.getAccount(destinationAccountId);
      if (!destination.isActive) {
        throw new BadRequestException('The destination account is inactive');
      }
    } else {
      if (transaction.categoryId) {
        const category = await this.getCategory(transaction.categoryId);
        if (!category.isActive) {
          throw new BadRequestException('The category is inactive');
        }
        assertCategoryMatchesTransaction(
          transaction.transactionType,
          category.categoryType,
        );
      }
    }

    if (transaction.personId) {
      const person = await this.personRepository.findOneBy({
        id: transaction.personId,
      });
      if (!person) {
        throw new BadRequestException('The selected person does not exist');
      }
    }
  }

  private completedTransactionsBetween(
    from: string,
    to: string,
  ): SelectQueryBuilder<Transaction> {
    return this.transactionRepository
      .createQueryBuilder('transaction')
      .where('transaction.transaction_date >= :from', { from })
      .andWhere('transaction.transaction_date <= :to', { to })
      .andWhere('transaction.status = :status', {
        status: TransactionStatus.COMPLETED,
      })
      .andWhere('transaction.transaction_type IN (:...types)', {
        types: [TransactionType.INCOME, TransactionType.EXPENSE],
      });
  }

  private async ensureActiveCostCenter(id?: string | null): Promise<void> {
    if (!id) return;
    const costCenter = await this.getCostCenter(id);
    if (!costCenter.isActive) {
      throw new BadRequestException('The selected cost center is inactive');
    }
  }

  private async ensureExpenseCategory(id?: string | null): Promise<void> {
    if (!id) return;
    const category = await this.getCategory(id);
    if (!category.isActive || category.categoryType !== CategoryType.EXPENSE) {
      throw new BadRequestException(
        'A budget category must be an active expense category',
      );
    }
  }

  private validateBudgetPeriod(startDate: string, endDate: string): void {
    if (startDate > endDate) {
      throw new BadRequestException(
        'The budget start date must be before or equal to the end date',
      );
    }
  }

  private async ensureCategoryParent(
    parentId: string | null | undefined,
    currentId: string | undefined,
    categoryType: CategoryType,
  ): Promise<void> {
    if (!parentId) return;
    if (parentId === currentId) {
      throw new BadRequestException('A category cannot be its own parent');
    }

    const visited = new Set<string>();
    let parent = await this.getCategory(parentId);
    if (!parent.isActive || parent.categoryType !== categoryType) {
      throw new BadRequestException(
        'The parent category must be active and have the same type',
      );
    }

    while (parent) {
      if (parent.id === currentId || visited.has(parent.id)) {
        throw new BadRequestException(
          'Category hierarchy cannot contain a cycle',
        );
      }
      visited.add(parent.id);
      if (!parent.parentId) break;
      parent = await this.getCategory(parent.parentId);
    }
  }

  private async ensureCostCenterParent(
    parentId: string | null | undefined,
    currentId?: string,
  ): Promise<void> {
    if (!parentId) return;
    if (parentId === currentId) {
      throw new BadRequestException('A cost center cannot be its own parent');
    }

    const visited = new Set<string>();
    let parent = await this.getCostCenter(parentId);
    if (!parent.isActive) {
      throw new BadRequestException('The parent cost center is inactive');
    }

    while (parent) {
      if (parent.id === currentId || visited.has(parent.id)) {
        throw new BadRequestException(
          'Cost center hierarchy cannot contain a cycle',
        );
      }
      visited.add(parent.id);
      if (!parent.parentId) break;
      parent = await this.getCostCenter(parent.parentId);
    }
  }

  private async addBudgetActuals(
    budgets: Budget[],
  ): Promise<BudgetWithActual[]> {
    if (budgets.length === 0) return [];

    const rows = await this.budgetRepository.manager
      .createQueryBuilder()
      .select('budget.id', 'budgetId')
      .addSelect(
        'COALESCE(SUM(transaction.amount), 0)::numeric(30, 2)',
        'actualAmount',
      )
      .from(Budget, 'budget')
      .leftJoin(
        Transaction,
        'transaction',
        `transaction.cost_center_id = budget.cost_center_id
          AND transaction.transaction_type = :expense
          AND transaction.status = :completed
          AND transaction.transaction_date BETWEEN budget.start_date AND budget.end_date
          AND (budget.category_id IS NULL OR transaction.category_id = budget.category_id)`,
        {
          expense: TransactionType.EXPENSE,
          completed: TransactionStatus.COMPLETED,
        },
      )
      .where('budget.id IN (:...budgetIds)', {
        budgetIds: budgets.map((budget) => budget.id),
      })
      .groupBy('budget.id')
      .getRawMany<{ budgetId: string; actualAmount: string }>();

    const actualByBudgetId = new Map(
      rows.map((row) => [row.budgetId, row.actualAmount]),
    );
    return budgets.map((budget) => ({
      ...budget,
      actualAmount: actualByBudgetId.get(budget.id) ?? '0.00',
    }));
  }

  private async getAccount(id: string): Promise<Account> {
    const account = await this.accountRepository.findOneBy({ id });
    if (!account) throw new NotFoundException(`Account ${id} was not found`);
    return account;
  }

  private async getCategory(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOneBy({ id });
    if (!category) throw new NotFoundException(`Category ${id} was not found`);
    return category;
  }

  private async getCostCenter(id: string): Promise<CostCenter> {
    const costCenter = await this.costCenterRepository.findOneBy({ id });
    if (!costCenter)
      throw new NotFoundException(`Cost center ${id} was not found`);
    return costCenter;
  }

  private async getBudget(id: string): Promise<Budget> {
    const budget = await this.budgetRepository.findOneBy({ id });
    if (!budget) throw new NotFoundException(`Budget ${id} was not found`);
    return budget;
  }

  private async saveUnique<T extends ObjectLiteral>(
    repository: Repository<T>,
    entity: T,
  ): Promise<T> {
    try {
      return await repository.save(entity);
    } catch (error) {
      if (isUniqueConstraintViolation(error)) {
        throw new ConflictException(
          'A record with the same unique key already exists',
        );
      }
      throw error;
    }
  }
}
