import { Badge } from '@astryxdesign/core/Badge';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { useEffect, useState } from 'react';
import { Button, Input, Label, TextField } from 'react-aria-components';
import * as v from 'valibot';
import '@astryxdesign/theme-neutral/fonts.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';

export default function Jobs() {
  const [label, setLabel] = useState('');
  const [status, setStatus] = useState('Ready');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  async function submit() {
    setBusy(true);
    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(v.parse(v.object({ error: v.string() }), payload).error);
      const data = v.parse(v.object({ id: v.string() }), payload);
      setStatus('Queued');
      for (let attempt = 0; attempt < 30; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const result = await fetch(`/api/jobs/${data.id}`);
        if (result.ok) {
          setStatus(
            `Completed: ${v.parse(v.object({ label: v.string() }), await result.json()).label}`,
          );
          return;
        }
        if (result.status !== 404) throw new Error('Could not read job');
      }
      setStatus(`Still waiting for job ${data.id}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Theme theme={neutralTheme}>
      <main className="mx-auto grid max-w-md gap-4 p-6">
        <h1 className="text-2xl font-semibold">Queue jobs</h1>
        <TextField isDisabled={!ready} value={label} onChange={setLabel}>
          <Label className="block">Job label</Label>
          <Input className="w-full rounded border p-2" maxLength={80} />
        </TextField>
        <Button
          className="rounded bg-slate-800 p-2 text-white"
          onPress={submit}
          isDisabled={busy || !label.trim()}
        >
          Submit job
        </Button>
        <div role="status">
          <Badge label={status} />
        </div>
      </main>
    </Theme>
  );
}
