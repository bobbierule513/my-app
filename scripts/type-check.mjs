#!/usr/bin/env node
// Using import statement for ESM compatibility
import { spawnSync } from 'child_process';

// Run TypeScript compiler to check for type errors
const result = spawnSync('npx', ['tsc', '--noEmit'], {
  stdio: 'pipe',
  encoding: 'utf-8',
});

// If there are errors, output them in a readable format
if (result.status !== 0) {
  const output = result.stderr || result.stdout;
  console.error('TypeScript type checking failed:');

  // Extract and display the errors
  const lines = output.split('\n');
  const errors = lines.filter((line) => line.includes('error TS'));

  if (errors.length > 0) {
    errors.forEach((error) => {
      console.error(error);
    });

    // Exit with an error code to stop the commit
    process.exit(1);
  }
}

// If no errors, exit successfully
process.exit(0);
