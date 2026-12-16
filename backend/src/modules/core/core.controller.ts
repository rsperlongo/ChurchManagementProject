import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CoreService } from './core.service';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { Person, MembershipStatus } from './entities/person.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('Core - People')
@ApiBearerAuth()
@Controller('core/persons')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CoreController {
  constructor(private readonly coreService: CoreService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Create a new person (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Person created successfully',
    type: Person,
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async create(
    @Body() createPersonDto: CreatePersonDto,
    @CurrentUser('id') userId: string,
  ): Promise<Person> {
    return await this.coreService.create(createPersonDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all persons with optional filters' })
  @ApiQuery({
    name: 'membershipStatus',
    enum: MembershipStatus,
    required: false,
  })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiQuery({ name: 'page', type: Number, required: false })
  @ApiQuery({ name: 'limit', type: Number, required: false })
  @ApiResponse({ status: 200, description: 'List of persons' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(
    @Query('membershipStatus') membershipStatus?: MembershipStatus,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.coreService.findAll({
      membershipStatus,
      search,
      page: page ? +page : 1,
      limit: limit ? +limit : 20,
    });
  }

  @Get('statistics')
  @ApiOperation({ summary: 'Get membership statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStatistics() {
    return await this.coreService.getStatistics();
  }

  @Get('communing')
  @ApiOperation({ summary: 'Get all communing members' })
  @ApiResponse({
    status: 200,
    description: 'List of communing members',
    type: [Person],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getCommuningMembers(): Promise<Person[]> {
    return await this.coreService.getCommuningMembers();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search persons by name or email' })
  @ApiQuery({ name: 'q', type: String, required: true })
  @ApiResponse({ status: 200, description: 'Search results', type: [Person] })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async search(@Query('q') query: string): Promise<Person[]> {
    return await this.coreService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a person by ID' })
  @ApiResponse({ status: 200, description: 'Person found', type: Person })
  @ApiResponse({ status: 404, description: 'Person not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Person> {
    return await this.coreService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update a person' })
  @ApiResponse({
    status: 200,
    description: 'Person updated successfully',
    type: Person,
  })
  @ApiResponse({ status: 404, description: 'Person not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updatePersonDto: UpdatePersonDto,
    @CurrentUser('id') userId: string,
  ): Promise<Person> {
    return await this.coreService.update(id, updatePersonDto, userId);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN) // Only admins can delete
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Soft delete a person (mark as inactive) - Admin only',
  })
  @ApiResponse({
    status: 200,
    description: 'Person marked as inactive',
    type: Person,
  })
  @ApiResponse({ status: 404, description: 'Person not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - Admin only' })
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ): Promise<Person> {
    return await this.coreService.remove(id, userId);
  }
}
