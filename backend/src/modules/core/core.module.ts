import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoreService } from './core.service';
import { CoreController } from './core.controller';
import { Person } from './entities/person.entity';
import { RedisModule } from '../../common/redis/redis.module';

@Module({
  imports: [TypeOrmModule.forFeature([Person]), RedisModule],
  controllers: [CoreController],
  providers: [CoreService],
  exports: [CoreService, TypeOrmModule],
})
export class CoreModule {}
