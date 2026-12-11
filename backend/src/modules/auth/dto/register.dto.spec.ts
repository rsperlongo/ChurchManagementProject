import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { RegisterDto } from './register.dto';

describe('RegisterDto', () => {
  const validRegistration = {
    username: 'joao.silva',
    email: 'joao@email.com',
    password: 'SecureP@ss123',
  };

  it('treats a blank optional personId as omitted', () => {
    const dto = plainToInstance(RegisterDto, {
      ...validRegistration,
      personId: '  ',
    });

    expect(dto.personId).toBeUndefined();
    expect(validateSync(dto)).toHaveLength(0);
  });

  it('continues to reject non-UUID person IDs', () => {
    const dto = plainToInstance(RegisterDto, {
      ...validRegistration,
      personId: 'person-1',
    });

    expect(
      validateSync(dto).some((error) => error.property === 'personId'),
    ).toBe(true);
  });
});
