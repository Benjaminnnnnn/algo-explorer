import { useEffect, useRef, useState } from 'react';
import { FIELDS, type FieldType } from '../lib/fields.ts';
import type { Topic } from '../lib/topic.ts';

interface Props {
  topic: Topic;
  input: Record<string, unknown>;
  onRun(input: unknown): void;
}

/** Lets people try their own input. */
export const InputForm = ({ topic, input, onRun }: Props) => {
  const form = useRef<HTMLFormElement>(null),
    [error, setError] = useState(''),
    [wrong, setWrong] = useState<string[]>([]);
  const fields = Object.entries(topic.fields ?? {}) as [string, FieldType][];
  useEffect(() => form.current?.querySelector('input')?.focus(), []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const typed = new FormData(form.current!),
      next: Record<string, unknown> = {};
    for (const [name, type] of fields) next[name] = FIELDS[type].parse(String(typed.get(name)).trim());
    const bad = fields.filter(([name]) => next[name] === null);
    const message = bad.length ? `Use ${FIELDS[bad[0][1]].hint}.` : (topic.check?.(next) ?? '');
    setWrong(bad.map(([name]) => name));
    setError(message);
    if (bad.length) form.current!.querySelector<HTMLElement>(`[name="${bad[0][0]}"]`)?.focus();
    if (!message) onRun(next);
  };

  return (
    <form className="own" ref={form} onSubmit={submit} noValidate>
      {fields.map(([name, type]) => (
        <label key={name} className={`f-${type}`}>
          {FIELDS[type].label}
          <input
            name={name}
            defaultValue={[input[name]].flat().join(', ')}
            aria-invalid={wrong.includes(name)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
      ))}
      <button>Run</button>
      <p role="alert">{error}</p>
    </form>
  );
};
