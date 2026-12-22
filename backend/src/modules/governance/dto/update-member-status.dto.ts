import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export enum MemberEcclesiasticalStatus {
  MEMBER = 'MEMBER',
  DEACON = 'DEACON',
  ELDER = 'ELDER',
  PASTOR = 'PASTOR',
}

export class UpdateMemberStatusDto {
  @ApiProperty({ enum: MemberEcclesiasticalStatus })
  @IsEnum(MemberEcclesiasticalStatus)
  status: MemberEcclesiasticalStatus;
}
