import { createServer } from 'node:http';
import { attachLiveVoiceBridge } from '../src/server/liveVoiceBridge';

const server = createServer((_request, response) => {
  response.writeHead(426, {
    'Content-Type': 'text/plain; charset=utf-8',
    Upgrade: 'websocket',
  });
  response.end('WebSocket upgrade required.');
});

attachLiveVoiceBridge(server);

export default server;
