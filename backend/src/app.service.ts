import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Church Management System API v1.0 - Presbyterian Model';
  }
}
