import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Council } from './entities/council.entity';
import { EcclesiasticalRole } from './entities/ecclesiastical-role.entity';
import { Meeting } from './entities/meeting.entity';
import { Resolution } from './entities/resolution.entity';
import { GovernanceController } from './governance.controller';
import { GovernanceService } from './governance.service';
import { Person } from '../core/entities/person.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EcclesiasticalRole,
      Person,
      Council,
      Meeting,
      Resolution,
    ]),
  ],
  controllers: [GovernanceController],
  providers: [GovernanceService],
})
export class GovernanceModule {}
