#!/usr/bin/env node

import {
  createServer,
  type Socket,
} from 'node:net';

const sockets: Socket[] = [];

let power = 0;
let mute = 0;
let volume = 20;
let input = 4;
let reset: string | number = '~';

const server = createServer((socket) => {
  console.info(`${socket.remotePort} connected`);

  sockets.push(socket);

  socket.on('data', (buffer) => {
    const [
      key,
      value,
    ] = buffer
      .toString()
      .replace('-', '')
      .replace(/\r\n|\r|\n/gm, '')
      .split('.');

    if (key === undefined || value === undefined) {
      socket.write('-e.1\r');

      return;
    }

    if (key === 'p') {
      if (value !== '?') {
        power = Number(value);
        mute = 0;
        volume = 20;
        input = 4;
        reset = '~';
      }

      socket.write(`-${key}.${power}\r`);

      return;
    }

    if (key === 'm') {
      if (value !== '?') {
        mute = value === 't' ? mute === 1 ? 0 : 1 : Number(value);
      }

      socket.write(`-${key}.${mute}\r`);

      return;
    }

    if (key === 'v') {
      if (value !== '?') {
        volume = Math.max(0, Math.min(100, value === 'u' ? volume + 1 : value === 'd' ? volume - 1 : Number(value)));
        mute = 0;
      }

      socket.write(`-${key}.${volume}\r`);

      return;
    }

    if (key === 'i') {
      if (value !== '?') {
        input = Math.max(1, Math.min(9, Number(value)));
      }

      socket.write(`-${key}.${input}\r`);

      return;
    }

    if (key === 'r') {
      if (value !== '?') {
        reset = reset === '~' ? '~' : Math.max(0, Math.min(255, Number(value)));
      }

      socket.write(`-${key}.${reset}\r`);

      return;
    }

    socket.write('-e.1\r');
  });

  socket.on('error', (error) => {
    console.error(error);
  });

  socket.on('end', () => {
    console.info(`${socket.remotePort} disconnected`);

    sockets.splice(sockets.indexOf(socket), 1);
  });
});

server.maxConnections = 1;

server.listen({
  port: 50001,
  host: 'localhost',
}, () => {
  console.info('Listening on 50001');
});
