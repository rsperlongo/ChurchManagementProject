import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreService } from './core.service';
import { CoreController } from './core.controller';
import { Person } from './entities/person.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Person])],
  controllers: [CoreController],
  providers: [CoreService],
  exports: [CoreService, TypeOrmModule],
})
export class CoreModule {}
