import { app } from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(`EcoLedger API listening on ${env.BACKEND_URL} (${env.NODE_ENV})`);
});
