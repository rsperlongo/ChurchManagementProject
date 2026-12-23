import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { CreateAccountDto } from './dto/create-account.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { UpdateBudgetDto } from './dto/update-budget.dto';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { CreateCostCenterDto } from './dto/create-cost-center.dto';
import { UpdateCostCenterDto } from './dto/update-cost-center.dto';
import { FindTransactionsQueryDto } from './dto/find-transactions-query.dto';
import { GetFinanceSummaryQueryDto } from './dto/get-finance-summary-query.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { FinanceService } from './finance.service';

@ApiTags('Finance')
@ApiBearerAuth()
@Controller('finance')
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  @Get('accounts')
  @ApiOperation({ summary: 'List financial accounts' })
  findAccounts() {
    return this.financeService.findAccounts();
  }

  @Post('accounts')
  @ApiOperation({ summary: 'Create a financial account' })
  createAccount(@Body() dto: CreateAccountDto) {
    return this.financeService.createAccount(dto);
  }

  @Patch('accounts/:id')
  @ApiOperation({ summary: 'Update a financial account' })
  updateAccount(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAccountDto,
  ) {
    return this.financeService.updateAccount(id, dto);
  }

  @Delete('accounts/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate an account without deleting its history',
  })
  deactivateAccount(@Param('id', ParseUUIDPipe) id: string) {
    return this.financeService.deactivateAccount(id);
  }

  @Get('categories')
  @ApiOperation({ summary: 'List transaction categories' })
  findCategories() {
    return this.financeService.findCategories();
  }

  @Post('categories')
  @ApiOperation({ summary: 'Create a transaction category' })
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.financeService.createCategory(dto);
  }

  @Patch('categories/:id')
  @ApiOperation({ summary: 'Update a transaction category' })
  updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.financeService.updateCategory(id, dto);
  }

  @Delete('categories/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate a category without deleting its history',
  })
  deactivateCategory(@Param('id', ParseUUIDPipe) id: string) {
    return this.financeService.deactivateCategory(id);
  }

  @Get('cost-centers')
  @ApiOperation({ summary: 'List cost centers' })
  findCostCenters() {
    return this.financeService.findCostCenters();
  }

  @Post('cost-centers')
  @ApiOperation({ summary: 'Create a cost center' })
  createCostCenter(@Body() dto: CreateCostCenterDto) {
    return this.financeService.createCostCenter(dto);
  }

  @Patch('cost-centers/:id')
  @ApiOperation({ summary: 'Update a cost center' })
  updateCostCenter(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCostCenterDto,
  ) {
    return this.financeService.updateCostCenter(id, dto);
  }

  @Delete('cost-centers/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate a cost center without deleting its history',
  })
  deactivateCostCenter(@Param('id', ParseUUIDPipe) id: string) {
    return this.financeService.deactivateCostCenter(id);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'List transactions with filters and pagination' })
  findTransactions(@Query() query: FindTransactionsQueryDto) {
    return this.financeService.findTransactions(query);
  }

  @Get('summary')
  @ApiOperation({
    summary: 'Get completed income and expense totals by year',
  })
  getSummary(@Query() query: GetFinanceSummaryQueryDto) {
    return this.financeService.getSummary(query.year);
  }

  @Get('transactions/:id')
  @ApiOperation({ summary: 'Get a transaction' })
  findTransaction(@Param('id', ParseUUIDPipe) id: string) {
    return this.financeService.findTransaction(id);
  }

  @Post('transactions')
  @ApiOperation({ summary: 'Record a transaction' })
  createTransaction(
    @Body() dto: CreateTransactionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.createTransaction(dto, userId);
  }

  @Patch('transactions/:id')
  @ApiOperation({ summary: 'Update an unreconciled transaction' })
  updateTransaction(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTransactionDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.updateTransaction(id, dto, userId);
  }

  @Post('transactions/:id/reconcile')
  @ApiOperation({ summary: 'Reconcile a completed transaction' })
  reconcileTransaction(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.reconcileTransaction(id, userId);
  }

  @Delete('transactions/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel an unreconciled transaction without deleting it',
  })
  cancelTransaction(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.cancelTransaction(id, userId);
  }

  @Get('budgets')
  @ApiOperation({
    summary: 'List active budgets with completed expense totals',
  })
  findBudgets() {
    return this.financeService.findBudgets();
  }

  @Get('budgets/:id')
  @ApiOperation({ summary: 'Get a budget and its completed expense total' })
  findBudget(@Param('id', ParseUUIDPipe) id: string) {
    return this.financeService.findBudget(id);
  }

  @Post('budgets')
  @ApiOperation({ summary: 'Create a budget' })
  createBudget(
    @Body() dto: CreateBudgetDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.createBudget(dto, userId);
  }

  @Patch('budgets/:id')
  @ApiOperation({ summary: 'Update a budget' })
  updateBudget(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBudgetDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.updateBudget(id, dto, userId);
  }

  @Delete('budgets/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a budget' })
  deactivateBudget(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.financeService.deactivateBudget(id, userId);
  }
}
