# Notification App FE

Run frontend (development):

```bash
cd notification-app-fe
npm install
npm start
```

The app runs at `http://localhost:3000`. The dev proxy forwards `/api/notifications` and `/api/logs` to the evaluation server.

Logging middleware:

- The frontend includes a reusable `Log(stack, level, package, message)` in `src/logging/logger.js`. It sends POST requests to `/api/logs` and falls back to a retry queue on network failures. The app logs API calls, dispatch actions, and user interactions to help with observability.
