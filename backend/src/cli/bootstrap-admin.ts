import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import databaseConfig from '../config/database.config';

const eligibleRoleTypes = [
  'SENIOR_PASTOR',
  'ASSISTANT_PASTOR',
  'ELDER',
  'DEACON',
];

function assertRows(value: unknown): asserts value is unknown[] {
  if (!Array.isArray(value)) {
    throw new Error('Database returned an unexpected query result');
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readHidden(prompt: string): Promise<string> {
  if (!stdin.isTTY) {
    throw new Error('A terminal is required to enter the initial password');
  }

  return new Promise((resolve, reject) => {
    let value = '';
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();

    const cleanup = () => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
    };

    const onData = (chunk: Buffer) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') {
          cleanup();
          reject(new Error('Password entry cancelled'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1);
        } else if (character >= ' ') {
          value += character;
        }
      }
    };

    stdin.on('data', onData);
  });
}

async function main(): Promise<void> {
  if (existsSync('.env')) {
    process.loadEnvFile();
  }

  const dataSourceOptions = databaseConfig();
  if (!stdin.isTTY) {
    throw new Error('A terminal is required for initial administrator setup');
  }

  const prompt = createInterface({ input: stdin, output: stdout });
  const username = (await prompt.question('Initial admin username: ')).trim();
  const email = (await prompt.question('Initial admin email: ')).trim();
  const personId = (
    await prompt.question('Eligible leader person UUID: ')
  ).trim();
  prompt.close();

  if (!/^[a-zA-Z0-9._-]{3,100}$/.test(username)) {
    throw new Error(
      'Username must be 3-100 letters, digits, dots, underscores or hyphens',
    );
  }
  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('A valid email address is required');
  }
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      personId,
    )
  ) {
    throw new Error('A valid person UUID is required');
  }

  let password = await readHidden(
    'Initial admin password (12-100 characters): ',
  );
  let passwordConfirmation = await readHidden('Confirm password: ');
  if (
    password.length < 12 ||
    password.length > 100 ||
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/.test(
      password,
    )
  ) {
    password = '';
    passwordConfirmation = '';
    throw new Error(
      'Password must be 12-100 characters and include uppercase, lowercase, number and special character',
    );
  }
  if (password !== passwordConfirmation) {
    password = '';
    passwordConfirmation = '';
    throw new Error('Passwords do not match');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  password = '';
  passwordConfirmation = '';

  const dataSource = new DataSource(dataSourceOptions);
  await dataSource.initialize();
  const queryRunner = dataSource.createQueryRunner();

  try {
    await queryRunner.connect();
    await queryRunner.startTransaction();
    await queryRunner.query(
      "SELECT pg_advisory_xact_lock(hashtext('church-management-initial-admin'))",
    );

    const activeAdminResult: unknown = await queryRunner.query(
      "SELECT EXISTS (SELECT 1 FROM public.users WHERE role = 'ADMIN' AND status = 'ACTIVE') AS exists",
    );
    assertRows(activeAdminResult);
    const activeAdmin: unknown = activeAdminResult[0];
    if (!isRecord(activeAdmin)) {
      throw new Error(
        'Could not determine whether an active administrator exists',
      );
    }
    if (activeAdmin['exists'] === true) {
      throw new Error(
        'An active administrator already exists; bootstrap is only for the first account',
      );
    }

    const leaders: unknown = await queryRunner.query(
      `SELECT person.id
       FROM core.persons AS person
       JOIN governance.ecclesiastical_roles AS role
         ON role.person_id = person.id
       WHERE person.id = $1
         AND role.role_type = ANY($2::varchar[])
         AND role.is_active = TRUE
         AND role.start_date <= CURRENT_DATE
         AND (role.end_date IS NULL OR role.end_date >= CURRENT_DATE)
       LIMIT 1`,
      [personId, eligibleRoleTypes],
    );
    assertRows(leaders);
    if (leaders.length === 0) {
      throw new Error(
        'The selected person has no active, current eligible leadership appointment',
      );
    }

    await queryRunner.query(
      `INSERT INTO public.users
         (username, email, password, person_id, role, status, email_verified)
       VALUES ($1, $2, $3, $4, 'ADMIN', 'ACTIVE', TRUE)`,
      [username, email, passwordHash, personId],
    );
    await queryRunner.commitTransaction();
    console.log(
      'Initial administrator created for the selected eligible leader.',
    );
  } catch (error) {
    if (queryRunner.isTransactionActive) {
      await queryRunner.rollbackTransaction();
    }
    throw error;
  } finally {
    await queryRunner.release();
    await dataSource.destroy();
  }
}

void main().catch((error: unknown) => {
  console.error(
    'Initial administrator provisioning failed:',
    error instanceof Error ? error.message : 'Unexpected error',
  );
  process.exitCode = 1;
});
