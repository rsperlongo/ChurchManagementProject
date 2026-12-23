import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../users/entities/user.entity';
import { MissionField } from './entities/mission-field.entity';
import { Missionary } from './entities/missionary.entity';
import { SupportCommitment } from './entities/support-commitment.entity';
import { MissionsService } from './missions.service';

@ApiTags('Missions')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('missions')
export class MissionsController {
  constructor(private readonly service: MissionsService) {}
  @Get('fields') findFields(): Promise<MissionField[]> {
    return this.service.findFields();
  }
  @Post('fields') createField(
    @Body() dto: Partial<MissionField>,
  ): Promise<MissionField> {
    return this.service.createField(dto);
  }
  @Get('missionaries') findMissionaries(): Promise<Missionary[]> {
    return this.service.findMissionaries();
  }
  @Get('missionaries/:id') findMissionary(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<Missionary> {
    return this.service.findMissionary(id);
  }
  @Post('missionaries') createMissionary(
    @Body() dto: Partial<Missionary>,
  ): Promise<Missionary> {
    return this.service.createMissionary(dto);
  }
  @Get('commitments') findCommitments(): Promise<SupportCommitment[]> {
    return this.service.findCommitments();
  }
  @Post('commitments') createCommitment(
    @Body() dto: Partial<SupportCommitment>,
  ): Promise<SupportCommitment> {
    return this.service.createCommitment(dto);
  }
}
