import { BadRequestException } from '@nestjs/common';
import { assertPersonIdIsValid } from './auth.rules';

describe('person linking during registration', () => {
  it('rejects a person ID that does not exist', () => {
    expect(() => assertPersonIdIsValid('missing-person-id', false)).toThrow(
      BadRequestException,
    );
  });

  it('accepts a person ID that exists', () => {
    expect(() =>
      assertPersonIdIsValid('existing-person-id', true),
    ).not.toThrow();
  });

  it('allows registration without linking a person', () => {
    expect(() => assertPersonIdIsValid(undefined, false)).not.toThrow();
  });
});
