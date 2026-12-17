import { createConnection } from 'node:net';

export default defineEventHandler(async (event) => {
  const { commands = [] } = await readBody<{
    commands: string[];
  }>(event);

  return new Promise((resolve, reject) => {
    const data: Record<PropertyKey, string | number> = {};

    const client = createConnection({
      port: 50001,
      host: 'localhost',
      timeout: 3000,
    }, () => {
      const command = commands.shift();

      client.write(`-${command}\r`);
    });

    client.on('data', (buffer) => {
      const [
        key,
        value,
      ] = buffer
        .toString()
        .replace('-', '')
        .replace(/\r\n|\r|\n/gm, '')
        .split('.');

      if (key === undefined || value === undefined) {
        client.end();

        return;
      }

      data[key] = value === '~' ? value : Number(value);

      const command = commands.shift();

      if (command) {
        client.write(`-${command}\r`);

        return;
      }

      client.end();
    });

    client.on('error', (error) => {
      reject({
        status: 500,
        message: error.toString(),
      });
    });

    client.on('timeout', () => {
      reject({
        status: 408,
        message: 'Connection timed out',
      });
    });

    client.on('close', () => {
      setTimeout(() => {
        resolve(data);
      }, 100);
    });
  });
});
