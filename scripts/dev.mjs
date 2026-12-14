import { spawn } from 'node:child_process';

const services = [
  { name: 'backend', command: 'npm --prefix backend run dev' },
  { name: 'frontend', command: 'npm --prefix frontend run dev' },
];

const children = services.map(({ name, command }) => {
  const child = spawn(command, {
    stdio: 'inherit',
    shell: true,
  });

  child.on('exit', (code) => {
    if (code !== null && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
});

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGINT');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
