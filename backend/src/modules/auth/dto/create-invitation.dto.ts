import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateInvitationDto {
  @ApiProperty({ format: 'uuid', description: 'Leader person to invite' })
  @IsUUID()
  personId!: string;
}
