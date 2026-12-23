import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { Society } from './entities/society.entity';
import { SocietyMembership } from './entities/society-membership.entity';
import { SocietyBoard } from './entities/society-board.entity';
import { SocietiesService } from './societies.service';

@ApiTags('Societies')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('societies')
export class SocietiesController {
  constructor(private readonly service: SocietiesService) {}
  @Get() findSocieties(): Promise<Society[]> {
    return this.service.findSocieties();
  }
  @Post() createSociety(@Body() dto: Partial<Society>): Promise<Society> {
    return this.service.createSociety(dto);
  }
  @Get('memberships') findMemberships(
    @Query('societyId') societyId?: string,
  ): Promise<SocietyMembership[]> {
    return this.service.findMemberships(societyId);
  }
  @Post('memberships') createMembership(
    @Body() dto: Partial<SocietyMembership>,
  ): Promise<SocietyMembership> {
    return this.service.createMembership(dto);
  }
  @Get('boards') findBoards(
    @Query('societyId') societyId?: string,
  ): Promise<SocietyBoard[]> {
    return this.service.findBoards(societyId);
  }
  @Post('boards') createBoard(
    @Body() dto: Partial<SocietyBoard>,
  ): Promise<SocietyBoard> {
    return this.service.createBoard(dto);
  }
}
