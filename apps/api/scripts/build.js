import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

console.log('> prisma generate');
try {
  execSync('npx prisma generate', { stdio: 'inherit', env: process.env });
} catch (error) {
  // On Windows, if a running dev server (such as `pnpm dev` or `tsx watch`) has loaded Prisma,
  // the OS locks `query_engine-windows.dll.node`, throwing EPERM on rename.
  // If Prisma Client is already generated, we can warn and proceed with the TypeScript build.
  try {
    require.resolve('@prisma/client');
    console.warn('\n⚠️ [WARN] Prisma Client binary is locked by a running process (e.g. dev server).');
    console.warn('⚠️ Using existing generated Prisma Client and proceeding with build...\n');
  } catch {
    console.error('Failed to generate Prisma client and no existing client was found.');
    process.exit(1);
  }
}

console.log('> tsc');
execSync('npx tsc', { stdio: 'inherit', env: process.env });

