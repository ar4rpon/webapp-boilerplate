import { Badge } from '@astryxdesign/core/Badge';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { useEffect, useState } from 'react';
import { Button, Input, Label, TextField } from 'react-aria-components';
import { useFateClient, view } from 'react-fate';
import type { CompletedJob } from '../src/fate/types.ts';

const JobView = view<CompletedJob>()({ label: true });

import '@astryxdesign/theme-neutral/fonts.css';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';

export default function Jobs() {
  const fate = useFateClient();
  const [label, setLabel] = useState('');
  const [status, setStatus] = useState('Ready');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  async function submit() {
    setBusy(true);
    try {
      const submitted = await fate.mutations.job.submit({ input: { label }, select: { id: true } });
      if (submitted.error) throw submitted.error;
      const { id } = submitted.result;
      setStatus('Queued');
      for (let attempt = 0; attempt < 30; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const { completedJob } = await fate.request(
          { completedJob: { id, view: JobView } },
          { mode: 'network-only' },
        );
        if (completedJob) {
          const job = await fate.readView(JobView, completedJob);
          setStatus(`Completed: ${job.data.label}`);
          return;
        }
      }
      setStatus(`Still waiting for job ${id}`);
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
