import { EventEmitter } from 'node:events';
import { randomUUID } from 'node:crypto';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const instance = globalThis.nextEmitterDemo ??= {
  bus: new EventEmitter(),
  id: randomUUID().slice(0, 8),
  count: 0,
};

export function POST() {
  const event = {
    instance: instance.id,
    sequence: ++instance.count,
    listeners: instance.bus.listenerCount('pulse'),
    time: Date.now(),
  };
  instance.bus.emit('pulse', event);
  return Response.json(event);
}

export function GET(request) {
  const encoder = new TextEncoder();
  let cleanup;
  const stream = new ReadableStream({
    start(controller) {
      const send = data => controller.enqueue(
        encoder.encode('data: ' + JSON.stringify(data) + '\n\n')
      );
      // Bound each request and let EventSource reconnect automatically.
      const timer = setTimeout(close, 20000);
      cleanup = () => {
        clearTimeout(timer);
        instance.bus.off('pulse', send);
        request.signal.removeEventListener('abort', close);
      };
      function close() {
        cleanup();
        controller.close();
      }
      instance.bus.on('pulse', send);
      request.signal.addEventListener('abort', close);
      send({ instance: instance.id });
    },
    cancel() { cleanup(); },
  });
  return new Response(stream, { headers: {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
  }});
}
