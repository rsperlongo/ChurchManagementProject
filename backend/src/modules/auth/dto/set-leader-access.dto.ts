import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class SetLeaderAccessDto {
  @ApiProperty({ description: 'Whether this leader should have admin access' })
  @IsBoolean()
  enabled!: boolean;
}
