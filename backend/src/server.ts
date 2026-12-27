import { app } from './app';
import { env } from './config/env';
import { initSocketServer } from './lib/socket';

const httpServer = app.listen(env.PORT, () => {
  console.log(`EcoLedger API listening on ${env.BACKEND_URL} (${env.NODE_ENV})`);
});

// Attach the Socket.IO server to the HTTP server.
initSocketServer(httpServer);
