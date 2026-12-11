import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Person } from '../core/entities/person.entity';
import { Account } from './entities/account.entity';
import { Budget } from './entities/budget.entity';
import { Category } from './entities/category.entity';
import { CostCenter } from './entities/cost-center.entity';
import { Transaction } from './entities/transaction.entity';
import { FinanceController } from './finance.controller';
import { FinanceService } from './finance.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Account,
      Budget,
      Category,
      CostCenter,
      Person,
      Transaction,
    ]),
  ],
  controllers: [FinanceController],
  providers: [FinanceService],
})
export class FinanceModule {}
