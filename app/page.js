'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [server, setServer] = useState('');
  const [sent, setSent] = useState(null);
  const [events, setEvents] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const source = new EventSource('/api/events');
    source.onmessage = ({ data }) => {
      const event = JSON.parse(data);
      setServer(event.instance);
      if (event.sequence) setEvents(rows => [event, ...rows].slice(0, 20));
    };
    source.onerror = () => setServer('');
    return () => source.close();
  }, []);

  async function emit() {
    setBusy(true);
    try {
      const response = await fetch('/api/events', { method: 'POST' });
      if (!response.ok) throw Error();
      const event = await response.json();
      setSent(`#${event.sequence} on ${event.instance} · ${event.listeners} local listener(s)`);
    } catch {
      setSent('Send failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return <main>
    <small>NODE.JS / EVENTEMITTER</small>
    <h1>Pulse lab</h1>
    <p>Open this page in two tabs. Only tabs connected to the emitting instance receive its pulse.</p>
    <section>
      <code>{server ? '● Listening on ' + server : 'Connecting…'}</code>
      <button disabled={busy || !server} onClick={emit}>Emit pulse ↗</button>
      <div aria-live="polite">{sent || 'No pulses sent from this tab.'}</div>
    </section>
    <h2>Received pulses</h2>
    {events.length === 0 && <p>Waiting for the first pulse…</p>}
    {events.map(e => <article key={e.instance + ':' + e.sequence}>
      <b>#{e.sequence}</b><code>{e.instance}</code>
      <time>{new Date(e.time).toLocaleTimeString()}</time>
    </article>)}
  </main>;
}
