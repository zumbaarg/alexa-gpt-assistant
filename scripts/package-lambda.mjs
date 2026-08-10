import { createWriteStream } from 'node:fs';
import { access, cp, mkdir, rename, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { ZipArchive } from 'archiver';

const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '..');
const distDirectory = join(rootDirectory, 'dist');
const stagingDirectory = join(rootDirectory, '.lambda-package');
const outputArchive = join(rootDirectory, 'lambda.zip');
const temporaryArchive = join(rootDirectory, 'lambda.zip.tmp');
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const requiredDirectories = ['application', 'infrastructure', 'presentation', 'shared'];

async function runNpm(argumentsList, currentWorkingDirectory) {
  await new Promise((resolve, reject) => {
    const processHandle = spawn(npmCommand, argumentsList, {
      cwd: currentWorkingDirectory,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });

    processHandle.on('error', reject);
    processHandle.on('exit', (exitCode, signal) => {
      if (exitCode === 0) {
        resolve();
        return;
      }

      const reason = signal !== null ? `signal ${signal}` : `exit code ${exitCode ?? 'unknown'}`;

      reject(new Error(`npm ${argumentsList.join(' ')} failed with ${reason}.`));
    });
  });
}

async function copyRuntimeFiles() {
  await cp(join(rootDirectory, 'package.json'), join(stagingDirectory, 'package.json'));
  await cp(join(rootDirectory, 'package-lock.json'), join(stagingDirectory, 'package-lock.json'));
  await runNpm(['ci', '--omit=dev', '--ignore-scripts'], stagingDirectory);
  await rm(join(stagingDirectory, 'package-lock.json'));

  await cp(join(distDirectory, 'lambda.js'), join(stagingDirectory, 'lambda.js'));

  for (const directory of requiredDirectories) {
    await cp(join(distDirectory, directory), join(stagingDirectory, directory), {
      recursive: true,
    });
  }
}

async function createArchive() {
  await new Promise((resolve, reject) => {
    const output = createWriteStream(temporaryArchive);
    const archive = new ZipArchive({ zlib: { level: 9 } });

    output.on('close', resolve);
    output.on('error', reject);
    archive.on('error', reject);
    archive.on('warning', reject);
    archive.pipe(output);
    archive.directory(stagingDirectory, false);
    archive.finalize().catch(reject);
  });

  await rm(outputArchive, { force: true });
  await rename(temporaryArchive, outputArchive);
}

async function cleanUp() {
  const results = await Promise.allSettled([
    rm(stagingDirectory, { recursive: true, force: true }),
    rm(temporaryArchive, { force: true }),
  ]);
  const failure = results.find((result) => result.status === 'rejected');

  if (failure !== undefined) {
    throw failure.reason;
  }
}

async function packageLambda() {
  await runNpm(['run', 'build'], rootDirectory);

  const lambdaEntryPoint = join(distDirectory, 'lambda.js');

  try {
    await access(lambdaEntryPoint);
  } catch (error) {
    throw new Error(`Build output is missing the Lambda entry point at ${lambdaEntryPoint}.`, { cause: error });
  }

  await rm(stagingDirectory, { recursive: true, force: true });
  await mkdir(stagingDirectory, { recursive: true });

  let packagingError;

  try {
    await copyRuntimeFiles();
    await createArchive();
  } catch (error) {
    packagingError = error;
  }

  try {
    await cleanUp();
  } catch (cleanUpError) {
    if (packagingError === undefined) {
      throw cleanUpError;
    }

    process.stderr.write(`Failed to clean up packaging artifacts: ${String(cleanUpError)}\n`);
  }

  if (packagingError !== undefined) {
    throw packagingError;
  }
}

try {
  await packageLambda();
} catch (error) {
  process.stderr.write(`Lambda packaging failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
}
