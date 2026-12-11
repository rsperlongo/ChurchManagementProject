import { BadRequestException } from '@nestjs/common';

export function assertPersonIdIsValid(
  personId: string | undefined,
  personExists: boolean,
): void {
  if (personId && !personExists) {
    throw new BadRequestException(
      `Person ${personId} does not exist; omit personId if the account is not linked to a person`,
    );
  }
}
