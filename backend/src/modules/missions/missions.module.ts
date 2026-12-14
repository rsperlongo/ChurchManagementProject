import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MissionField } from './entities/mission-field.entity';
import { Missionary } from './entities/missionary.entity';
import { SupportCommitment } from './entities/support-commitment.entity';
import { MissionsController } from './missions.controller';
import { MissionsService } from './missions.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([MissionField, Missionary, SupportCommitment]),
  ],
  controllers: [MissionsController],
  providers: [MissionsService],
})
export class MissionsModule {}
