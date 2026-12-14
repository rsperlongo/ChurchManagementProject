import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Society } from './entities/society.entity';
import { SocietyMembership } from './entities/society-membership.entity';
import { SocietyBoard } from './entities/society-board.entity';
import { SocietiesController } from './societies.controller';
import { SocietiesService } from './societies.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Society, SocietyMembership, SocietyBoard]),
  ],
  controllers: [SocietiesController],
  providers: [SocietiesService],
})
export class SocietiesModule {}
