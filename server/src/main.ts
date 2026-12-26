import {startPush} from './notifications.js';
import { app } from './api.js';
app.listen(3001, '127.0.0.1', () => console.log('MAM API on port 3001'));
import { expireReservations } from './commerce.js';
setInterval(
  () =>
    expireReservations().catch(() =>
      console.error('Reservation reconciliation failed'),
    ),
  60000,
).unref();

startPush();
