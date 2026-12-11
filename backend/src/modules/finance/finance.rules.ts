import { BadRequestException } from '@nestjs/common';
import { CategoryType } from './entities/category.entity';
import { TransactionType } from './entities/transaction.entity';

interface TransactionShape {
  transactionType: TransactionType;
  accountId: string;
  destinationAccountId?: string | null;
  categoryId?: string | null;
}

export function assertTransactionShape(transaction: TransactionShape): void {
  if (transaction.transactionType === TransactionType.TRANSFER) {
    if (!transaction.destinationAccountId) {
      throw new BadRequestException(
        'A destination account is required for transfers',
      );
    }
    if (transaction.destinationAccountId === transaction.accountId) {
      throw new BadRequestException(
        'A transfer must use different source and destination accounts',
      );
    }
    if (transaction.categoryId) {
      throw new BadRequestException('Transfers cannot have a category');
    }
  } else if (transaction.destinationAccountId) {
    throw new BadRequestException(
      'A destination account is only allowed for transfers',
    );
  }
}

export function assertCategoryMatchesTransaction(
  transactionType: TransactionType,
  categoryType: CategoryType,
): void {
  const expectedType =
    transactionType === TransactionType.INCOME
      ? CategoryType.INCOME
      : CategoryType.EXPENSE;
  if (categoryType !== expectedType) {
    throw new BadRequestException(
      `The category must be of type ${expectedType}`,
    );
  }
}
