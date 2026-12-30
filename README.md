# Pulse lab

Use Node 24 and npm ci. Run npm run dev for development.

## Compare deployments

- Self-host with npm run build followed by npm start. Use one process for the baseline. Disable response buffering in any reverse proxy for /api/events.
- Import this folder as a Next.js project on Vercel using default build settings. No environment variables required.

Open two tabs per deployment. Click Emit pulse and compare the sending instance ID with each listening ID. Repeat after reconnects and with more tabs.

GET /api/events opens a server-sent event stream. POST /api/events emits a pulse through Node EventEmitter. Only listeners in that runtime receive it. The sender sees the POST receipt even if its stream misses the event. Streams end after 20 seconds and reconnect automatically. Events during gaps are lost. Counts reset on fresh runtimes.

For a local isolation test, run npm start -- -p 3001 in another terminal alongside port 3000. Events stay on their originating server.

Public demo endpoints have no authentication or rate limits. Close idle tabs to stop recurring requests. Use shared pub/sub for cross-instance delivery.
