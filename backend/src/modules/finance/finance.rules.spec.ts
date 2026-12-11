import { BadRequestException } from '@nestjs/common';
import { CategoryType } from './entities/category.entity';
import { TransactionType } from './entities/transaction.entity';
import {
  assertCategoryMatchesTransaction,
  assertTransactionShape,
} from './finance.rules';

describe('finance transaction rules', () => {
  it('requires a distinct destination account for transfers', () => {
    expect(() =>
      assertTransactionShape({
        transactionType: TransactionType.TRANSFER,
        accountId: 'source',
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      assertTransactionShape({
        transactionType: TransactionType.TRANSFER,
        accountId: 'same',
        destinationAccountId: 'same',
      }),
    ).toThrow(BadRequestException);
  });

  it('rejects categories that do not match the transaction direction', () => {
    expect(() =>
      assertCategoryMatchesTransaction(
        TransactionType.INCOME,
        CategoryType.EXPENSE,
      ),
    ).toThrow(BadRequestException);
  });
});
