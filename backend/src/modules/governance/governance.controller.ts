import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { Council } from './entities/council.entity';
import { EcclesiasticalRole } from './entities/ecclesiastical-role.entity';
import { Meeting } from './entities/meeting.entity';
import { Resolution } from './entities/resolution.entity';
import {
  ActiveLeadershipAssignment,
  GovernanceService,
} from './governance.service';
import { UpdateMemberStatusDto } from './dto/update-member-status.dto';

@ApiTags('Governance')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('governance')
export class GovernanceController {
  constructor(private readonly service: GovernanceService) {}

  @Get('roles/active-leadership')
  findActiveLeadershipRoles(): Promise<ActiveLeadershipAssignment[]> {
    return this.service.findActiveLeadershipRoles();
  }

  @Patch('persons/:personId/status')
  updateMemberStatus(
    @Param('personId', ParseUUIDPipe) personId: string,
    @Body() dto: UpdateMemberStatusDto,
    @CurrentUser('id') userId: string,
  ): Promise<{ personId: string; status: UpdateMemberStatusDto['status'] }> {
    return this.service.updateMemberStatus(personId, dto.status, userId);
  }

  @Get('roles') findRoles(): Promise<EcclesiasticalRole[]> {
    return this.service.findRoles();
  }
  @Post('roles') createRole(
    @Body() dto: Partial<EcclesiasticalRole>,
  ): Promise<EcclesiasticalRole> {
    return this.service.createRole(dto);
  }

  @Get('councils') findCouncils(): Promise<Council[]> {
    return this.service.findCouncils();
  }
  @Post('councils') createCouncil(
    @Body() dto: Partial<Council>,
  ): Promise<Council> {
    return this.service.createCouncil(dto);
  }

  @Get('meetings') findMeetings(): Promise<Meeting[]> {
    return this.service.findMeetings();
  }
  @Post('meetings') createMeeting(
    @Body() dto: Partial<Meeting>,
  ): Promise<Meeting> {
    return this.service.createMeeting(dto);
  }

  @Get('resolutions') findResolutions(
    @Query('meetingId') meetingId?: string,
  ): Promise<Resolution[]> {
    return this.service.findResolutions(meetingId);
  }
  @Post('resolutions') createResolution(
    @Body() dto: Partial<Resolution>,
  ): Promise<Resolution> {
    return this.service.createResolution(dto);
  }
}
