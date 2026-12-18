import { existsSync } from 'node:fs';
import { stdin, stdout } from 'node:process';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import databaseConfig from '../config/database.config';

const username = 'admin';
const email = 'admin@church.com';

function readHidden(prompt: string): Promise<string> {
  if (!stdin.isTTY) {
    throw new Error('A terminal is required to enter the test password');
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

function rowsFromQuery(value: unknown): Record<string, unknown>[] {
  if (
    !Array.isArray(value) ||
    !value.every(
      (row) => typeof row === 'object' && row !== null && !Array.isArray(row),
    )
  ) {
    throw new Error('Database returned an unexpected query result');
  }
  return value as Record<string, unknown>[];
}

async function main(): Promise<void> {
  if (existsSync('.env')) {
    process.loadEnvFile();
  }

  if (
    !['development', 'test'].includes(process.env.NODE_ENV ?? '') ||
    process.env.ALLOW_TEST_ADMIN !== 'true'
  ) {
    throw new Error(
      'Test admin seeding requires NODE_ENV=development or test and ALLOW_TEST_ADMIN=true',
    );
  }

  const password = await readHidden(
    'Password for admin@church.com (min 6 characters): ',
  );
  if (password.length < 6 || password.length > 100) {
    throw new Error('Test password must be between 6 and 100 characters');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const dataSource = new DataSource(databaseConfig());
  await dataSource.initialize();
  const queryRunner = dataSource.createQueryRunner();

  try {
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const accounts = rowsFromQuery(
      await queryRunner.query(
        'SELECT id FROM public.users WHERE username = $1 OR email = $2 FOR UPDATE',
        [username, email],
      ),
    );

    if (accounts.length > 1) {
      throw new Error(
        'The test username and email belong to different accounts; resolve the conflict manually',
      );
    }

    if (accounts.length === 1) {
      const accountId = accounts[0].id;
      if (typeof accountId !== 'string') {
        throw new Error('Database returned an invalid user id');
      }
      await queryRunner.query(
        `UPDATE public.users
         SET username = $1,
             email = $2,
             password = $3,
             person_id = NULL,
             role = 'ADMIN',
             status = 'ACTIVE',
             refresh_token = NULL,
             email_verified = TRUE,
             updated_at = NOW()
         WHERE id = $4`,
        [username, email, passwordHash, accountId],
      );
    } else {
      await queryRunner.query(
        `INSERT INTO public.users
           (username, email, password, role, status, email_verified)
         VALUES ($1, $2, $3, 'ADMIN', 'ACTIVE', TRUE)`,
        [username, email, passwordHash],
      );
    }

    await queryRunner.commitTransaction();
    console.log(
      'Development/test admin is ready. Restart the backend before logging in.',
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
    'Test admin setup failed:',
    error instanceof Error ? error.message : 'Unexpected error',
  );
  process.exitCode = 1;
});
